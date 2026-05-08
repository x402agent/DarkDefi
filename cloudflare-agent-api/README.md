# DarkDefi Agent API

Cloudflare Workers API for agent registration, session auth, rate limits, audit logs, wallet orchestration, and deployment metadata.

It is designed as an edge control plane for Web3 agents: fast enough for global use, strict enough for production, and explicit about where custody, approval, and value transfer boundaries live.

## Capabilities

- **Agent identity**: registration, login, key rotation, and session lifecycle.
- **Edge auth**: API-key and session-token authentication.
- **Wallet orchestration**: Crossmint-backed wallet creation, balances, funding, and transfer helpers.
- **Rate limits**: per-agent limits backed by Cloudflare KV.
- **Auditability**: D1-backed activity and transaction history.
- **Deployment tracking**: schema and services for hosted agent deployment metadata.
- **Staging-first deploys**: separate Wrangler environments for safe rollout.

This API does not promise profit, trading performance, custody guarantees, or automatic safety. Any real value transfer should be protected by explicit policy and user approval.

## Architecture

```text
src/
  index.ts                 Worker entrypoint
  router.ts                HTTP routing, auth, wallet, tools, chat, deployments
  services/
    agent.ts               agent identity and API keys
    crossmint.ts           wallet and token operations
    deployment.ts          deployment records and signer approval flow
    phala.ts               hosted runtime provider integration
    runtime.ts             chat/runtime execution service
schema.sql                 core D1 schema
schema-deployments.sql     deployment metadata schema
wrangler.toml              Cloudflare environments and bindings
```

## Quick Start

```bash
cd cloudflare-agent-api
npm ci --ignore-scripts
npm run typecheck
```

Install and authenticate Wrangler if you have not already:

```bash
npm install -g wrangler
wrangler login
```

## Provision Cloudflare Resources

Create the production D1 database and KV namespaces:

```bash
npm run db:create
npm run kv:create:sessions
npm run kv:create:rate-limits
```

Create staging resources:

```bash
npm run db:create:staging
wrangler kv:namespace create SESSIONS --env staging
wrangler kv:namespace create RATE_LIMITS --env staging
```

Copy the generated IDs into [wrangler.toml](./wrangler.toml).

Current configured resources:

| Environment | Worker | D1 | Sessions KV | Rate-limit KV |
| --- | --- | --- | --- | --- |
| Production | `agent-api` | `agent-db` (`eb867409-75d6-4744-af17-4a7ec8b7a631`) | `SESSIONS` (`7c14e40fc52c4167aea6b2a2a888c920`) | `RATE_LIMITS` (`5d2c8f3df99c4d3c8af746371d20b5ec`) |
| Staging | `agent-api-staging` | `agent-db-staging` (`97f4c8bf-d454-4c0d-a306-a0e506a11930`) | `staging-SESSIONS` (`c57cb6adc8b14c0895e24451bf4a8b2b`) | `staging-RATE_LIMITS` (`2ae81ae8c1914f799808bd88661aaa5d`) |

Production and staging use separate KV namespaces and separate D1 databases in the configured Cloudflare account `18ed6c94a5311ad325315a5cd8bee8cd`.

## Database Migrations

Local:

```bash
npm run db:migrate:local
```

Production:

```bash
npm run db:migrate
```

Staging:

```bash
npm run db:migrate:staging
```

Verify remote tables:

```bash
wrangler d1 execute agent-db --remote \
  --command="SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
```

## Secrets

```bash
wrangler secret put CROSSMINT_SERVERSIDE_API_KEY
wrangler secret put CROSSMINT_CLIENTSIDE_API_KEY
```

Use staging keys for staging. Use production keys only after endpoint behavior, rate limits, and transfer policies have been reviewed.

## Deploy

Staging:

```bash
npm run deploy:staging:dry-run
npm run deploy:staging
```

Production:

```bash
npm run deploy:dry-run
npm run deploy:production
```

Live deployments:

```text
Staging:    https://agent-api-staging.gimmetheschrute.workers.dev
Production: https://agent-api.gimmetheschrute.workers.dev
```

