import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';

const symbols = ['BNB', 'BTC', 'ETH', 'PAXG', 'SOL', 'XRP', 'USDT'];

test('every supported Home market asset has a real local SVG logo', async () => {
  for (const symbol of symbols) {
    const svg = await readFile(new URL('../public/coins/' + symbol.toLowerCase() + '.svg', import.meta.url), 'utf8');
    assert.match(svg, /<svg[\s>]/i, symbol + ' SVG root');
    assert.match(svg, /viewBox=/i, symbol + ' scalable viewBox');
    assert.doesNotMatch(svg, /<script|<foreignObject/i, symbol + ' safe SVG markup');
  }
});

test('Home market, ticker and portfolio render self-hosted coin logos', () => {
  assert.match(APP_HTML, /function coinLogo\(symbol,className=/);
  assert.ok(APP_HTML.includes("coinLogo(symbol,'nx-token')"));
  assert.ok(APP_HTML.includes("coinLogo(symbol,'nx-ticker-icon')"));
  assert.ok(APP_HTML.includes("coinLogo('USDT','nx-inline-coin')"));
  assert.ok(APP_HTML.includes('src="/coins/'));
});

test('Trade asset selector, Exchange and transaction history show matching coin logos while quote stays text-only', () => {
  assert.ok(APP_HTML.includes("coinLogo(item[0],'nx-trade-asset-logo')"));
  assert.ok(APP_HTML.includes("coinLogo(from,'nx-exchange-coin')"));
  assert.ok(APP_HTML.includes("coinLogo(to,'nx-exchange-coin')"));
  assert.ok(APP_HTML.includes("coinLogo(detail.symbol||asset,'nx-tx-coin')"));
  assert.ok(APP_HTML.includes('class="nx-trade-pair-title"><b>'));
  assert.ok(!APP_HTML.includes("coinLogo(state.symbol,'nx-trade-symbol-logo')"));
});

test('All role and context coin marks have explicit compact dimensions and contained images', () => {
  for (const rule of ['.nx-token{width:44px!important','.nx-ticker-icon{width:17px!important','.nx-inline-coin{width:18px!important','.nx-exchange-coin{width:24px!important','.nx-tx-coin{width:22px!important','.nx-history-coin{width:17px!important']) {
    assert.ok(APP_HTML.includes(rule), 'Missing compact logo rule: ' + rule);
  }
  for (const rule of [
    '.nx-coin-badge.owner-asset-coin,.nx-coin-badge.admin-asset-coin{display:inline-flex!important;width:22px!important',
    '.nx-admin-trade-coin .nx-coin-badge.admin-asset-coin{width:38px!important',
    '.nx-coin-badge>img{display:block;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain',
    '.nx-public-brand img{display:block;width:100%;max-width:188px;height:54px;max-height:54px;object-fit:cover;object-position:center',
    '.nx-global-brand img{max-width:220px!important;max-height:56px!important;object-fit:cover!important;object-position:center!important'
  ]) assert.ok(APP_HTML.includes(rule), 'Missing logo containment rule: ' + rule);
  assert.ok(APP_HTML.includes('Final logo sizing guard'));
});
