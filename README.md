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
  <a href="#packages">Packages</a> •
  <a href="#deployment">Deployment</a> •
  <a href="#codebase-map">Codebase Map</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#interoperability">Interoperability</a> •
  <a href="#open-source-safety">Open Source Safety</a> •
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

## Features

- **Autonomous release control**: Market-cap gated GitHub release workflow
- **Fail-closed market data**: Birdeye checks reject missing secrets, invalid targets, malformed token addresses, bad payloads, timeouts, and unusable market-cap fields
- **Stable release artifact**: A single `clawd-unlocked` tag prevents repeated scheduled releases after the threshold is crossed
- **Automation control plane**: TUI and CLI loop readiness across GitHub release gate, Cloudflare, package artifacts, automaton runtime, and Solana program state
- **Solana integration**: Native support for Solana token intelligence and program references
- **Agentic architecture**: Autonomous loop primitives, terminal interfaces, and deployable API surfaces
- **Cloud deployment**: Cloudflare Workers API for hosted agent operations
- **Security baseline**: CI, CodeQL, Dependabot, CODEOWNERS, responsible disclosure policy, and threat model

## Installation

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

## Usage

### Local Development

```bash
# Start the TUI
bun run dev

# Build for production
bun run build

# Run tests
bun run test
```

### Automation Control Plane

DarkDefi's main operator surface is the automation loop board. It turns the repo, package artifacts, Cloudflare Worker, release gate, automaton runtime, and Solana program into one readiness snapshot.

```bash
# Full automation readiness report
bun run src/cli.tsx automation

# API key and automation health summary
bun run src/cli.tsx status
```

When running the packaged CLI outside the repo, point it at the checkout:

```bash
DARKDEFI_ROOT=/path/to/DarkDefi dark-ralph automation
```

Inside the TUI, press `6` to open `AUTOMATION`. From the command console, use:

```text
/automation
/release-gate
/status
```

Current loop states are intentionally conservative:

| Loop | Ready condition |
| --- | --- |
| `$CLAWD Release Gate` | GitHub workflow exists and `BIRDEYE_API_KEY` plus `CLAWD_TOKEN_ADDRESS` are configured. |
| `Agent API Edge Control Plane` | Staging and production Cloudflare `/health` checks return success. |
| `Automaton Runtime Loop` | `automaton-main/dist/index.js` exists after `pnpm build`. |
| `Package Release Candidates` | Public tarballs exist under `artifacts/packages/`. |
| `Solana Staking Registry` | SBF artifact exists and the devnet program account is live; mainnet remains blocked until funding and toolchain warnings are resolved. |

### Autonomous Release Gate

The release gate monitors `$CLAWD` market cap every 30 minutes.

#### Manual Trigger

```bash
gh workflow run autonomous-release.yml
```

#### Local Dry Run

```bash
BIRDEYE_API_KEY=... CLAWD_TOKEN_ADDRESS=... node scripts/check-clawd-market-cap.mjs
```

The checker fails closed when keys are missing, Birdeye is unreachable, or market cap cannot be determined.

### Verification

```bash
bun run typecheck
bun run lint
bun run test
bun run build
bun run build:lib
```

Subsystem verification:

```bash
cd automaton-main && pnpm test && pnpm build
cd ../clawd-tui && npm run typecheck
cd ../cloudflare-agent-api && npm run typecheck
```

## Packages

DarkDefi is a multi-package repository. The source packages are the source of truth; tarballs are reproducible release candidates or reference artifacts.

