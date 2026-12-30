/**
 * @ccatto/react-auth/server - Impersonation
 *
 * Reusable user impersonation built on Better Auth's `admin` plugin
 * (https://better-auth.com/docs/plugins/admin). We do NOT write custom session
 * swapping — the plugin provides `impersonateUser`, `stopImpersonating`, the
 * `session.impersonatedBy` field, and a default 1h impersonated-session length.
 *
 * This module wires the plugin with a least-privilege access-control role (only
 * the `impersonate` permission, NOT the full admin role) and the server-side
 * guards that make the rules un-bypassable: they run inside Better Auth `before`
 * hooks, so calling the endpoints directly cannot skip them.
 */
import { admin } from 'better-auth/plugins';
import { createAccessControl } from 'better-auth/plugins/access';
import { defaultStatements } from 'better-auth/plugins/admin/access';
import { APIError } from 'better-auth/api';
import type {
  CattoImpersonationConfig,
  ImpersonationAuditRecord,
} from '../types/config';
import {
  DEFAULT_BLOCKED_PATHS,
  DEFAULT_IMPERSONATOR_ROLES,
  DEFAULT_SESSION_DURATION_SECONDS,
  IMPERSONATE_PATH,
  IMPERSONATION_REASON_HEADER,
  STOP_IMPERSONATING_PATH,
} from '../shared/impersonation-constants';

export {
  DEFAULT_BLOCKED_PATHS,
  DEFAULT_IMPERSONATOR_ROLES,
  DEFAULT_SESSION_DURATION_SECONDS,
  IMPERSONATE_PATH,
  IMPERSONATION_REASON_HEADER,
  STOP_IMPERSONATING_PATH,
};

/**
 * Minimal shape of the object Better Auth's `getSession` returns that we read.
 * `session.impersonatedBy` is present (the real admin id) while impersonating.
 */
export interface ImpersonationSessionLike {
  user?: { id: string; role?: string | null; [key: string]: unknown } | null;
  session?: { impersonatedBy?: string | null; [key: string]: unknown } | null;
}

/** The current-actor context apps log on writes. */
export interface ImpersonationContext {
  /** The effective user (the target while impersonating, else the real user). */
  user: ImpersonationSessionLike['user'];
  /** True when the current session was started via impersonation. */
  isImpersonating: boolean;
  /** The real admin's id while impersonating, else null. */
  realAdminId: string | null;
}

/** Derive the impersonation context from a resolved session object. */
export function deriveImpersonationContext(
  session: ImpersonationSessionLike | null | undefined,
): ImpersonationContext {
  const realAdminId = session?.session?.impersonatedBy ?? null;
  return {
    user: session?.user ?? null,
    isImpersonating: Boolean(realAdminId),
    realAdminId,
  };
}

/**
 * Build the configured Better Auth `admin` plugin for impersonation. The custom
 * access-control role grants ONLY the `impersonate` permission, so enabling the
 * plugin does not hand our roles set-role / ban / delete / set-password.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function buildImpersonationAdminPlugin(config: CattoImpersonationConfig): any {
  const impersonatorRoles = config.impersonatorRoles ?? DEFAULT_IMPERSONATOR_ROLES;
  const ac = createAccessControl(defaultStatements);
  // Least privilege: impersonate only.
  const impersonatorRole = ac.newRole({ user: ['impersonate'] });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const roles: Record<string, any> = {};
  for (const role of impersonatorRoles) {
    roles[role] = impersonatorRole;
  }
  return admin({
    ac,
    roles,
    adminRoles: impersonatorRoles,
    impersonationSessionDuration:
      config.sessionDurationSeconds ?? DEFAULT_SESSION_DURATION_SECONDS,
    // Pre-1.7.32 option. The before-guard below also enforces this, so behavior
    // is correct regardless of which admin-plugin version is installed.
    allowImpersonatingAdmins: config.allowImpersonatingAdmins ?? false,
  });
}

export interface ImpersonationGuardDeps {
  /** The Better Auth request context from a `before` createAuthMiddleware hook. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ctx: any;
  config: CattoImpersonationConfig;
  /** Resolve the current session for these headers (bind to auth.api.getSession). */
  getSession: (
    headers: Headers,
  ) => Promise<ImpersonationSessionLike | null>;
  /** Look up a user's role by id (for the target-is-admin guard). */
  lookupUserRole: (userId: string) => Promise<string | null>;
  logger?: { warn: (message: string, data?: Record<string, unknown>) => void };
}

