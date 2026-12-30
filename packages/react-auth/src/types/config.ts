/**
 * @ccatto/react-auth - Configuration Types
 *
 * Interfaces for configuring the auth system.
 * Consumer apps pass these configs to factory functions.
 */

// =============================================================================
// Server-Side Config (createCattoAuth)
// =============================================================================

export interface CattoAuthSocialProvider {
  clientId: string;
  clientSecret: string;
  scope?: string[];
}

/** Phone-number + OTP auth config (Better Auth `phoneNumber` plugin). */
export interface CattoAuthPhoneConfig {
  /** Master switch — when false/undefined the plugin is not registered. */
  enabled?: boolean;
  /**
   * Deliver the OTP code via SMS. The app owns the transport (Telnyx, Twilio, etc.).
   * Throw/reject to surface a send failure to the caller.
   */
  sendOtp: (args: { phoneNumber: string; code: string }) => Promise<void>;
  /**
   * Domain used to mint a synthetic email for phone-only users on first verify
   * (Better Auth requires an email). Default: 'phone.catto.local'.
   */
  tempEmailDomain?: string;
  /** Require phone verification before the number is trusted. Default: true. */
  requireVerification?: boolean;
  /** OTP lifetime in seconds. Default: Better Auth's default (300). */
  otpExpiresInSeconds?: number;
}

/**
 * One audit entry for an impersonation start or stop. Written by the audit
 * callback that the app supplies (see `CattoImpersonationConfig.audit`).
 */
export interface ImpersonationAuditRecord {
  /** 'start' when an admin begins impersonating, 'stop' when it ends. */
  action: 'start' | 'stop';
  /** The real admin's user id (the person acting). */
  realAdminId: string;
  /** The user being impersonated. */
  targetUserId: string;
  /** When it happened. */
  at: Date;
  /** Optional free-text reason supplied by the admin. */
  reason?: string;
}

/**
 * Reusable user-impersonation config (Better Auth `admin` plugin). OFF by
 * default — only wired when `enabled` is true. All rules are enforced on the
 * server (in Better Auth hooks), so calling the endpoints directly cannot skip
 * them. See the package README for the Prisma fields to add
 * (`Session.impersonatedBy` + a recommended `ImpersonationAudit` table).
 */
export interface CattoImpersonationConfig {
  /** Master switch. Default: false. */
  enabled?: boolean;
  /**
   * Roles allowed to impersonate (checked against `user.role`). Org-level roles
   * live elsewhere and can never impersonate. Default:
   * `['platform_admin', 'super_admin']`.
   */
  impersonatorRoles?: string[];
  /** Impersonated-session lifetime in seconds. Default: 3600 (1 hour). */
  sessionDurationSeconds?: number;
  /**
   * Whether an impersonator role may be impersonated. Default: false — every
   * user can be impersonated EXCEPT other impersonator-role users.
   */
  allowImpersonatingAdmins?: boolean;
  /**
   * Extra Better Auth endpoint paths to block while impersonating, on top of
   * the built-in account-safety set (email/password/sign-in-method/delete).
   * Use for app-specific sensitive actions (e.g. payments). Matched by prefix.
   */
  blockedPathsWhileImpersonating?: string[];
  /**
   * Audit sink. Required when enabled. `onStart` is awaited BEFORE the
   * impersonation commits — if it throws, the start is aborted (so a failed
   * audit write can never produce an un-audited session). `onStop` is
   * best-effort (logged on failure, never traps the admin). Use
   * `createPrismaImpersonationAudit(db)` for the recommended table-backed sink.
   */
  audit: {
    onStart: (record: ImpersonationAuditRecord) => Promise<void>;
    onStop?: (record: ImpersonationAuditRecord) => Promise<void>;
  };
}

/** Minimal database client interface — compatible with PrismaClient without version coupling */
export interface CattoAuthDatabaseClient {
  user: {
    findUnique(args: Record<string, unknown>): Promise<unknown>;
    update(args: {
      where: { id: string };
      data: Record<string, unknown>;
    }): Promise<unknown>;
  };
  [key: string]: unknown;
}

export interface CattoAuthServerConfig {
  /** Prisma client instance (or any compatible ORM client) */
  database: CattoAuthDatabaseClient;
  /** Database provider type */
  databaseProvider: 'postgresql' | 'mysql' | 'sqlite';
  /** Secret for signing tokens (BETTER_AUTH_SECRET) */
  secret: string;
  /** Base URL for auth callbacks (BETTER_AUTH_URL) */
  baseURL: string;
  /**
   * Additional origins allowed to make auth requests (CORS / CSRF). Better Auth
   * trusts `baseURL` by default; add more hosts here when the app is reachable
   * on several domains (e.g. a custom domain + the old deploy host during a
   * migration, plus localhost for dev).
   */
  trustedOrigins?: string[];

  /** OAuth social providers */
  socialProviders?: {
    google?: CattoAuthSocialProvider;
    facebook?: CattoAuthSocialProvider;
    github?: CattoAuthSocialProvider;
    apple?: CattoAuthSocialProvider;
  };

  /**
   * Phone-number + OTP authentication (Better Auth `phoneNumber` plugin).
   * Optional — only enabled when `enabled` is true and a `sendOtp` transport
   * is provided. The app owns the SMS transport (Telnyx, Twilio, etc.).
   */
  phoneAuth?: CattoAuthPhoneConfig;

  /**
   * Reusable user impersonation (Better Auth `admin` plugin). OFF by default.
   * When enabled, only `impersonatorRoles` can impersonate; audit + account-
   * safety blocks are enforced server-side. See `CattoImpersonationConfig`.
   */
  impersonation?: CattoImpersonationConfig;

  /** Session configuration */
  session?: {
    /** Session expiry in seconds (default: 69 days = 5961600) */
    expiresInSeconds?: number;
  };

  /** Email/password authentication */
  emailAndPassword?: {
    enabled: boolean;
    requireEmailVerification?: boolean;
  };

  /** Advanced options */
  advanced?: {
    useSecureCookies?: boolean;
  };

  /** Pluggable hooks for domain-specific logic */
  hooks?: {
    /**
     * Called to enrich the session with custom fields (e.g., playerID, organizations).
     * Return an object that gets merged into session.user.
     */
    enrichSession?: (
      userId: string,
      db: unknown,
    ) => Promise<Record<string, unknown>>;

    /**
     * Called after a new user is created (e.g., create domain-specific records).
     */
    onUserCreated?: (
      user: { id: string; email: string; name?: string | null },
      db: unknown,
    ) => Promise<void>;
  };

  /** Optional logger for auth events (hook errors, warnings) */
  logger?: {
    warn: (message: string, data?: Record<string, unknown>) => void;
  };
}

// =============================================================================
// Client-Side Config (createCattoAuthClient)
// =============================================================================

export interface CattoAuthClientConfig {
  /** Base URL for auth API calls (default: NEXT_PUBLIC_BASE_URL or http://localhost:3000) */
  baseURL?: string;
  /** Endpoint for enriched session data (default: '/api/auth/session/enriched') */
  enrichedSessionEndpoint?: string;
}

// =============================================================================
// Session Provider Config
// =============================================================================

export interface CattoSessionProviderConfig {
  /** Seconds between session refetches (default: 300 = 5 min) */
  refetchInterval?: number;
  /** Endpoint for enriched session data (default: '/api/auth/session/enriched') */
  enrichedSessionEndpoint?: string;
}
