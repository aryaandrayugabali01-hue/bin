import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const [readme, authority, checkpoint, manifest, workflow, agents, amendment15, amendment19, ui] = await Promise.all([
  read('../README.md'),
  read('../docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md'),
  read('../docs/BINER_EXECUTION_STATE.md'),
  read('../docs/BASELINE_MANIFEST.md'),
  read('../docs/EXECUTION_WORKFLOW.md'),
  read('../AGENTS.md'),
  read('../docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md'),
  read('../docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md'),
  read('../src/ui.js')
]);

const fnv64Utf16 = value => {
  let hash = 0xcbf29ce484222325n;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= BigInt(value.charCodeAt(index));
    hash = BigInt.asUintN(64, hash * 0x100000001b3n);
  }
  return hash.toString(16).padStart(16, '0');
};

test('Exactly three product rules are active', () => {
  assert.equal((authority.match(/^## /gm) || []).length, 3);
  assert.match(authority, /Top Up through QRIS Dipay is active and required/);
  assert.match(authority, /catalogue contains exactly these 12 symbols/);
  const symbols = ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'];
  for (const symbol of symbols) assert.ok(authority.includes(symbol), 'missing active symbol '+symbol);
  assert.match(authority, /1 Koin = Rp100/);
  assert.match(authority, /0\.01 Koin = Rp1/);
  assert.match(authority, /No other product rule is active/);
});

test('README and checkpoint expose only the three active product rules', () => {
  const readmeRules = readme.slice(readme.indexOf('## Active product rules'), readme.indexOf('## Current runtime boundaries'));
  assert.match(readmeRules, /QRIS Dipay/);
  assert.match(readmeRules, /exactly 12 symbols/);
  assert.match(readmeRules, /1 Koin = Rp100/);
  assert.doesNotMatch(readmeRules, /PROBABILITY|BATCH_QUOTA|Winrate|stake|duration|0\.85|1\.85x|closed-loop|non-cash|four symbols|timeframe/i);

  const active = checkpoint.slice(checkpoint.indexOf('### Active product rules'), checkpoint.indexOf('### Current repository and candidate state'));
  assert.match(active, /QRIS Dipay/);
  assert.match(active, /exactly 12 symbols/);
  assert.match(active, /1 Koin = Rp100/);
  assert.doesNotMatch(active, /PROBABILITY|BATCH_QUOTA|Winrate|stake|duration|0\.85|1\.85x|closed-loop|non-cash|four symbols|timeframe/i);

  for (const document of [manifest, workflow, agents]) {
    assert.match(document, /exactly three (active )?product rules/i);
  }
});

test('Older dated amendments are historical, not active product authorities', () => {
  for (const document of [amendment15, amendment19]) {
    assert.match(document, /HISTORICAL ONLY — NOT AN ACTIVE PRODUCT AUTHORITY/);
    assert.match(document, /exactly three active product rules/);
    assert.match(document, /HISTORICAL — NOT ACTIVE PRODUCT AUTHORITY/);
  }
});

test('Public landing and authentication source blocks remain unchanged', () => {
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
