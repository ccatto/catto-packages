# Changelog

All notable changes to @ccatto/nest-payments will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2026-12-30

### Added

- **Subscription / price / customer methods on `CattoPaymentsService`** (purely additive; the
  existing PaymentIntent / Checkout / Webhook surface and all config keys are unchanged):
  - `createCustomer(email, metadata?)` -> `Stripe.Customer`.
  - `createSubscriptionCheckout(params)` -> `CheckoutSessionResult` (mode `subscription`; uses
    `customer` when `customerId` is set, else `customer_email`).
  - `cancelSubscription(subscriptionId)` -> `Stripe.Subscription` (via
    `cancel_at_period_end: true`).
  - `createPrice(params)` -> `Stripe.Price` with the `month | quarter | year` -> Stripe interval
    map where `quarter` produces `interval: 'month', interval_count: 3`.
- **Exported interfaces** `CreateSubscriptionCheckoutParams` and `CreateStripePriceParams`
  (`CheckoutSessionResult` already existed). All three are available from the package root.

  Ports the surface the rleaguez `@catto/nest-payments` fork carried so the fork can be dropped.
