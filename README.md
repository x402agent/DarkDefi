<p align="center">
  <img src="./assets/darkdefi.svg" alt="DarkDefi animated banner" width="100%" />
</p>

<h1 align="center">DarkDefi</h1>

<p align="center">
  <strong>the future is on Solana.</strong>
</p>

<p align="center">
  <a href="#installation">Installation</a> •
  <a href="#usage">Usage</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#contributing">Contributing</a> •
  <a href="#security">Security</a>
</p>

<p align="center">
  <img src="https://img.shields.io/github/license/x402agent/DarkDefi" alt="License">
  <img src="https://img.shields.io/github/actions/workflow/status/x402agent/DarkDefi/autonomous-release.yml" alt="Autonomous Release">
  <img src="https://img.shields.io/github/actions/workflow/status/x402agent/DarkDefi/codeql-analysis.yml" alt="CodeQL">
  <img src="https://img.shields.io/badge/Solana-9945FF?style=flat&logo=solana&logoColor=white" alt="Solana">
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white" alt="TypeScript">
</p>

---

DarkDefi is the private convergence layer for Dark Ralph, Clawd, MAWD commit context, Solana market intelligence, and autonomous release control.

It watches.  
It orients.  
It waits.

When `$CLAWD` reaches a `$100,000` market cap through Birdeye data, the release gate opens autonomously.

## 🚀 Features

- **Autonomous Release Control**: Market-cap triggered releases
- **Solana Integration**: Native support for Solana tokens and programs
- **Multi-Source Intelligence**: Birdeye API integration for market data
- **Agentic Architecture**: Autonomous loop primitives and AI agents
- **Terminal Interface**: Bloomberg-style TUI for trading and monitoring
- **Cloud Deployment**: Cloudflare Workers API for scalable agent hosting
- **Research Surface**: LLM-powered wiki and reference system

## 📦 Installation

### Prerequisites

- Node.js >= 18.0.0
- Bun >= 1.0.0 (recommended)
- Git

### Clone and Setup

```bash
git clone https://github.com/x402agent/DarkDefi.git
cd DarkDefi
bun install
bun run build
```

### Configuration

No `.env` files belong in this repo. Configure secrets in GitHub Actions only.

Required GitHub secrets:
- `BIRDEYE_API_KEY`: Your Birdeye API key
- `CLAWD_TOKEN_ADDRESS`: The Solana token address for $CLAWD

Optional GitHub variables:
- `CLAWD_MARKET_CAP_TARGET`: Market cap threshold (default: 100000)

## 🎯 Usage

### Local Development

```bash
# Start the TUI
bun run dev

# Build for production
bun run build

# Run tests
bun run test
```

### Autonomous Release Gate

The release gate monitors $CLAWD market cap every 30 minutes.

#### Manual Trigger

```bash
gh workflow run autonomous-release.yml
```

#### Local Dry Run

```bash
BIRDEYE_API_KEY=... CLAWD_TOKEN_ADDRESS=... node scripts/check-clawd-market-cap.mjs
```

The checker fails closed when keys are missing, Birdeye is unreachable, or market cap cannot be determined.

## 🏗️ Architecture

### Core Systems

- **`src/`** - Dark Ralph TUI core
- **`automaton-main/`** - Autonomous loop primitives
- **`clawd-tui/`** - Local terminal development interface
- **`cloudflare-agent-api/`** - Deployable agent API surface
- **`llm-wiki-tang/`** - Research/reference surface
- **`mpl-corenft-staking/`** - Solana staking program reference
- **`mpp/`** - Solana payment package artifacts
- **`docs/`** - Integration notes and public article drafts

`clawd-code-cli` is intentionally kept as an external reference when the local checkout only contains generated output and dependency folders.

### Release Gate Logic

```mermaid
graph TD
    A[Scheduled Check] --> B[Fetch $CLAWD Market Cap]
    B --> C{Market Cap >= Target?}
    C -->|No| D[Remain Dark]
    C -->|Yes| E[Create Release]
    E --> F[Notify Stakeholders]
```

## 🔒 Security

DarkDefi implements multiple security measures:

- **No Local Secrets**: All sensitive data managed via GitHub Secrets
- **Automated Scanning**: CodeQL security analysis on every push
- **Dependency Updates**: Weekly Dependabot updates
- **Fail-Safe Design**: Release gate fails closed on errors
- **Audit Logging**: Comprehensive logging for all operations

See [SECURITY.md](SECURITY.md) for details.

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Development Setup

```bash
# Install dependencies
bun install

# Run tests
bun run test

# Lint code
bun run lint

# Type check
bun run typecheck
```

## 📜 Operating Rule

DarkDefi does not promise profit, signal, or safety.

It is an agentic release machine with one public condition:

```
$CLAWD market cap >= $100,000
source: Birdeye
action: release
```

Until then, it remains dark.

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## ⚠️ Disclaimer

This software is for educational and research purposes. Not financial advice. Use at your own risk.
