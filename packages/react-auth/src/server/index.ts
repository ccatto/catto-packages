/**
 * @ccatto/react-auth/server - Server Exports
 *
 * Server-side auth configuration and session enrichment.
 * These exports do NOT have 'use client' directive.
 *
 * @example
 * import { createCattoAuth } from '@ccatto/react-auth/server';
 */

export { createCattoAuth, type CreateCattoAuthResult } from './create-auth';
export type {
  CattoAuthServerConfig,
  CattoAuthSocialProvider,
  CattoAuthPhoneConfig,
  CattoImpersonationConfig,
  ImpersonationAuditRecord,
} from '../types/config';
export {
  createPrismaImpersonationAudit,
  deriveImpersonationContext,
  buildImpersonationAdminPlugin,
  runImpersonationBeforeGuards,
  DEFAULT_IMPERSONATOR_ROLES,
  DEFAULT_SESSION_DURATION_SECONDS,
  DEFAULT_BLOCKED_PATHS,
  IMPERSONATE_PATH,
  STOP_IMPERSONATING_PATH,
  IMPERSONATION_REASON_HEADER,
  type ImpersonationContext,
  type ImpersonationSessionLike,
  type ImpersonationAuditDb,
  type ImpersonationGuardDeps,
} from './impersonation';
