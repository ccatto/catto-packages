import {
  Injectable,
  Inject,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import Stripe from 'stripe';
import { CATTO_PAYMENTS_CONFIG } from './constants';
import { CattoPaymentsConfig } from './interfaces/config.interfaces';
import {
  CreatePaymentIntentParams,
  CreateCheckoutSessionParams,
  CheckoutSessionResult,
  CreateSubscriptionCheckoutParams,
  CreateStripePriceParams,
} from './interfaces/payment.interfaces';

@Injectable()
export class CattoPaymentsService {
  private readonly logger = new Logger(CattoPaymentsService.name);
  private readonly stripe: Stripe | null;
  private readonly webhookSecret: string;

  constructor(
    @Inject(CATTO_PAYMENTS_CONFIG)
    private readonly config: CattoPaymentsConfig,
  ) {
    if (config.disabled || !config.secretKey) {
      this.logger.warn(
        'Stripe payments disabled (no secret key or explicitly disabled)',
      );
      this.stripe = null;
      this.webhookSecret = '';
      return;
    }

    this.stripe = new Stripe(config.secretKey, {
      apiVersion: (config.apiVersion ||
        '2026-01-28.clover') as Stripe.LatestApiVersion,
    });
    this.webhookSecret = config.webhookSecret || '';

    if (!this.webhookSecret) {
      this.logger.warn(
        'STRIPE_WEBHOOK_SECRET not set — webhook signature verification disabled',
      );
    }

    this.logger.log('Stripe payments service initialized');
  }

  /** Whether Stripe is configured and ready to process payments */
  get isConfigured(): boolean {
    return this.stripe !== null;
  }

  // =========================================================================
  // PaymentIntent API
  // =========================================================================

  /**
   * Create a Stripe PaymentIntent.
   * Returns the raw Stripe PaymentIntent object — caller stores it in their DB.
   */
  async createPaymentIntent(
    params: CreatePaymentIntentParams,
  ): Promise<Stripe.PaymentIntent> {
    this.ensureConfigured();

    try {
      const paymentIntent = await this.stripe!.paymentIntents.create({
        amount: params.amountCents,
        currency: params.currency || 'usd',
        metadata: params.metadata || {},
      });

      this.logger.log(`PaymentIntent created: ${paymentIntent.id}`);
      return paymentIntent;
    } catch (error) {
      this.handleStripeError('createPaymentIntent', error);
      throw error;
    }
  }

  /**
   * Update metadata on an existing PaymentIntent.
   */
  async updatePaymentIntentMetadata(
    intentId: string,
    metadata: Record<string, string>,
  ): Promise<Stripe.PaymentIntent> {
    this.ensureConfigured();

    try {
      return await this.stripe!.paymentIntents.update(intentId, { metadata });
    } catch (error) {
      this.handleStripeError('updatePaymentIntentMetadata', error);
      throw error;
    }
  }

  // =========================================================================
  // Checkout Session API
  // =========================================================================

  /**
   * Create a Stripe Checkout Session.
   * Returns session ID and redirect URL.
   */
  async createCheckoutSession(
    params: CreateCheckoutSessionParams,
  ): Promise<CheckoutSessionResult> {
    this.ensureConfigured();

    try {
      const sessionParams: Stripe.Checkout.SessionCreateParams = {
        line_items: [
          {
            price: params.priceId,
            quantity: params.quantity || 1,
          },
        ],
        mode: params.mode,
        success_url: params.successUrl,
        cancel_url: params.cancelUrl,
        automatic_tax: { enabled: true },
      };

      if (params.customerEmail) {
        sessionParams.customer_email = params.customerEmail;
      }

      if (params.metadata && Object.keys(params.metadata).length > 0) {
        sessionParams.metadata = params.metadata;
      }

      const session =
        await this.stripe!.checkout.sessions.create(sessionParams);

      if (!session.url) {
        throw new BadRequestException('Failed to generate checkout URL');
      }

      this.logger.log(`Checkout session created: ${session.id}`);

      return {
        sessionId: session.id,
        url: session.url,
      };
    } catch (error) {
      this.handleStripeError('createCheckoutSession', error);
      throw error;
    }
  }

  /**
   * Retrieve a Checkout Session with expanded line items and payment intent.
   */
  async getCheckoutSession(
    sessionId: string,
  ): Promise<Stripe.Checkout.Session> {
    this.ensureConfigured();

    try {
      return await this.stripe!.checkout.sessions.retrieve(sessionId, {
        expand: ['line_items', 'payment_intent'],
      });
    } catch (error) {
      this.handleStripeError('getCheckoutSession', error);
      throw error;
    }
  }

  // =========================================================================
  // Prices API
  // =========================================================================

  /**
   * List active Stripe prices with expanded product data.
   */
  async listPrices(): Promise<Stripe.Price[]> {
    this.ensureConfigured();

    try {
      const prices = await this.stripe!.prices.list({
        active: true,
        expand: ['data.product'],
      });
      return prices.data;
    } catch (error) {
      this.handleStripeError('listPrices', error);
      throw error;
    }
  }

  // =========================================================================
  // Webhook Verification
  // =========================================================================

  /**
   * Verify a Stripe webhook signature and construct the event.
   * If no webhook secret is configured, parses without verification (dev mode).
   */
  constructWebhookEvent(rawBody: Buffer, signature: string): Stripe.Event {
    this.ensureConfigured();

    if (this.webhookSecret) {
      return this.stripe!.webhooks.constructEvent(
        rawBody,
        signature,
        this.webhookSecret,
      );
    }

    // Dev mode — parse without verification
    this.logger.warn(
      'Parsing webhook without signature verification (dev mode)',
    );
    return JSON.parse(rawBody.toString()) as Stripe.Event;
  }

  // =========================================================================
  // Customer API
  // =========================================================================

  async createCustomer(
    email: string,
    metadata?: Record<string, string>,
  ): Promise<Stripe.Customer> {
    this.ensureConfigured();
    try {
      const customer = await this.stripe!.customers.create({
        email,
        metadata: metadata || {},
      });
      this.logger.log(`Customer created: ${customer.id}`);
      return customer;
    } catch (error) {
      this.handleStripeError('createCustomer', error);
      throw error;
    }
  }

  // =========================================================================
  // Subscription API
  // =========================================================================

  async createSubscriptionCheckout(
    params: CreateSubscriptionCheckoutParams,
  ): Promise<CheckoutSessionResult> {
    this.ensureConfigured();
    try {
      const sessionParams: Stripe.Checkout.SessionCreateParams = {
        line_items: [{ price: params.priceId, quantity: 1 }],
        mode: 'subscription',
        success_url: params.successUrl,
        cancel_url: params.cancelUrl,
        metadata: params.metadata || {},
      };
      if (params.customerId) {
        sessionParams.customer = params.customerId;
      } else if (params.customerEmail) {
        sessionParams.customer_email = params.customerEmail;
      }
      const session = await this.stripe!.checkout.sessions.create(sessionParams);
      if (!session.url) {
        throw new BadRequestException('Failed to generate checkout URL');
      }
      this.logger.log(`Subscription checkout session created: ${session.id}`);
      return { sessionId: session.id, url: session.url };
    } catch (error) {
      this.handleStripeError('createSubscriptionCheckout', error);
      throw error;
    }
  }

  async cancelSubscription(
    subscriptionId: string,
  ): Promise<Stripe.Subscription> {
    this.ensureConfigured();
    try {
      const subscription = await this.stripe!.subscriptions.update(
        subscriptionId,
        {
          cancel_at_period_end: true,
        },
      );
      this.logger.log(
        `Subscription ${subscriptionId} scheduled for cancellation`,
      );
      return subscription;
    } catch (error) {
      this.handleStripeError('cancelSubscription', error);
      throw error;
    }
  }

  // =========================================================================
  // Price API
  // =========================================================================

  async createPrice(params: CreateStripePriceParams): Promise<Stripe.Price> {
    this.ensureConfigured();
    try {
      const intervalMap: Record<
        string,
        Stripe.PriceCreateParams.Recurring.Interval
      > = {
        month: 'month',
        quarter: 'month', // 3-month interval
        year: 'year',
      };
      const recurring: Stripe.PriceCreateParams.Recurring = {
        interval: intervalMap[params.interval] || 'month',
      };
      if (params.interval === 'quarter') {
        recurring.interval_count = 3;
      }
      const price = await this.stripe!.prices.create({
        unit_amount: params.unitAmountCents,
        currency: params.currency,
        recurring,
        product_data: {
          name: params.productName,
          metadata: params.metadata || {},
        },
      });
      this.logger.log(`Price created: ${price.id}`);
      return price;
    } catch (error) {
      this.handleStripeError('createPrice', error);
      throw error;
    }
  }

  // =========================================================================
  // Helpers
  // =========================================================================

  private ensureConfigured(): void {
    if (!this.stripe) {
      throw new BadRequestException('Stripe is not configured');
    }
  }

  private handleStripeError(method: string, error: any): void {
    this.logger.error(`${method} failed: ${error.message}`, error.stack);

    if (error instanceof Stripe.errors.StripeError) {
      throw new BadRequestException(error.message);
    }
  }
}
