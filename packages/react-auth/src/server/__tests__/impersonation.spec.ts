import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CattoImpersonationConfig } from '../../types/config';
import {
  buildImpersonationAdminPlugin,
  createPrismaImpersonationAudit,
  deriveImpersonationContext,
  runImpersonationBeforeGuards,
  type ImpersonationSessionLike,
} from '../impersonation';

const ADMIN = { id: 'admin-1', role: 'platform_admin' as string };
const TARGET = 'user-9';

function makeConfig(
  overrides: Partial<CattoImpersonationConfig> = {},
): CattoImpersonationConfig {
  return {
    enabled: true,
    audit: { onStart: vi.fn(async () => {}), onStop: vi.fn(async () => {}) },
    ...overrides,
  };
}

function makeCtx(path: string, body?: unknown, reason?: string) {
  const headers = new Headers();
  if (reason) headers.set('x-impersonation-reason', reason);
  return { path, body, headers };
}

function makeDeps(opts: {
  config: CattoImpersonationConfig;
  session: ImpersonationSessionLike | null;
  targetRole?: string | null;
  ctx: ReturnType<typeof makeCtx>;
}) {
  return {
    ctx: opts.ctx,
    config: opts.config,
    getSession: vi.fn(async () => opts.session),
    lookupUserRole: vi.fn(async () => opts.targetRole ?? null),
    logger: { warn: vi.fn() },
  };
}

describe('deriveImpersonationContext', () => {
  it('reports not impersonating for a normal session', () => {
    const ctx = deriveImpersonationContext({ user: { id: 'u1' }, session: {} });
    expect(ctx).toEqual({
      user: { id: 'u1' },
      isImpersonating: false,
      realAdminId: null,
    });
  });

  it('reports impersonating with the real admin id', () => {
    const ctx = deriveImpersonationContext({
      user: { id: TARGET },
      session: { impersonatedBy: ADMIN.id },
    });
    expect(ctx.isImpersonating).toBe(true);
    expect(ctx.realAdminId).toBe(ADMIN.id);
    expect(ctx.user).toEqual({ id: TARGET });
  });

  it('handles a null session', () => {
    expect(deriveImpersonationContext(null)).toEqual({
      user: null,
      isImpersonating: false,
      realAdminId: null,
    });
  });
});

describe('runImpersonationBeforeGuards - start', () => {
  beforeEach(() => vi.clearAllMocks());

  it('allows an impersonator role and audits before committing', async () => {
    const config = makeConfig();
    const deps = makeDeps({
      config,
      session: { user: ADMIN, session: {} },
      targetRole: 'user',
      ctx: makeCtx('/admin/impersonate-user', { userId: TARGET }, 'debugging'),
    });
    await expect(runImpersonationBeforeGuards(deps)).resolves.toBeUndefined();
    expect(config.audit.onStart).toHaveBeenCalledTimes(1);
    expect(config.audit.onStart).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'start',
        realAdminId: ADMIN.id,
        targetUserId: TARGET,
        reason: 'debugging',
      }),
    );
  });

  it('refuses a non-impersonator role and does not audit', async () => {
    const config = makeConfig();
    const deps = makeDeps({
      config,
      session: { user: { id: 'u2', role: 'user' }, session: {} },
      targetRole: 'user',
      ctx: makeCtx('/admin/impersonate-user', { userId: TARGET }),
    });
    await expect(runImpersonationBeforeGuards(deps)).rejects.toThrow(
      /not allowed/i,
    );
    expect(config.audit.onStart).not.toHaveBeenCalled();
  });

  it('refuses nested impersonation', async () => {
    const config = makeConfig();
    const deps = makeDeps({
      config,
      session: { user: ADMIN, session: { impersonatedBy: 'someone' } },
      targetRole: 'user',
      ctx: makeCtx('/admin/impersonate-user', { userId: TARGET }),
    });
    await expect(runImpersonationBeforeGuards(deps)).rejects.toThrow(
      /already impersonating/i,
    );
    expect(config.audit.onStart).not.toHaveBeenCalled();
  });

  it('refuses impersonating an admin by default', async () => {
    const config = makeConfig();
    const deps = makeDeps({
      config,
      session: { user: ADMIN, session: {} },
      targetRole: 'platform_admin',
      ctx: makeCtx('/admin/impersonate-user', { userId: 'admin-2' }),
    });
    await expect(runImpersonationBeforeGuards(deps)).rejects.toThrow(
      /cannot be impersonated/i,
    );
  });

  it('allows impersonating an admin when allowImpersonatingAdmins is true', async () => {
    const config = makeConfig({ allowImpersonatingAdmins: true });
    const deps = makeDeps({
      config,
      session: { user: ADMIN, session: {} },
      targetRole: 'platform_admin',
      ctx: makeCtx('/admin/impersonate-user', { userId: 'admin-2' }),
    });
    await expect(runImpersonationBeforeGuards(deps)).resolves.toBeUndefined();
    expect(config.audit.onStart).toHaveBeenCalledTimes(1);
  });

  it('aborts the start when the audit write fails', async () => {
    const config = makeConfig({
      audit: {
        onStart: vi.fn(async () => {
          throw new Error('db down');
        }),
      },
    });
    const deps = makeDeps({
      config,
      session: { user: ADMIN, session: {} },
      targetRole: 'user',
      ctx: makeCtx('/admin/impersonate-user', { userId: TARGET }),
    });
    await expect(runImpersonationBeforeGuards(deps)).rejects.toThrow(/db down/);
  });
});