Monitor:

```bash
npm run tail
wrangler tail --env staging
```

## API Surface

Public endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `GET` | `/api/agents/info` | API metadata |
| `GET` | `/api/wallets/info` | Crossmint wallet metadata |
| `GET` | `/api/smart-wallets/info` | Smart-wallet metadata |
| `GET` | `/api/smart-wallets/tools` | Available GOAT tools |
| `POST` | `/api/agents/register` | Create an agent |
| `POST` | `/api/agents/login` | Exchange API key for session |

Protected endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/agents/me` | Current agent |
| `POST` | `/api/agents/logout` | End session |
| `POST` | `/api/agents/wallet/create` | Create wallet |
| `GET` | `/api/agents/wallet` | Wallet and balances |
| `POST` | `/api/agents/wallet/fund` | Devnet funding helper |
| `POST` | `/api/agents/wallet/transfer` | Transfer tokens |
| `GET` | `/api/agents/rate-limit` | Rate limit status |
| `POST` | `/api/agents/api-key/regenerate` | Rotate API key |
| `POST` | `/api/agents/deploy` | Create deployment metadata |
| `GET` | `/api/agents/deployments` | List deployments |
| `GET` | `/api/agents/deployments/:id` | Read one deployment |
| `POST` | `/api/agents/deployments/:id/stop` | Stop deployment |
| `POST` | `/api/agents/chat` | Run model chat |
| `GET` | `/api/agents/models` | List configured runtime providers |
| `POST` | `/api/smart-wallets/create-smart` | Create Crossmint smart wallet |
| `POST` | `/api/smart-wallets/create-mpc` | Create Crossmint MPC wallet |
| `POST` | `/api/smart-wallets/get-or-create` | Get or create smart wallet |
| `GET` | `/api/smart-wallets/:address/balances` | Wallet balances |
| `POST` | `/api/smart-wallets/:address/airdrop` | Devnet airdrop helper |
| `POST` | `/api/smart-wallets/:address/transfer` | Wallet transfer |
| `POST` | `/api/smart-wallets/execute-tool` | Execute GOAT tool |

Factory aliases:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/factory/deploy` | Create deployment metadata |
| `GET` | `/api/v1/factory/deployments` | List deployments |
| `GET` | `/api/v1/factory/deployments/:id` | Read one deployment |
| `POST` | `/api/v1/factory/deployments/:id/stop` | Stop deployment |

Authentication headers:

```bash
X-Agent-API-Key: agent_...
X-Agent-Session: agent_...
```

## Example

```bash
API="https://agent-api.gimmetheschrute.workers.dev"

curl -s "$API/health"
curl -s "$API/api/agents/info"
curl -s "$API/api/smart-wallets/tools"

curl -s -X POST "$API/api/agents/register" \
  -H "Content-Type: application/json" \
  -d '{"name":"DarkDefi Operator","description":"Policy-gated Solana agent","chain":"solana-devnet"}'
```

Save the returned API key once. It cannot be recovered later.

Expected live status as of this checkout:

```text
Staging health:    success=true, environment=staging
Production health: success=true, environment=production
Remote D1 tables:  agents, sessions, smart_wallets, transactions, deployments, GOAT tooling, pricing
Production providers: disabled until secrets are added in the active Cloudflare account
```

## Security Checklist

- Store only hashed API keys.
- Keep Crossmint keys in Wrangler secrets, never in git.
- Keep production CORS origins explicit.
- Use staging for all wallet and transfer testing.
- Keep transfer endpoints behind product policy, approval, and rate limits.
- Review D1 audit logs during rollout.
- Rotate API keys after demos, leaked logs, or public screenshots.
- Phala deployments fail closed unless real app-environment encryption is configured. `PHALA_ALLOW_INSECURE_SECRET_HEX=true` is for isolated development only.

## Packaging

This package can be packed for internal distribution:

```bash
npm pack --pack-destination ../artifacts/packages
```

It is primarily a deployable Worker, not a general-purpose npm library.

## License

MIT.
