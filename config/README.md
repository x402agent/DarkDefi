# DarkDefi Configuration

Configuration templates for release-gate and token-aware automation.

This directory should contain non-secret configuration only. Values wrapped in `${...}` are environment-backed placeholders and must be resolved from GitHub Actions secrets, GitHub variables, Cloudflare secrets, or local development environment variables.

## Files

| File | Purpose |
| --- | --- |
| `tokens.json` | Token and data-source template for the autonomous release gate and optional notifications. |

## Rules

- Do not commit API keys, wallet private keys, webhook URLs, SMTP passwords, RPC keys, or seed phrases.
- Keep production secrets in GitHub Actions or the target deployment platform.
- Keep `.env` files local and gitignored.
- Treat token metadata as operational configuration, not financial advice.

## Release Gate Inputs

Required:

```text
BIRDEYE_API_KEY
CLAWD_TOKEN_ADDRESS
```

Optional:

```text
CLAWD_MARKET_CAP_TARGET
DISCORD_WEBHOOK_URL
SMTP_HOST
SMTP_USER
SMTP_PASS
```

The root release gate currently uses [scripts/check-clawd-market-cap.mjs](../scripts/check-clawd-market-cap.mjs) as source of truth. This directory is a configuration surface for future multi-token automation.