describe('runImpersonationBeforeGuards - stop', () => {
  beforeEach(() => vi.clearAllMocks());

  it('audits the stop with the real admin id', async () => {
    const config = makeConfig();
    const deps = makeDeps({
      config,
      session: { user: { id: TARGET }, session: { impersonatedBy: ADMIN.id } },
      ctx: makeCtx('/admin/stop-impersonating'),
    });
    await runImpersonationBeforeGuards(deps);
    expect(config.audit.onStop).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'stop',
        realAdminId: ADMIN.id,
        targetUserId: TARGET,
      }),
    );
  });

  it('does not throw (never traps the admin) when stop audit fails', async () => {
    const config = makeConfig({
      audit: {
        onStart: vi.fn(async () => {}),
        onStop: vi.fn(async () => {
          throw new Error('audit down');
        }),
      },
    });
    const deps = makeDeps({
      config,
      session: { user: { id: TARGET }, session: { impersonatedBy: ADMIN.id } },
      ctx: makeCtx('/admin/stop-impersonating'),
    });
    await expect(runImpersonationBeforeGuards(deps)).resolves.toBeUndefined();
    expect(deps.logger.warn).toHaveBeenCalled();
  });
});

describe('runImpersonationBeforeGuards - blocked actions', () => {
  beforeEach(() => vi.clearAllMocks());

  it('blocks a default account-safety path while impersonating', async () => {
    const config = makeConfig();
    const deps = makeDeps({
      config,
      session: { user: { id: TARGET }, session: { impersonatedBy: ADMIN.id } },
      ctx: makeCtx('/change-email', { newEmail: 'x@y.com' }),
    });
    await expect(runImpersonationBeforeGuards(deps)).rejects.toThrow(
      /blocked while impersonating/i,
    );
  });

  it('allows the same path when NOT impersonating', async () => {
    const config = makeConfig();
    const deps = makeDeps({
      config,
      session: { user: { id: TARGET }, session: {} },
      ctx: makeCtx('/change-email', { newEmail: 'x@y.com' }),
    });
    await expect(runImpersonationBeforeGuards(deps)).resolves.toBeUndefined();
  });

  it('blocks an app-added path while impersonating', async () => {
    const config = makeConfig({
      blockedPathsWhileImpersonating: ['/payments'],
    });
    const deps = makeDeps({
      config,
      session: { user: { id: TARGET }, session: { impersonatedBy: ADMIN.id } },
      ctx: makeCtx('/payments/charge', {}),
    });
    await expect(runImpersonationBeforeGuards(deps)).rejects.toThrow(
      /blocked while impersonating/i,
    );
  });
});

describe('createPrismaImpersonationAudit', () => {
  it('writes a row on start', async () => {
    const create = vi.fn(async () => ({}));
    const audit = createPrismaImpersonationAudit({
      impersonationAudit: { create },
    });
    await audit.onStart({
      action: 'start',
      realAdminId: ADMIN.id,
      targetUserId: TARGET,
      at: new Date('2026-01-01T00:00:00Z'),
      reason: 'why',
    });
    expect(create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: 'start',
        realAdminId: ADMIN.id,
        targetUserId: TARGET,
        reason: 'why',
      }),
    });
  });

  it('rejects when the write fails (so the start aborts)', async () => {
    const audit = createPrismaImpersonationAudit({
      impersonationAudit: {
        create: vi.fn(async () => {
          throw new Error('insert failed');
        }),
      },
    });
    await expect(
      audit.onStart({
        action: 'start',
        realAdminId: ADMIN.id,
        targetUserId: TARGET,
        at: new Date(),
      }),
    ).rejects.toThrow(/insert failed/);
  });
});

describe('buildImpersonationAdminPlugin', () => {
  it('builds the Better Auth admin plugin', () => {
    const plugin = buildImpersonationAdminPlugin(makeConfig());
    expect(plugin).toBeDefined();
    expect(plugin.id).toBe('admin');
  });
});
