#!/usr/bin/env node

import fs from 'node:fs';

const BIRDEYE_API_KEY = process.env.BIRDEYE_API_KEY;
const CLAWD_TOKEN_ADDRESS = process.env.CLAWD_TOKEN_ADDRESS;
const TARGET = Number(process.env.CLAWD_MARKET_CAP_TARGET || 100000);
const GITHUB_OUTPUT = process.env.GITHUB_OUTPUT;

function writeOutput(values) {
  if (!GITHUB_OUTPUT) return;
  fs.appendFileSync(
    GITHUB_OUTPUT,
    Object.entries(values)
      .map(([key, value]) => `${key}=${String(value).replaceAll('\n', ' ')}`)
      .join('\n') + '\n',
  );
}

if (!BIRDEYE_API_KEY) {
  console.error('BIRDEYE_API_KEY is required.');
  process.exit(1);
}

if (!CLAWD_TOKEN_ADDRESS) {
  console.error('CLAWD_TOKEN_ADDRESS is required.');
  process.exit(1);
}

if (!Number.isFinite(TARGET) || TARGET <= 0) {
  console.error('CLAWD_MARKET_CAP_TARGET must be a positive number.');
  process.exit(1);
}

const url = new URL('https://public-api.birdeye.so/defi/token_overview');
url.searchParams.set('address', CLAWD_TOKEN_ADDRESS);

const response = await fetch(url, {
  headers: {
    'X-API-KEY': BIRDEYE_API_KEY,
    'x-chain': 'solana',
    accept: 'application/json',
  },
});

if (!response.ok) {
  console.error(`Birdeye request failed: ${response.status} ${response.statusText}`);
  process.exit(1);
}

const payload = await response.json();
const data = payload?.data || {};
const marketCapCandidates = [
  data.marketCap,
  data.mc,
  data.realMc,
  data.fdv,
  data.liquidity && data.price ? undefined : undefined,
].filter((value) => Number.isFinite(Number(value)));

if (marketCapCandidates.length === 0) {
  console.error('Birdeye response did not include a usable market cap field.');
  process.exit(1);
}

const marketCap = Number(marketCapCandidates[0]);
const thresholdMet = marketCap >= TARGET;

writeOutput({
  threshold_met: thresholdMet ? 'true' : 'false',
  market_cap: marketCap,
  target: TARGET,
  token_address: CLAWD_TOKEN_ADDRESS,
});

console.log(`$CLAWD market cap: $${marketCap.toLocaleString('en-US', { maximumFractionDigits: 2 })}`);
console.log(`release target: $${TARGET.toLocaleString('en-US', { maximumFractionDigits: 2 })}`);
console.log(`threshold met: ${thresholdMet ? 'yes' : 'no'}`);

process.exit(0);
