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

test('The active BOS authority contains only the three approved product rules', () => {
  assert.match(authority, /## 2\. AC-1 — QRIS Top Up is active/);
  assert.match(authority, /## 3\. AC-2 — Exactly 12 Market Reference symbols/);
  assert.match(authority, /## 4\. AC-3 — Koin conversion is 1 Koin = Rp100/);
  assert.match(authority, /exactly three rules are active/i);
  assert.doesNotMatch(authority, /## 5\. Other active rules retained|AC-5|five chart timeframes/i);
  assert.match(authority, /XAGUSD[\s\S]*LTCUSD/);
  assert.match(authority, /1 Koin = Rp100/);
});

test('README active product rule section has exactly three entries', () => {
  const start = readme.indexOf('## Active product rules');
  const end = readme.indexOf('## Current runtime boundaries', start);
  assert.ok(start >= 0 && end > start);
  const section = readme.slice(start, end);
  const entries = section.split('\n').filter(line => /^- \*\*AC-/.test(line));
  assert.equal(entries.length, 3);
  assert.match(section, /QRIS Dipay is active/);
  assert.match(section, /exactly 12 symbols/);
  assert.match(section, /1 Koin = Rp100/);
  assert.match(section, /All other product rules in Revisi 8 and earlier amendments are historical only/);
  assert.equal(JSON.parse(packageJson).description, 'BINER Member v1.1 platform');
});

test('Execution checkpoint lists only the three active rules and separates source state', () => {
  const start = state.indexOf('### Active product decisions');
  const end = state.indexOf('### Current repository and candidate state', start);
  assert.ok(start >= 0 && end > start);
  const section = state.slice(start, end);
  const entries = section.split('\n').filter(line => /^- \*\*AC-/.test(line));
  assert.equal(entries.length, 3);
  assert.match(section, /topUp: 'DISABLED'/);
  assert.match(section, /runtime activation is \*\*NOT VERIFIED\*\*/);
  assert.match(state, /Historical product decisions — not active/);
});

test('Older amendments and policy documents are explicitly archival', () => {
  for (const doc of [amendment15, amendment19, payoutDecision, multiplierContract, multiplierRules, globalDefault, legacyRetirement]) {
    assert.match(doc, /ARCHIVE ONLY|ARSIP SAJA|HISTORICAL RECORD ONLY/i);
    assert.match(doc, /only active product rules|aturan (produk yang )?aktif hanya/i);
  }
});

test('The Revisi 8 ZIP and workflow are historical references, not authority for extra rules', () => {
  assert.match(manifest, /All other product clauses in Revisi 8 and older amendments are historical only/i);
  assert.match(manifest, /does not make any package rule active today/i);
  assert.match(workflow, /exactly three rules: QRIS Top Up active, exactly 12 symbols, and 1 Koin = Rp100/i);
  assert.match(workflow, /All other product clauses in the ZIP and older amendments are historical only/i);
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
