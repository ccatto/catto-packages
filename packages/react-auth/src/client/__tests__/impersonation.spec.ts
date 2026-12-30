import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createImpersonationActions } from '../impersonation';
import { sessionStore } from '../session-store';

describe('createImpersonationActions', () => {
  let assign: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    assign = vi.fn();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (globalThis as any).window = {
      location: { assign, href: 'http://app/current' },
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sessionStore.setSession({ user: { id: 'x' } } as any);
  });

  afterEach(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (globalThis as any).window;
    vi.clearAllMocks();
  });

  it('starts impersonation with the reason header, clears cache, reloads', async () => {
    const authClient = {
      admin: {
        impersonateUser: vi.fn(async () => ({ data: {}, error: null })),
      },
    };
    const actions = createImpersonationActions({ authClient });
    await actions.impersonateUser({ userId: 'u9', reason: 'debugging' });

    expect(authClient.admin.impersonateUser).toHaveBeenCalledWith(
      { userId: 'u9' },
      { headers: { 'x-impersonation-reason': 'debugging' } },
    );
    expect(sessionStore.getSession()).toBeNull();
    expect(assign).toHaveBeenCalled();
  });

  it('throws and does NOT reload when start returns an error', async () => {
    const authClient = {
      admin: {
        impersonateUser: vi.fn(async () => ({ error: { message: 'nope' } })),
      },
    };
    const actions = createImpersonationActions({ authClient });
    await expect(actions.impersonateUser({ userId: 'u9' })).rejects.toThrow(
      /nope/,
    );
    expect(assign).not.toHaveBeenCalled();
  });

  it('stop: reloads to the app root on success', async () => {
    const authClient = {
      admin: { stopImpersonating: vi.fn(async () => ({ data: {}, error: null })) },
      getSession: vi.fn(),
    };
    const actions = createImpersonationActions({ authClient });
    await actions.stopImpersonating();
    expect(sessionStore.getSession()).toBeNull();
    expect(assign).toHaveBeenCalledWith('/');
  });

  it('stop: redirects to sign-in when expired and the admin session is gone', async () => {
    const authClient = {
      admin: {
        stopImpersonating: vi.fn(async () => ({
          error: { message: 'unauthorized' },
        })),
      },
      getSession: vi.fn(async () => ({ data: null })),
    };
    const actions = createImpersonationActions({ authClient, signInPath: '/login' });
    await actions.stopImpersonating();
    expect(assign).toHaveBeenCalledWith('/login?reason=impersonation-expired');
  });

  it('stop: reloads to admin when expired but the admin session is still valid', async () => {
    const authClient = {
      admin: {
        stopImpersonating: vi.fn(async () => ({
          error: { message: 'unauthorized' },
        })),
      },
      getSession: vi.fn(async () => ({ data: { user: { id: 'admin-1' } } })),
    };
    const actions = createImpersonationActions({ authClient });
    await actions.stopImpersonating();
    expect(assign).toHaveBeenCalledWith('http://app/current');
  });
});
