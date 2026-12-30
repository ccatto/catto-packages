/**
 * @ccatto/react-auth - Impersonation constants (dependency-free)
 *
 * Plain values shared by the server guards and the client wrappers. This module
 * imports nothing from better-auth, so it is safe to pull into a client bundle.
 */

/** Default roles allowed to impersonate (checked against `user.role`). */
export const DEFAULT_IMPERSONATOR_ROLES = ['platform_admin', 'super_admin'];

/** Default impersonated-session length (1 hour), per Better Auth's default. */
export const DEFAULT_SESSION_DURATION_SECONDS = 60 * 60;

/** Better Auth admin-plugin endpoint paths for start/stop. */
export const IMPERSONATE_PATH = '/admin/impersonate-user';
export const STOP_IMPERSONATING_PATH = '/admin/stop-impersonating';

/**
 * Account-safety endpoints blocked while impersonating (email, password,
 * sign-in methods, account deletion), including Better Auth's own admin
 * endpoints so a direct call cannot change the target's credentials. Matched by
 * prefix; apps add more via `blockedPathsWhileImpersonating` (e.g. payments).
 */
export const DEFAULT_BLOCKED_PATHS = [
  '/change-email',
  '/change-password',
  '/set-password',
  '/update-user',
  '/delete-user',
  '/unlink-account',
  '/admin/set-password',
  '/admin/set-role',
  '/admin/remove-user',
];

/** Header the client wrapper uses to pass an optional audit reason. */
export const IMPERSONATION_REASON_HEADER = 'x-impersonation-reason';
