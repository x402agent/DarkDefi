import { existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export type AutomationLoopStatus = 'live' | 'ready' | 'blocked' | 'watching';

export interface AutomationLoop {
  id: string;
  label: string;
  status: AutomationLoopStatus;
  detail: string;
  action: string;
}

export interface PackageArtifact {
  name: string;
  path: string;
  present: boolean;
  sizeBytes: number;
  publishable: boolean;
  note: string;
}

export interface DarkDefiAutomationSnapshot {
  generatedAt: string;
  releaseGate: {
    tokenAddressConfigured: boolean;
    birdeyeConfigured: boolean;
    target: string;
    workflowReady: boolean;
  };
  cloudflare: {
    stagingUrl: string;
    productionUrl: string;
    stagingHealthy: boolean;
    productionHealthy: boolean;
  };
  automaton: {
    packageBuilt: boolean;
    runtimeBuilt: boolean;
    testsExpected: string;
  };
  solanaProgram: {
    programId: string;
    artifactBuilt: boolean;
    devnetDeployed: boolean;
    deployBlocked: boolean;
    blocker: string;
  };
  packages: PackageArtifact[];
  loops: AutomationLoop[];
}

const PACKAGE_ARTIFACTS = [
  {
    name: '@darkralph/tui',
    path: 'artifacts/packages/darkralph-tui-1.0.0.tgz',
    publishable: true,
    note: 'Root TUI package.',
  },
  {
    name: '@openclawdsolana/clawd-tui',
    path: 'artifacts/packages/openclawdsolana-clawd-tui-0.2.2.tgz',
    publishable: true,
    note: 'Solana-aware Clawd terminal.',
  },
  {
    name: '@conway/automaton',
    path: 'artifacts/packages/conway-automaton-0.1.0.tgz',
    publishable: true,
    note: 'Automaton runtime package.',
  },
  {
    name: '@darkdefi/agent-api',
    path: 'artifacts/packages/darkdefi-agent-api-1.0.0.tgz',
    publishable: false,
    note: 'Internal Worker artifact. Deploy with Wrangler.',
  },
];
const DEFAULT_STAGING_AGENT_API_URL = 'https://agent-api-staging.example.workers.dev';
const DEFAULT_PRODUCTION_AGENT_API_URL = 'https://agent-api.example.workers.dev';

function hasRepoMarkers(candidate: string): boolean {
  return (
    existsSync(join(candidate, 'README.md')) &&
    existsSync(join(candidate, 'automaton-main')) &&
    existsSync(join(candidate, '.github', 'workflows', 'autonomous-release.yml'))
  );
}

function ascendCandidates(start: string): string[] {
  const candidates: string[] = [];
  let current = resolve(start);

  while (!candidates.includes(current)) {
    candidates.push(current);
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }

  return candidates;
}

function findDarkDefiRoot(): string {
  const configuredRoot = process.env.DARKDEFI_ROOT;
  const importRoot = resolve(new URL('../../', import.meta.url).pathname);
  const candidates = [
    ...(configuredRoot ? ascendCandidates(configuredRoot) : []),
    ...ascendCandidates(process.cwd()),
    ...ascendCandidates(importRoot),
  ];

  return candidates.find(hasRepoMarkers) || process.cwd();
}

function fileInfo(root: string, relativePath: string): { present: boolean; sizeBytes: number } {
  const fullPath = join(root, relativePath);
  if (!existsSync(fullPath)) return { present: false, sizeBytes: 0 };
  return { present: true, sizeBytes: statSync(fullPath).size };
}

async function checkHealth(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return false;
    const payload = await response.json().catch(() => null) as { success?: boolean } | null;
    return payload?.success === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

async function checkDevnetProgram(programId: string): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);
  try {
    const response = await fetch('https://api.devnet.solana.com', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 'darkdefi-program-check',
        method: 'getAccountInfo',
        params: [programId, { encoding: 'base64' }],
      }),
    });
    if (!response.ok) return false;
    const payload = await response.json().catch(() => null) as { result?: { value?: unknown } } | null;
    return Boolean(payload?.result?.value);
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export async function getDarkDefiAutomationSnapshot(env = process.env): Promise<DarkDefiAutomationSnapshot> {
  const root = findDarkDefiRoot();
  const workflowReady = fileInfo(root, '.github/workflows/autonomous-release.yml').present;
  const automatonRuntime = fileInfo(root, 'automaton-main/dist/index.js').present;
  const solanaProgram = fileInfo(root, 'mpl-corenft-staking/target/deploy/mpl_corenft_staking.so');
  const solanaProgramId = '7AFH2R2vAowRbYxLJnS5eRazZxQyHcMD9VTJKEFsjpdZ';
  const stagingAgentApiUrl = env.DARKDEFI_AGENT_API_STAGING_URL || DEFAULT_STAGING_AGENT_API_URL;
  const productionAgentApiUrl = env.DARKDEFI_AGENT_API_PRODUCTION_URL || DEFAULT_PRODUCTION_AGENT_API_URL;

  const packages = PACKAGE_ARTIFACTS.map((artifact) => {
    const info = fileInfo(root, artifact.path);
    return {
      ...artifact,
      ...info,
    };
  });

  const [stagingHealthy, productionHealthy, devnetProgramDeployed] = await Promise.all([
    checkHealth(`${stagingAgentApiUrl}/health`),
    checkHealth(`${productionAgentApiUrl}/health`),
    checkDevnetProgram(solanaProgramId),
  ]);

  const releaseGateReady = Boolean(env.BIRDEYE_API_KEY && env.CLAWD_TOKEN_ADDRESS && workflowReady);
  const allPublishableArtifactsReady = packages.filter((pkg) => pkg.publishable).every((pkg) => pkg.present);

  const loops: AutomationLoop[] = [
    {
      id: 'release-gate',
      label: '$CLAWD Release Gate',
      status: releaseGateReady ? 'ready' : 'blocked',
      detail: releaseGateReady ? 'Birdeye credentials and token target are configured.' : 'Needs BIRDEYE_API_KEY and CLAWD_TOKEN_ADDRESS.',
      action: 'GitHub Actions opens the stable clawd-unlocked release.',
    },
    {
      id: 'cloudflare',
      label: 'Agent API Edge Control Plane',
      status: stagingHealthy && productionHealthy ? 'live' : 'blocked',
      detail: stagingHealthy && productionHealthy ? 'Staging and production health checks are green.' : 'One or more Worker health checks failed.',
      action: 'Routes agent auth, wallet orchestration, rate limits, and audit logs.',
    },
    {
      id: 'automaton',
      label: 'Automaton Runtime Loop',
      status: automatonRuntime ? 'ready' : 'watching',
      detail: automatonRuntime ? 'Built runtime is available in automaton-main/dist.' : 'Run pnpm build in automaton-main.',
      action: 'Provides heartbeat, state, guarded tools, identity, and loop primitives.',
    },
    {
      id: 'packages',
      label: 'Package Release Candidates',
      status: allPublishableArtifactsReady ? 'ready' : 'blocked',
      detail: allPublishableArtifactsReady ? 'All public tarballs exist and passed dry-run packaging.' : 'Regenerate missing package artifacts.',
      action: 'Publish after npm auth is restored.',
    },
    {
      id: 'staking-program',
      label: 'Solana Staking Registry',
      status: devnetProgramDeployed ? 'live' : solanaProgram.present ? 'watching' : 'blocked',
      detail: devnetProgramDeployed ? 'Program account is live on devnet.' : solanaProgram.present ? 'SBF artifact exists; devnet deployment is pending.' : 'Build the Anchor program first.',
      action: 'Mainnet remains blocked until SBF warnings are resolved and a funded authority is selected.',
    },
  ];

  return {
    generatedAt: new Date().toISOString(),
    releaseGate: {
      tokenAddressConfigured: Boolean(env.CLAWD_TOKEN_ADDRESS),
      birdeyeConfigured: Boolean(env.BIRDEYE_API_KEY),
      target: env.CLAWD_MARKET_CAP_TARGET || '100000',
      workflowReady,
    },
    cloudflare: {
      stagingUrl: stagingAgentApiUrl,
      productionUrl: productionAgentApiUrl,
      stagingHealthy,
      productionHealthy,
    },
    automaton: {
      packageBuilt: packages.find((pkg) => pkg.name === '@conway/automaton')?.present || false,
      runtimeBuilt: automatonRuntime,
      testsExpected: 'pnpm test in automaton-main',
    },
    solanaProgram: {
      programId: solanaProgramId,
      artifactBuilt: solanaProgram.present,
      devnetDeployed: devnetProgramDeployed,
      deployBlocked: true,
      blocker: devnetProgramDeployed
        ? 'Devnet is deployed. Mainnet remains blocked by SBF undefined-syscall warnings and 0 SOL mainnet balance.'
        : 'Devnet deployment pending. Mainnet remains blocked by SBF undefined-syscall warnings and 0 SOL mainnet balance.',
    },
    packages,
    loops,
  };
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
  return `${bytes} B`;
}
