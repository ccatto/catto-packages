# npm Publishing Setup

All `@ccatto/*` packages are published to [npmjs.com](https://www.npmjs.com/settings/ccatto/packages) under the `catto` organization.

## npm Account

- **Username:** ccatto
- **Scope:** `@ccatto` (tied to npm username `ccatto`)
- **Packages page:** https://www.npmjs.com/settings/ccatto/packages

> **⚠️ Two accounts? Use `ccatto`.** The `@ccatto` scope is owned by the npm
> user **`ccatto`** — tokens must be generated while logged in as that account,
> not any other personal npm account. Verify before generating a token:
> - On the web: the avatar/username top-right of npmjs.com must read **ccatto**.
> - In a terminal: `npm whoami` must print `ccatto` (run `npm login` if not).

## Where is the token? (quick answer)

- **The live token lives only in the GitHub repo secret `NPM_TOKEN`** — not on
  npm. npm shows a granular token's value **once, at creation**, then never
  again, so there's nothing to "look up" on npm. You can only overwrite it.
- **To generate a NEW token:** npm → avatar menu → **Access Tokens**, or go
  straight to **https://www.npmjs.com/settings/ccatto/tokens** (this is the
  *tokens* page — note it is different from the *packages* page
  `.../ccatto/packages`, which lists published packages, not tokens).
- **To install the token:** paste it into the GitHub repo secret at
  https://github.com/ccatto/catto-packages/settings/secrets/actions → `NPM_TOKEN`.

See [NPM_TOKEN](#npm_token-granular-access-token) below for the exact token
settings and the full rotation steps.

## NPM_TOKEN (Granular Access Token)

The GitHub Actions publish workflow uses an `NPM_TOKEN` secret to authenticate with npm.

### Token settings

| Setting | Value |
|---------|-------|
| **Token name** | `NPM_TOKEN` |
| **Description** | Automation token for publishing @ccatto/* packages to npmjs.com |
| **Expiration** | 90 days (maximum for granular tokens) |
| **Packages and scopes** | Read and write — scope to `@ccatto` (all packages) |
| **Organizations** | No access |
| **IP ranges** | Blank (GitHub Actions uses dynamic IPs) |
| **Bypass 2FA** | **Yes (checked)** — required so CI can publish unattended while the `ccatto` account enforces 2FA on writes. (See the deprecation note below.) |

> **⏳ Bypass-2FA tokens are being retired (npm, Jan 2027).** npm is phasing out
> tokens that bypass 2FA for publishing. The checkbox still works today, but the
> durable fix is **Trusted Publishing (OIDC)** — GitHub Actions authenticates to
> npm directly with no stored token to rotate. Plan to migrate `publish.yml`
> before **Jan 2027**; until then, a bypass-2FA granular token is fine.

### Where it's stored

The token is added as a repository secret in GitHub:

**GitHub repo** > Settings > Secrets and variables > Actions > `NPM_TOKEN`

### Token rotation

Granular access tokens expire after **90 days** (max). Set a calendar reminder to rotate before expiration.

**To rotate:**

1. Go to https://www.npmjs.com/settings/ccatto/tokens
2. Generate a new Granular Access Token with the same settings above
3. Go to https://github.com/ccatto/catto-packages/settings/secrets/actions
4. Update the `NPM_TOKEN` secret with the new token value
5. Delete the old token from npm

## GitHub Actions & Workflows

**GitHub Actions** is GitHub's built-in CI/CD platform — it runs automation in response to repository events (pushes, PRs, schedules, etc.).

A **workflow** is a single automation defined as a `.yml` file in `.github/workflows/`. Each workflow contains **jobs**, and each job contains **steps**. Think of Actions as the engine, and workflows as the programs that run on it.

### Our workflows

We have two workflows:

| Workflow | File | Trigger | Purpose |
|----------|------|---------|---------|
| **CI** | `.github/workflows/ci.yml` | Pull requests to `main` | Builds all packages and runs tests. Validates code before merge. |
| **Publish Packages** | `.github/workflows/publish.yml` | Push to `main` (when `packages/**` changes) | Builds all packages, then publishes any with unpublished versions to npm. |

**Flow:** Open PR → CI runs (build + test) → Merge to main → Publish Packages runs → new versions go live on npm.

## How publishing works

The `.github/workflows/publish.yml` workflow:

1. Triggers on push to `main` when files under `packages/` change
2. Installs dependencies and builds all packages via Turborepo
3. For each package, checks if the current version is already published on npm
4. If not published, runs `npm publish` (with `"access": "public"` from `publishConfig`)

**To publish a new version:**

1. Bump the version in the package's `package.json`
2. Merge to `main`
3. The workflow automatically publishes the new version

## Local publishing (manual)

If you need to publish manually:

```bash
# Login to npm (one-time)
npm login

# Build the package
yarn build

# Publish from the package directory
cd packages/<package-name>
npm publish
```

## Consumer setup

Since packages are on the public npm registry, consumers just install normally:

```bash
npm install @ccatto/nest-auth
```

No `.npmrc` configuration or special auth needed.
