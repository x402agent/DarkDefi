#!/usr/bin/env node

import fs from 'node:fs';

const BIRDEYE_API_KEY = process.env.BIRDEYE_API_KEY;
const CLAWD_TOKEN_ADDRESS = process.env.CLAWD_TOKEN_ADDRESS;
const TARGET = Number(process.env.CLAWD_MARKET_CAP_TARGET || 100000);
const GITHUB_OUTPUT = process.env.GITHUB_OUTPUT;
const MAX_RETRIES = 3;
const RETRY_DELAY = 5000; // 5 seconds

function writeOutput(values) {
  if (!GITHUB_OUTPUT) return;
  fs.appendFileSync(
    GITHUB_OUTPUT,
    Object.entries(values)
      .map(([key, value]) => `${key}=${String(value).replaceAll('\n', ' ')}`)
      .join('\n') + '\n',
  );
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, options, retries = MAX_RETRIES) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options);
      if (response.ok) {
        return response;
      }
      console.warn(`Attempt ${i + 1} failed: ${response.status} ${response.statusText}`);
    } catch (error) {
      console.warn(`Attempt ${i + 1} failed: ${error.message}`);
    }
    if (i < retries - 1) {
      console.log(`Retrying in ${RETRY_DELAY}ms...`);
      await sleep(RETRY_DELAY);
    }
  }
  throw new Error(`Failed after ${retries} attempts`);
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

console.log(`Fetching market cap for token: ${CLAWD_TOKEN_ADDRESS}`);

let response;
try {
  response = await fetchWithRetry(url, {
    headers: {
      'X-API-KEY': BIRDEYE_API_KEY,
      'x-chain': 'solana',
      accept: 'application/json',
    },
  });
} catch (error) {
  console.error(`Birdeye request failed after retries: ${error.message}`);
  process.exit(1);
}

let payload;
try {
  payload = await response.json();
} catch (error) {
  console.error('Failed to parse Birdeye response as JSON.');
  process.exit(1);
}

const data = payload?.data || {};
const marketCapCandidates = [
  data.marketCap,
  data.mc,
  data.realMc,
  data.fdv,
].filter((value) => Number.isFinite(Number(value)));

if (marketCapCandidates.length === 0) {
  console.error('Birdeye response did not include a usable market cap field.');
  console.error('Available fields:', Object.keys(data));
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
