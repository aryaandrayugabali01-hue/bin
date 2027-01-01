import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');

const fnv64Utf16 = value => {
  let hash = 0xcbf29ce484222325n;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= BigInt(value.charCodeAt(index));
    hash = BigInt.asUintN(64, hash * 0x100000001b3n);
  }
  return hash.toString(16).padStart(16, '0');
};

const [
  readme, packageJson, ui, authority, state, amendment15, amendment19,
  payoutDecision, multiplierContract, multiplierRules, globalDefault,
  workflow, manifest, legacyRetirement
] = await Promise.all([
  read('../README.md'),
  read('../package.json'),
  read('../src/ui.js'),
  read('../docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md'),
  read('../docs/BINER_EXECUTION_STATE.md'),
  read('../docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md'),
  read('../docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md'),
  read('../docs/KOIN_PAYOUT_RANGE_DECISION_2026-12-15.md'),
  read('../docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md'),
  read('../docs/KOIN_WINRATE_MULTIPLIER_RULES.md'),
  read('../docs/KOIN_GLOBAL_WINRATE_DEFAULT_2026-12-15.md'),
  read('../docs/EXECUTION_WORKFLOW.md'),
  read('../docs/BASELINE_MANIFEST.md'),
  read('../docs/LEGACY_FEATURE_RETIREMENT.md')
]);

test('The scoped BOS authority retains QRIS Top Up, 12 symbols, and Rp100/Koin', () => {
  assert.match(authority, /## 2\. AC-1 — QRIS Top Up is active/);
  assert.match(authority, /## 3\. AC-2 — Exactly 12 Market Reference symbols/);
  assert.match(authority, /## 4\. AC-3 — Koin conversion is 1 Koin = Rp100/);
  assert.match(authority, /XAGUSD[\s\S]*LTCUSD/);
  assert.match(authority, /1 Koin = Rp100/);
});

test('Existing Winrate rule is explicitly preserved unchanged', () => {
  assert.match(authority, /existing Winrate rule is an explicit exception and is not removed or amended/i);
  assert.match(authority, /Global default of 50\.00%/);
  assert.match(authority, /Global and Per User controls/);
  assert.match(authority, /0\.00%–100\.00% range/);
  assert.match(authority, /0\.01% step/);
  assert.match(authority, /PROBABILITY outcome mechanism/);

  assert.match(globalDefault, /Winrate Global awal ditetapkan \*\*50\.00%\*\*/);
  assert.match(globalDefault, /slider 0\.00%–100\.00%/);
  assert.match(globalDefault, /kenaikan 0\.01%/);
  assert.match(globalDefault, /Member yang aktif dan terverifikasi/);
  assert.match(multiplierRules, /\`GLOBAL\`: nilai awal \*\*50\.00%\*\*/);
  assert.match(multiplierRules, /\`PER_USER\`: override untuk satu anggota aktif dan terverifikasi/);
  assert.match(multiplierRules, /slider 0\.00%–100\.00%, langkah 0\.01%/);
  assert.match(multiplierContract, /Winrate Global/);
  assert.match(multiplierContract, /Winrate Per User/);
  assert.match(amendment15, /Global Winrate: 0\.00%–100\.00%, step 0\.01%; initial default 50\.00%/);
  assert.match(amendment15, /Per User Winrate: 0\.00%–100\.00%, step 0\.01%/);
  assert.match(amendment19, /Global Winrate default is 50\.00%/);
  assert.doesNotMatch(globalDefault, /ARCHIVE ONLY|ARSIP SAJA/);
  assert.doesNotMatch(multiplierRules, /ARCHIVE ONLY|ARSIP SAJA/);
  assert.doesNotMatch(multiplierContract, /ARCHIVE ONLY|ARSIP SAJA/);
});

test('README and checkpoint list the three scoped rules without classifying Winrate as removed', () => {
  const start = readme.indexOf('## Active product rules');
  const end = readme.indexOf('## Current runtime boundaries', start);
  assert.ok(start >= 0 && end > start);
  const section = readme.slice(start, end);
  const entries = section.split('\n').filter(line => /^- \*\*AC-/.test(line));
  assert.equal(entries.length, 3);
  assert.match(section, /QRIS Dipay is active/);
  assert.match(section, /exactly 12 symbols/);
  assert.match(section, /1 Koin = Rp100/);
  assert.match(section, /Winrate rules are an explicit exception and remain unchanged/i);
  assert.equal(JSON.parse(packageJson).description, 'BINER closed-loop non-cash Koin game platform');

  const activeStart = state.indexOf('### Active product decisions');
  const activeEnd = state.indexOf('### Current repository and candidate state', activeStart);
  const active = state.slice(activeStart, activeEnd);
  assert.match(active, /Existing Winrate rules remain unchanged/);
  assert.doesNotMatch(active, /Winrate.*historical only/);
  assert.match(active, /topUp: 'DISABLED'/);
  assert.match(active, /runtime activation is \*\*NOT VERIFIED\*\*/);
  assert.match(state, /Winrate is preserved unchanged/);
});

test('Other non-Winrate product clauses are identified as historical without changing Winrate', () => {
  assert.match(payoutDecision, /ARSIP SAJA/);
  assert.match(payoutDecision, /Ketentuan Winrate.*tidak diubah/);
  assert.match(amendment15, /Winrate rule, which is explicitly preserved unchanged/);
  assert.match(amendment19, /Winrate rule, which is explicitly preserved unchanged/);
  assert.match(legacyRetirement, /Winrate policy is expressly excluded from removal and remains unchanged/);
});

test('Revisi 8 package remains a historical reference, with the Winrate exception preserved', () => {
  assert.match(manifest, /three rules: QRIS Top Up, the 12-symbol catalogue, and 1 Koin = Rp100/);
  assert.match(manifest, /existing Winrate rule is explicitly exempt and remains unchanged/);
  assert.match(workflow, /QRIS Top Up active, exactly 12 symbols, and 1 Koin = Rp100/);
  assert.match(workflow, /existing Winrate rule is expressly exempt and remains unchanged/);
});

test('The existing Member UI public and authentication sections remain unchanged', () => {
  const renderStart = ui.indexOf('function render(){');
  const publicAuthStart = ui.indexOf('if(!state.user){', renderStart);
  const publicAuthEnd = ui.indexOf("document.body.classList.remove('landing-screen')", publicAuthStart);
  assert.ok(renderStart >= 0 && publicAuthStart > renderStart && publicAuthEnd > publicAuthStart);
  assert.equal(fnv64Utf16(ui.slice(publicAuthStart, publicAuthEnd)), 'b8027b49554935d4');

  const sourceFunction = name => {
    const start = ui.indexOf('function ' + name + '(');
    assert.ok(start >= 0, name + ' must remain present');
    const end = ui.indexOf('\nfunction ', start + 1);
    return ui.slice(start, end < 0 ? ui.length : end);
  };
  assert.equal(fnv64Utf16(sourceFunction('isPublicLandingRoute')), '0c8c6512db18c87e');
  assert.equal(fnv64Utf16(sourceFunction('publicLandingView')), 'c86f8382e1191fbb');
  assert.equal(fnv64Utf16(sourceFunction('authView')), '891c9f702ec73680');
});
