import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import {
  IMMUTABLE_INSTRUMENTS,
  SUPPORTED_KOIN_SYMBOLS,
  isSupportedKoinSymbol
} from '../src/config/catalog.js';
import { validateRoundInput } from '../src/koin-engine.js';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const index = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const topup = await readFile(new URL('../src/koin-topup.js', import.meta.url), 'utf8');
const qrisDecision = await readFile(new URL('../docs/BOS_DECISION_2026-12-24_QRIS_TOPUP_REQUIRED.md', import.meta.url), 'utf8');

const expectedSymbols = [
  'XAGUSD', 'XAUUSD', 'AUDUSD', 'EURUSD', 'GBPUSD', 'NZDUSD',
  'BCHUSD', 'BTCEUR', 'BTCUSD', 'DOGEUSD', 'ETHUSD', 'LTCUSD'
];

test('Market Master contains exactly twelve immutable symbols in the approved order', () => {
  assert.deepEqual(SUPPORTED_KOIN_SYMBOLS, expectedSymbols);
  assert.equal(IMMUTABLE_INSTRUMENTS.length, 12);
  assert.ok(Object.isFrozen(IMMUTABLE_INSTRUMENTS));
  assert.ok(IMMUTABLE_INSTRUMENTS.every(Object.isFrozen));
  assert.deepEqual(
    IMMUTABLE_INSTRUMENTS.reduce((counts, item) => {
      counts[item.category] = (counts[item.category] || 0) + 1;
      return counts;
    }, {}),
    { METALS: 2, FOREX: 4, CRYPTO: 6 }
  );
});

test('Every supported canonical symbol validates and historical aliases are rejected', () => {
  for (const symbol of expectedSymbols) {
    assert.equal(validateRoundInput({ symbol, direction: 'UP', stake: '100', duration: 15 }).symbol, symbol);
    assert.equal(isSupportedKoinSymbol(symbol.toLowerCase()), true);
  }
  for (const alias of ['BTC/USDT', 'ETH/USDT', 'XAU/USD', 'EUR/USD', 'XAUUSD.vxc', 'BTCUSD.vxc']) {
    assert.equal(isSupportedKoinSymbol(alias), false);
    assert.throws(
      () => validateRoundInput({ symbol: alias, direction: 'UP', stake: '100', duration: 15 }),
      error => error.code === 'INVALID_SYMBOL'
    );
  }
});

test('API readiness advertises only operational round durations and explicitly disables five-minute Hybrid', () => {
  assert.match(index,/durationsSeconds: \[15, 30, 45, 60\]/);
  assert.match(index,/hybridResolution: \{ enabled: false, reason: 'MARKET_RESOLUTION_NOT_READY' \}/);
  assert.doesNotMatch(index,/durationsSeconds: \[15, 30, 45, 60, 300\]/);
  assert.match(ui,/Ronde 5 menit saat ini NONAKTIF/);
});

test('Market Master pins documented 0.0001 pip size for four FX majors only', () => {
  const fxMajors = new Set(['AUDUSD', 'EURUSD', 'GBPUSD', 'NZDUSD']);
  const btceur = IMMUTABLE_INSTRUMENTS.find(item => item.symbol === 'BTCEUR');
  assert.equal(btceur.provider, 'Kraken Spot');
  assert.equal(btceur.providerSymbol, null);
  assert.equal(btceur.providerSymbolHint, 'XBT/EUR');
  assert.equal(btceur.providerSymbolLookup, 'AssetPairs');
  for (const instrument of IMMUTABLE_INSTRUMENTS) {
    assert.equal(instrument.feedStatus, 'UNVERIFIED');
    assert.equal(instrument.pipSize, fxMajors.has(instrument.symbol) ? '0.0001' : null);
    assert.equal(instrument.maxSpreadPips, null);
    assert.equal(instrument.is5mEnabled, false);
  }
});

test('Member UI and Koin engine consume the same catalog module', () => {
  assert.match(ui, /import \{ IMMUTABLE_INSTRUMENTS \} from '\.\/config\/catalog\.js'/);
  assert.match(ui, /IMMUTABLE_INSTRUMENTS\.map/);
  assert.match(index, /import \{ IMMUTABLE_INSTRUMENTS, SUPPORTED_KOIN_SYMBOLS \} from '\.\/config\/catalog\.js'/);
  assert.match(index, /supported_koin_symbols: SUPPORTED_KOIN_SYMBOLS/);
});

test('Instrument catalog is read-only and its read route is behind authentication', () => {
  const authPosition = index.indexOf('const user = ownerBootstrapUsesOwnerSession');
  const routePosition = index.indexOf('const instrumentRoute =');
  const topupPosition = index.indexOf('const topupResponse = await handleKoinTopupRequest');
  assert.ok(authPosition >= 0 && routePosition > authPosition && topupPosition > routePosition);
  assert.match(index, /CATALOG_IMMUTABLE/);
  assert.match(index, /path === '\/api\/member\/instruments' && method === 'GET'/);
});

test('QRIS Dipay top-up remains wired, signature-verified and idempotent', () => {
  assert.match(index, /handleKoinTopupRequest/);
  assert.match(index, /handleDipayTopupCallback/);
  assert.match(index, /path === '\/api\/dipay\/callback'/);
  assert.match(topup, /export async function handleKoinTopupRequest/);
  assert.match(topup, /export async function handleDipayTopupCallback/);
  const signaturePosition = topup.indexOf("if(!equalHex(signed,request.headers.get('X-Dipay-Signature')))");
  const settlementPosition = topup.indexOf("settleTopup(env,row,payment,'WEBHOOK')");
  assert.ok(signaturePosition >= 0 && settlementPosition > signaturePosition);
  assert.match(topup, /'TOPUP_CREDIT'/);
  assert.match(topup, /topup:'\+String\(row\.provider_invoice_id\)/);
  assert.match(qrisDecision, /QRIS Dipay/);
  assert.match(qrisDecision, /wajib dapat diisi ulang/i);
  assert.match(qrisDecision, /mengesampingkan/i);
});
