# Changelog

All notable changes to @ccatto/react-auth will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.5.0] - 2026-12-30

### Added

- **Reusable user impersonation** (Better Auth `admin` plugin; no custom session swapping).
  OFF by default; opt in via the new `impersonation` option on `createCattoAuth`. All rules are
  enforced server-side in Better Auth `before` hooks, so calling the endpoints directly cannot
  bypass them.
  - Config: `impersonatorRoles` (default `['platform_admin','super_admin']`),
    `sessionDurationSeconds` (default 3600), `allowImpersonatingAdmins` (default false),
    `blockedPathsWhileImpersonating`, and a required `audit` sink.
  - Least-privilege access control: the impersonator role is granted ONLY the `impersonate`
    permission, so enabling the plugin does not also hand out set-role / ban / delete /
    set-password.
  - Guards: only configured roles can start; no nested impersonation; the target cannot be an
    impersonator role unless `allowImpersonatingAdmins`; email / password / sign-in-method /
    account-deletion endpoints (plus app-supplied paths) are blocked while impersonating;
    start/stop are audited and a failed START audit aborts the start.
  - Server helper `getImpersonationContext(headers)` -> `{ user, isImpersonating, realAdminId }`.
  - Recommended audit sink `createPrismaImpersonationAudit(db)` (writes an `ImpersonationAudit`
    table).
  - Client factory `createImpersonationActions({ authClient })` -> `impersonateUser` /
    `stopImpersonating` that clear cached session data, do a full reload, and recover from an
    expired impersonated session (restore the admin if valid, else go to sign-in).
  - Version-aware: uses `allowImpersonatingAdmins` (Better Auth 1.4-1.6) and the before-guard
    enforces the admin-target rule so behavior is correct on 1.7.32+ too.