| Package | Path | Type | Entry points | Ship status |
| --- | --- | --- | --- | --- |
| `@darkralph/tui@1.0.0` | `./` | Public npm CLI/TUI | `dark-ralph`, `ralph`, `ralph-tui` | Publish candidate: `artifacts/packages/darkralph-tui-1.0.0.tgz`. |
| `@conway/automaton@0.1.0` | `automaton-main/` | Public npm runtime and CLI | `automaton`, `conway-automaton` | Publish candidate: `artifacts/packages/conway-automaton-0.1.0.tgz`. |
| `@conway/automaton-cli@0.1.0` | `automaton-main/packages/cli/` | Workspace CLI package | `automaton-cli` | Source package in the automaton workspace; not currently packed as a standalone tarball. |
| `@openclawdsolana/clawd-tui@0.2.2` | `clawd-tui/` | Public npm CLI | `clawd`, `clawd-tui` | Publish candidate: `artifacts/packages/openclawdsolana-clawd-tui-0.2.2.tgz`. |
| `@darkdefi/agent-api@1.0.0` | `cloudflare-agent-api/` | Cloudflare Worker | Worker routes under `src/router.ts` | Internal deploy artifact: `artifacts/packages/darkdefi-agent-api-1.0.0.tgz`; keep `private: true` unless it becomes a library. |
| `steel-gemini-computer-use@1.0.0` | `cloudflare-agent-api/examples/steel-gemini-computer-use/` | Private example app | Example scripts only | Documentation/example surface, not a release package. |
| `mpl-corenft-staking@0.1.0` | `mpl-corenft-staking/` | Anchor/Solana program | Program id `7AFH2R2vAowRbYxLJnS5eRazZxQyHcMD9VTJKEFsjpdZ` | Devnet deployed; no mainnet deploy attempted. |
| `@solana/mpp@0.2.0` | `mpp/solana-mpp-0.2.0.tgz` | Reference npm artifact | Tarball only | Tracked upstream/reference payment package artifact. |
| `@solana/mpp@0.5.0` | `mpp/solana-mpp-0.5.0.tgz` | Reference npm artifact | Tarball only | Tracked upstream/reference payment package artifact. |

### Artifact Inventory

| Artifact | Package | Status | Use |
| --- | --- | --- | --- |
| `artifacts/packages/darkralph-tui-1.0.0.tgz` | `@darkralph/tui@1.0.0` | Public npm candidate | Root Dark Ralph / DarkDefi TUI package. |
| `artifacts/packages/openclawdsolana-clawd-tui-0.2.2.tgz` | `@openclawdsolana/clawd-tui@0.2.2` | Public npm candidate | Solana-aware Clawd terminal package. |
| `artifacts/packages/conway-automaton-0.1.0.tgz` | `@conway/automaton@0.1.0` | Public npm candidate | Automaton runtime library and CLI. |
| `artifacts/packages/darkdefi-agent-api-1.0.0.tgz` | `@darkdefi/agent-api@1.0.0` | Internal artifact | Cloudflare Worker source bundle; deploy with Wrangler, do not publish to npm while `private: true`. |
| `mpp/solana-mpp-0.2.0.tgz` | `@solana/mpp@0.2.0` | Reference artifact | Earlier Solana payment package snapshot. |
| `mpp/solana-mpp-0.5.0.tgz` | `@solana/mpp@0.5.0` | Reference artifact | Current Solana payment package snapshot used for interoperability review. |

`artifacts/`, generated `dist/` folders, dependency folders, Cloudflare `.wrangler/` state, and Solana deploy keypairs are ignored. Regenerate them locally and attach only reviewed tarballs to public releases.

## Deployment

DarkDefi contains deployable JavaScript packages, a Cloudflare Workers API, and an Anchor/Solana program reference. Public publishing and on-chain deployment require external credentials; local build artifacts can be produced without committing secrets.

### Package Artifacts

Build and pack the root TUI package:

```bash
bun run build
mkdir -p artifacts/packages
npm pack --pack-destination artifacts/packages
```

Build and pack nested packages:

```bash
cd automaton-main
pnpm install --frozen-lockfile
pnpm build
npm pack --pack-destination ../artifacts/packages

cd ../clawd-tui
npm ci
npm run build
npm pack --pack-destination ../artifacts/packages

cd ../cloudflare-agent-api
npm ci --ignore-scripts
npm pack --pack-destination ../artifacts/packages
```

Local package artifacts are written under `artifacts/packages/`, which is intentionally gitignored. Publishing to npm requires an authenticated npm account and should be done only after CI passes:

```bash
npm publish artifacts/packages/<package>.tgz --access public
```

If npm returns `E403` with a two-factor authentication requirement, publish with a current OTP or use a granular automation token that is allowed to publish:

