<p align="center">
  <img src="./assets/darkdefi.svg" alt="DarkDefi animated banner" width="100%" />
</p>

# DarkDefi

> the future is on Solana.

DarkDefi is the private convergence layer for Dark Ralph, Clawd, MAWD commit
context, Solana market intelligence, and autonomous release control.

It watches.  
It orients.  
It waits.

When `$CLAWD` reaches a `$100,000` market cap through Birdeye data, the release
gate opens autonomously.

No `.env` files belong in this repo. Configure secrets in GitHub Actions only.

## Release Gate

The autonomous release workflow lives at:

```text
.github/workflows/autonomous-release.yml
```

Required GitHub secrets:

```text
BIRDEYE_API_KEY
CLAWD_TOKEN_ADDRESS
```

Optional GitHub variables:

```text
CLAWD_MARKET_CAP_TARGET=100000
```

Manual run:

```bash
gh workflow run autonomous-release.yml
```

Local dry run:

```bash
BIRDEYE_API_KEY=... CLAWD_TOKEN_ADDRESS=... node scripts/check-clawd-market-cap.mjs
```

The checker fails closed when keys are missing, Birdeye is unreachable, or market
cap cannot be determined.

## Included Systems

- `src/` - Dark Ralph TUI core
- `automaton-main/` - autonomous loop primitives
- `clawd-tui/` - local terminal development interface
- `cloudflare-agent-api/` - deployable agent API surface
- `llm-wiki-tang/` - research/reference surface
- `mpl-corenft-staking/` - Solana staking program reference
- `mpp/` - Solana payment package artifacts
- `docs/` - integration notes and public article drafts

`clawd-code-cli` is intentionally kept as an external reference when the local
checkout only contains generated output and dependency folders.

## Operating Rule

DarkDefi does not promise profit, signal, or safety.

It is an agentic release machine with one public condition:

```text
$CLAWD market cap >= $100,000
source: Birdeye
action: release
```

Until then, it remains dark.
