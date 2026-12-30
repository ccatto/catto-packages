# @ccatto/react-auth

React/Next.js authentication package with Better Auth integration, JWT auth, session management, and mobile (Capacitor) support.

## Install

```bash
npm install @ccatto/react-auth
# or
yarn add @ccatto/react-auth
```

## Quick Start

```tsx
// Client-side
import { useSession, signIn, signOut } from '@ccatto/react-auth';

function Profile() {
  const session = useSession();

  if (!session) return <button onClick={() => signIn()}>Sign In</button>;

  return (
    <div>
      <p>Welcome, {session.user.name}</p>
      <button onClick={() => signOut()}>Sign Out</button>
    </div>
  );
}
```

```typescript
// Server-side
import { createCattoAuth } from '@ccatto/react-auth/server';
```

## Sub-exports

| Entry Point | Description |
| --- | --- |
| `@ccatto/react-auth` | Client-side hooks, providers, types |
| `@ccatto/react-auth/server` | Server-side auth config, session enrichment |

## User impersonation (admin "View as user")

Lets a platform/super admin act as any user and return in one click, built on Better
Auth's [admin plugin](https://better-auth.com/docs/plugins/admin) (no custom session
swapping). OFF by default; every rule is enforced server-side in Better Auth hooks, so
calling the endpoints directly cannot bypass them.

**1. Prisma fields** - the admin plugin needs `impersonatedBy` on the session, and the
recommended audit table stores who did what:

```prisma
model Session {
  // ...existing fields...
  impersonatedBy String?
}

model ImpersonationAudit {
  id           String   @id @default(cuid())
  action       String   // 'start' | 'stop'
  realAdminId  String
  targetUserId String
  reason       String?
  createdAt    DateTime @default(now())

  @@index([realAdminId])
  @@index([targetUserId])
}
```

**2. Server** - pass `impersonation` to `createCattoAuth`:

```ts
import { createCattoAuth, createPrismaImpersonationAudit } from '@ccatto/react-auth/server';

export const { auth, getImpersonationContext } = createCattoAuth({
  database: prisma,
  databaseProvider: 'postgresql',
  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.BETTER_AUTH_URL!,
  impersonation: {
    enabled: true,
    impersonatorRoles: ['platform_admin', 'super_admin'], // checked against user.role
    sessionDurationSeconds: 60 * 60,                       // 1 hour (default)
    allowImpersonatingAdmins: false,                       // admins can't be impersonated
    blockedPathsWhileImpersonating: ['/payments'],         // app-specific extras
    audit: createPrismaImpersonationAudit(prisma),         // onStart throw => start aborts
  },
});
```

On every write, log both ids with the current-actor context:

```ts
const { user, isImpersonating, realAdminId } = await getImpersonationContext(req.headers);
```

**3. Client** - add Better Auth's `adminClient()` to your client, then wrap it:

```ts
import { adminClient } from 'better-auth/client/plugins';
import { createImpersonationActions } from '@ccatto/react-auth';

export const authClient = createAuthClient({ plugins: [adminClient()] });
export const impersonation = createImpersonationActions({ authClient });
// impersonation.impersonateUser({ userId, reason }) / impersonation.stopImpersonating()
// Both clear cached session data and do a full reload. stopImpersonating recovers from an
// expired impersonated session: restores the admin if still valid, else sends them to
// sign-in with ?reason=impersonation-expired.
```

**4. UI** - use `ImpersonationBannerCatto` (every page while active) and
`ViewAsUserButtonCatto` (in your admin user list) from `@ccatto/ui`.

**What's enforced:** only `impersonatorRoles` can start; no nested impersonation; the
target cannot be an impersonator role unless `allowImpersonatingAdmins`; email / password /
sign-in-method / account-deletion endpoints (plus your `blockedPathsWhileImpersonating`) are
refused while impersonating; start/stop are audited and a failed START audit aborts the
start. The custom access-control role grants ONLY the `impersonate` permission - enabling the
plugin does not hand your roles set-role / ban / delete / set-password.

**Better Auth version note:** this uses `allowImpersonatingAdmins` (Better Auth 1.4-1.6). The
before-guard also enforces the admin-target rule, so behavior is correct on 1.7.32+ where
`allowImpersonatingAdmins` is deprecated in favor of the `impersonate-admins` permission.

## Peer Dependencies

| Package | Version | Required |
| --- | --- | --- |
| `better-auth` | `>=1.0.0` | Yes |
| `next` | `>=14.0.0` | Yes |
| `react` | `>=18.0.0` | Yes |
| `zustand` | `>=4.0.0` | Yes |
| `@apollo/client` | `*` | No |
| `@capacitor/core` | `*` | No |
| `@capacitor/preferences` | `*` | No |
| `@simplewebauthn/browser` | `*` | No |
| `graphql` | `*` | No |

## License

MIT