```bash
NPM_CONFIG_OTP=123456 npm publish artifacts/packages/<package>.tgz --access public
```

Use these tarballs for final smoke tests, internal handoff, npm publishing, or GitHub release attachments. They are reproducible build outputs, not source of truth. Delete them any time and regenerate with the commands above.

### Cloudflare Worker

The Cloudflare agent API lives in `cloudflare-agent-api/`.

```bash
cd cloudflare-agent-api
npm ci --ignore-scripts
npm run typecheck
npm run deploy:staging
```

Required Cloudflare configuration is managed by `wrangler.toml`, D1 setup commands, KV setup commands, and Wrangler secrets documented in [cloudflare-agent-api/README.md](cloudflare-agent-api/README.md).

Current Cloudflare deployment:

```text
Staging:    https://agent-api-staging.<subdomain>.workers.dev
Production: https://agent-api.<subdomain>.workers.dev
```

Both environments should pass `/health` after Wrangler resources and secrets are configured. The checked-in Wrangler config is an open-source template; keep account-specific IDs in local configuration and Cloudflare, not in public commits.

### Solana Program

The staking registry program lives in `mpl-corenft-staking/`.

```bash
cd mpl-corenft-staking
cargo build-sbf --manifest-path Cargo.toml
mkdir -p target/deploy
cp target/sbpf-solana-solana/release/mpl_corenft_staking.so target/deploy/
```

Verified SBF output:

```text
mpl-corenft-staking/target/sbpf-solana-solana/release/mpl_corenft_staking.so
```

The configured program id is:

```text
7AFH2R2vAowRbYxLJnS5eRazZxQyHcMD9VTJKEFsjpdZ
```

To deploy on devnet, the deployer must have the matching program keypair for that program id and enough devnet SOL for rent and fees:

```bash
solana program deploy \
  target/deploy/mpl_corenft_staking.so \
  --program-id target/deploy/mpl_corenft_staking-keypair.json \
  --url devnet \
  --upgrade-authority ~/.config/solana/id.json
```

If a new program keypair is generated instead, update both `declare_id!` in [mpl-corenft-staking/src/lib.rs](mpl-corenft-staking/src/lib.rs) and the matching entries in [mpl-corenft-staking/Anchor.toml](mpl-corenft-staking/Anchor.toml) before deployment.

Current status: the Rust test suite passes, the program compiles locally, and the program is deployed on devnet at `7AFH2R2vAowRbYxLJnS5eRazZxQyHcMD9VTJKEFsjpdZ`. The current Solana 3.1 SBF toolchain emits Anchor/Solana dependency warnings, including undefined-syscall warnings, so treat the artifact as devnet-only until the toolchain/dependency pairing is cleaned up. No mainnet deployment was attempted.

## Codebase Map

| Path | Role | Public release notes |
| --- | --- | --- |
| `.github/` | Issue templates, PR template, CODEOWNERS, Dependabot, CI, CodeQL, and autonomous release workflow. | Keep workflow secrets in GitHub Actions only. |
| `assets/` | Public SVG banner and visual assets. | Safe to publish. |
| `src/` | Root Dark Ralph / DarkDefi TUI, CLI, market-data services, automation status board, wallet helper, and config schema. | Main public operator experience. |
| `scripts/` | Release-gate market-cap checker and tests. | Fails closed on missing secrets or bad market data. |
| `automaton-main/src/` | Agent loop, tool registry, x402/Conway client, heartbeat, wallet identity, replication, self-mod audit, state, survival, and setup modules. | Runtime package source for `@conway/automaton`. |
| `automaton-main/packages/cli/` | Workspace CLI wrapper and operational commands. | Workspace source; not separately packed yet. |
| `clawd-code-cli/` | Integration slot for the Clawd operator CLI source package. | README-only in this checkout. |
| `clawd-tui/src/` | Solana-aware Clawd CLI with Birdeye, Helius, OpenRouter/DeepSeek, OAuth, renderer, session, and guarded local file/shell tools. | Public package source for `@openclawdsolana/clawd-tui`. |
| `cloudflare-agent-api/src/` | Worker router plus agent, Crossmint, deployment, Phala, and runtime services. | Deploy with Wrangler; package remains private. |
| `cloudflare-agent-api/examples/` | Steel/Gemini computer-use example. | Example only; do not publish as a production package. |
| `config/` | Non-secret token and release-gate configuration templates. | No API keys or private wallet material. |
| `docs/` | Birdeye integration, interoperability contract, open-source release checklist, threat model, and public article draft. | Public documentation surface. |
| `mpl-corenft-staking/src/` | Anchor staking registry instructions, state, constants, and errors. | Devnet reference program; keep deploy keypairs ignored. |
| `mpp/` | Solana payment package reference artifacts and generated HTML asset source. | Review tarballs before release attachments. |
| `artifacts/packages/` | Local npm pack outputs. | Ignored; attach reviewed outputs only when cutting a release. |
| `dist/`, `node_modules/`, `.wrangler/`, `target/` | Generated build, dependency, provider, and Solana artifacts. | Ignored and should stay out of public source commits. |

