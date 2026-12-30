'use client';

/**
 * @ccatto/react-auth - Impersonation client actions
 *
 * Thin wrappers over Better Auth's admin-client `impersonateUser` /
 * `stopImpersonating`, with the edge-case handling the raw calls do not do:
 * clearing cached session data and doing a FULL reload after start/stop (so
 * nothing from the previous user stays on screen), and recovering gracefully
 * when the impersonated session has expired.
 *
 * The package does not create the Better Auth client (apps do), so pass your
 * client in. It MUST include the `adminClient()` plugin, e.g.:
 *
 *   import { adminClient } from 'better-auth/client/plugins';
 *   export const authClient = createAuthClient({ plugins: [adminClient()] });
 */
import { sessionStore } from './session-store';
import { IMPERSONATION_REASON_HEADER } from '../shared/impersonation-constants';

export interface CattoImpersonationClientConfig {
  /** Better Auth client that includes the `adminClient()` plugin. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  authClient: any;
  /**
   * Where to reload after a successful start/stop. Default: the current URL
   * (start) / the app root (stop). A full reload clears all in-memory state.
   */
  reloadTo?: string;
  /** Where to send the admin if their session is gone. Default: '/sign-in'. */
  signInPath?: string;
}

export interface CattoImpersonationActions {
  /** Start impersonating a user, then clear cache + full reload. */
  impersonateUser(args: { userId: string; reason?: string }): Promise<void>;
  /**
   * Stop impersonating and return to the admin. If the impersonated session has
   * expired (stop returns unauthorized), restore to the admin when still valid,
   * otherwise send them to sign-in with a clear reason. Always clears cache.
   */
  stopImpersonating(): Promise<void>;
}

function hardReload(url?: string): void {
  if (typeof window === 'undefined') return;
  window.location.assign(url ?? window.location.href);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resultError(res: any): unknown {
  return res?.error ?? null;
}

export function createImpersonationActions(
  config: CattoImpersonationClientConfig,
): CattoImpersonationActions {
  const { authClient } = config;
  const signInPath = config.signInPath ?? '/sign-in';

  return {
    async impersonateUser({ userId, reason }) {
      const fetchOptions = reason
        ? { headers: { [IMPERSONATION_REASON_HEADER]: reason } }
        : undefined;
      let res;
      try {
        res = await authClient.admin.impersonateUser({ userId }, fetchOptions);
      } catch (error) {
        res = { error };
      }
      const error = resultError(res);
      if (error) {
        const message =
          (error as { message?: string })?.message ??
          'Failed to start impersonation.';
        throw new Error(message);
      }
      // Clear cached user data and fully reload so nothing from the admin's
      // view survives into the impersonated view.
      sessionStore.setSession(null);
      hardReload(config.reloadTo);
    },

    async stopImpersonating() {
      let res;
      try {
        res = await authClient.admin.stopImpersonating();
      } catch (error) {
        res = { error };
      }
      // Always drop cached session data, whichever branch we take.
      sessionStore.setSession(null);

      if (resultError(res)) {
        // Impersonated session likely expired -> stop returns unauthorized.
        // If the admin session is still valid it was restored; reload to it.
        // Otherwise the admin is effectively signed out: go to sign-in.
        let hasSession = false;
        try {
          const current = await authClient.getSession();
          hasSession = Boolean(current?.data?.user ?? current?.data?.session);
        } catch {
          hasSession = false;
        }
        if (hasSession) {
          hardReload(config.reloadTo);
        } else {
          hardReload(`${signInPath}?reason=impersonation-expired`);
        }
        return;
      }

      hardReload(config.reloadTo ?? '/');
    },
  };
}
