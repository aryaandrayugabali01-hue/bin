import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const [readme, packageJson, engine, ui, amendment15, amendment19, payoutDecision, multiplierContract, globalDefault, migration0031, workflow, manifest] = await Promise.all([
  read('../README.md'),
  read('../package.json'),
  read('../src/koin-engine.js'),
  read('../src/ui.js'),
  read('../docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md'),
  read('../docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md'),
  read('../docs/KOIN_PAYOUT_RANGE_DECISION_2026-12-15.md'),
  read('../docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md'),
  read('../docs/KOIN_GLOBAL_WINRATE_DEFAULT_2026-12-15.md'),
  read('../migrations/0031_seed_global_winrate_50.sql'),
  read('../docs/EXECUTION_WORKFLOW.md'),
  read('../docs/BASELINE_MANIFEST.md')
]);

test('BOS payout clarification uses 85–95 profit and 1.85x–1.95x total, never the obsolete 89–95 range', () => {
  assert.match(engine, /const MIN_WIN_PROFIT_PERCENT = 85;/);
  assert.match(engine, /const MAX_WIN_PROFIT_PERCENT = 95;/);
  assert.match(engine, /const MIN_TOTAL_MULTIPLIER_BP = 18500;/);
  assert.match(engine, /const MAX_TOTAL_MULTIPLIER_BP = 19500;/);
  assert.match(amendment19, /0\.85–0\.95 inclusive/);
  assert.match(amendment19, /total multiplier, including the original stake.*1[.]85x–1[.]95x inclusive/);
  assert.match(amendment19, /0\.89–0\.95.*obsolete/i);
  assert.match(payoutDecision, /0,85 sampai 0,95 inklusif/);
  assert.match(multiplierContract, /Profit component: 85% to 95%/);
  assert.doesNotMatch(readme, /0[.,]89\s*[–-]\s*0[.,]95/);
});

test('Admin Winrate remains independent from the system-generated payout multiplier', () => {
  assert.match(engine, /secureRandomInt\(10000\) < policy\.effectiveWinrateBp/);
  assert.match(engine, /randomWinProfitPercent\(\)/);
  assert.match(amendment19, /Winrate is a separate rule/);
  assert.match(amendment19, /The 0\.85–0\.95 profit component is not Winrate/);
  assert.match(amendment15, /Global Winrate: 0\.00%–100\.00%/);
});

test('Current product metadata and README describe a non-cash Koin game with a 50,000 cap', () => {
  const pkg = JSON.parse(packageJson);
  assert.equal(pkg.description, 'BINER closed-loop non-cash Koin game platform');
  assert.match(readme, /maximum of 50,000\.00 Koin/);
  assert.doesNotMatch(readme, /maximum of 100,000 Koin/);
  assert.match(readme, /Market Reference symbols and prices are visual references only/);
  assert.doesNotMatch(readme, /1 Koin = Rp100|asset_price_idr/);
  assert.match(engine, /const MAX_ROUND_STAKE_CENTS = 50000 \* 100;/);
});

test('Active Member Koin screens contain no Rupiah, IDR or DATA CONTOH fixtures', () => {
  const start = ui.indexOf('function memberKoinHomeView(){');
  const end = ui.indexOf('function render(){', start);
  assert.ok(start >= 0 && end > start, 'active Member Koin screen block must exist');
  const activeMemberViews = ui.slice(start, end);
  assert.doesNotMatch(activeMemberViews, /DATA CONTOH|IDR|Rp\s*\d/i);
  assert.match(activeMemberViews, /Top Up Segera Hadir/);
  assert.match(activeMemberViews, /disabled aria-disabled="true"/);
  assert.doesNotMatch(ui, /koin-topup-detail|memberKoinTopUpDetailView|data-koin-log-detail/);
  assert.match(activeMemberViews, /Pengali total otomatis 1,85x–1,95x saat MENANG/);
});

test('Only PROBABILITY is active and legacy batch schema is not an execution mode', () => {
  assert.match(amendment15, /The only supported outcome distribution is \*\*PROBABILITY\*\*/);
  assert.match(multiplierContract, /\*\*PROBABILITY only\*\*/);
  assert.doesNotMatch(engine, /BATCH_QUOTA|computeBatchQuota|allocateBatchOutcome/);
  assert.match(engine, /distributionMode: 'PROBABILITY'/);
});

test('Global Winrate default documentation points to the actual seed migration', () => {
  assert.match(globalDefault, /Migration 0031/);
  assert.doesNotMatch(globalDefault, /Migration 0029 membuat policy/);
  assert.match(migration0031, /target_winrate_bp/);
  assert.match(migration0031, /5000/);
});

test('Every execution reopens and hashes the authoritative reference ZIP', () => {
  assert.match(workflow, /Every execution must reopen the exact authoritative Library ZIP/i);
  assert.match(workflow, /recompute SHA-256/i);
  assert.match(manifest, /At every execution, reopen.*recompute its SHA-256/i);
});