## Architecture

### Core Systems

- **`src/`** - Dark Ralph TUI core
- **`automaton-main/`** - Autonomous loop primitives
- **`clawd-code-cli/`** - Integration slot for the Clawd operator CLI source package
- **`clawd-tui/`** - Solana-aware agent terminal with OpenRouter, Birdeye, Helius, and guarded local tools
- **`cloudflare-agent-api/`** - Cloudflare Workers control plane for agent auth, wallets, rate limits, and audit logs
- **`config/`** - Non-secret release-gate and token configuration templates
- **`mpl-corenft-staking/`** - Anchor staking-registry program reference
- **`mpp/`** - Solana payment package artifacts
- **`docs/`** - Integration notes and public article drafts

Each deployable or public-facing subsystem has its own README with package, deploy, and safety boundaries.

### Release Gate Logic

```mermaid
graph TD
    A[Scheduled Check] --> B[Fetch $CLAWD Market Cap]
    B --> C{Market Cap >= Target?}
    C -->|No| D[Remain Dark]
    C -->|Yes| E[Create Release]
    E --> F[Stable tag: clawd-unlocked]
```

### Automation Loop Logic

```mermaid
graph TD
    A[DarkDefi TUI / CLI] --> B[Automation Snapshot]
    B --> C[GitHub Release Gate]
    B --> D[Cloudflare Health]
    B --> E[Automaton Runtime Build]
    B --> F[Package Artifacts]
    B --> G[Solana Program Artifact]
    C --> H{Ready to unlock?}
    D --> I{Edge control plane live?}
    E --> J{Runtime loop ready?}
    F --> K{Publish candidates ready?}
    G --> L{Devnet deployable?}
```

## Interoperability

DarkDefi exposes its public automation state through GitHub release metadata rather than hidden local state. Downstream systems should watch the `clawd-unlocked` release, validate it against their own policy, and re-query their own data provider before any value-transfer action.

See [docs/INTEROPERABILITY.md](docs/INTEROPERABILITY.md) for the integration contract.

## Security

DarkDefi implements multiple security measures:

- **No Local Secrets**: All sensitive data managed via GitHub Secrets
- **Automated Scanning**: CodeQL security analysis on every push
- **Dependency Updates**: Weekly Dependabot updates
- **Fail-Safe Design**: Release gate fails closed on errors
- **Deterministic Releases**: Stable unlock tag prevents repeated scheduled releases
- **Audit Logging**: Comprehensive logging for all operations

See [SECURITY.md](SECURITY.md) and [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md) for details.

## Open Source Safety

This repository is prepared to be public: local secrets, deploy state, generated artifacts, dependency folders, build outputs, and Solana keypairs are ignored. Cloudflare configuration is checked in as a template with placeholder resource IDs.

Before publishing a release, run the checklist in [docs/OPEN_SOURCE_RELEASE.md](docs/OPEN_SOURCE_RELEASE.md).

## Contributing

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

## Operating Rule

DarkDefi does not promise profit, signal, or safety.

It is an agentic release machine with one public condition:

```
$CLAWD market cap >= $100,000
source: Birdeye
action: release
```

Until then, it remains dark.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Disclaimer

This software is for educational and research purposes. Not financial advice. Use at your own risk.