/**
 * Enforce the impersonation rules in a Better Auth `before` hook. Throws
 * `APIError` to abort the request. Covers: role gate, no nested impersonation,
 * target-is-admin, audit-before-commit (a failed start audit aborts the start),
 * stop audit (best-effort), and blocking account-safety actions while active.
 */
export async function runImpersonationBeforeGuards(
  deps: ImpersonationGuardDeps,
): Promise<void> {
  const { ctx, config, getSession, lookupUserRole, logger } = deps;
  const path: string = ctx.path;
  const impersonatorRoles =
    config.impersonatorRoles ?? DEFAULT_IMPERSONATOR_ROLES;

  // START
  if (path === IMPERSONATE_PATH) {
    const session = await getSession(ctx.headers);
    const realUser = session?.user;
    if (!realUser || !impersonatorRoles.includes(realUser.role ?? '')) {
      throw new APIError('FORBIDDEN', {
        message: 'You are not allowed to impersonate users.',
      });
    }
    // No nested impersonation: cannot start a second one from inside one.
    if (session?.session?.impersonatedBy) {
      throw new APIError('FORBIDDEN', {
        message: 'Already impersonating; stop first.',
      });
    }
    const targetUserId: string | undefined = ctx.body?.userId;
    if (!targetUserId) {
      throw new APIError('BAD_REQUEST', { message: 'Missing target userId.' });
    }
    // Default: cannot impersonate another impersonator-role user.
    if (!config.allowImpersonatingAdmins) {
      const targetRole = await lookupUserRole(targetUserId);
      if (targetRole && impersonatorRoles.includes(targetRole)) {
        throw new APIError('FORBIDDEN', {
          message: 'This user cannot be impersonated.',
        });
      }
    }
    // Audit BEFORE commit — a failed write aborts the start.
    const reason = readReasonHeader(ctx.headers);
    const record: ImpersonationAuditRecord = {
      action: 'start',
      realAdminId: realUser.id,
      targetUserId,
      at: new Date(),
      reason,
    };
    await config.audit.onStart(record);
    return;
  }

  // STOP — audit is best-effort so a failed write never traps the admin.
  if (path === STOP_IMPERSONATING_PATH) {
    const session = await getSession(ctx.headers);
    const realAdminId = session?.session?.impersonatedBy;
    if (realAdminId && config.audit.onStop) {
      try {
        await config.audit.onStop({
          action: 'stop',
          realAdminId,
          targetUserId: session?.user?.id ?? '',
          at: new Date(),
        });
      } catch (error) {
        logger?.warn('[CattoAuth] impersonation stop-audit failed', {
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }
    return;
  }

  // BLOCKED ACTIONS while impersonating.
  const blocked = [
    ...DEFAULT_BLOCKED_PATHS,
    ...(config.blockedPathsWhileImpersonating ?? []),
  ];
  if (blocked.some((p) => path === p || path.startsWith(p))) {
    const session = await getSession(ctx.headers);
    if (session?.session?.impersonatedBy) {
      throw new APIError('FORBIDDEN', {
        message: 'This action is blocked while impersonating.',
      });
    }
  }
}

function readReasonHeader(headers: unknown): string | undefined {
  const get = (headers as { get?: (name: string) => string | null })?.get;
  if (typeof get !== 'function') return undefined;
  const value = get.call(headers, IMPERSONATION_REASON_HEADER);
  return value ? value : undefined;
}

/** Loose Prisma-ish client shape for the recommended audit table. */
export interface ImpersonationAuditDb {
  impersonationAudit: {
    create(args: { data: Record<string, unknown> }): Promise<unknown>;
  };
}

/**
 * Recommended audit sink backed by an `ImpersonationAudit` Prisma table (see the
 * README for the model). Writes one row per start/stop. Because `onStart`
 * rejects on a failed write, the before-guard aborts the start — so you never
 * get an un-audited impersonation.
 */
export function createPrismaImpersonationAudit(
  db: ImpersonationAuditDb,
): Required<CattoImpersonationConfig['audit']> {
  const write = (record: ImpersonationAuditRecord) =>
    db.impersonationAudit.create({
      data: {
        action: record.action,
        realAdminId: record.realAdminId,
        targetUserId: record.targetUserId,
        reason: record.reason ?? null,
        createdAt: record.at,
      },
    });
  return {
    onStart: async (record) => {
      await write(record);
    },
    onStop: async (record) => {
      await write(record);
    },
  };
}
