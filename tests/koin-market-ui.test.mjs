import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const [market,engine,ui] = await Promise.all([
  readFile(new URL('../src/market-data.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/ui.js', import.meta.url), 'utf8')
]);

function between(source,start,end) {
  const first=source.indexOf(start);
  const last=source.indexOf(end,first+start.length);
  assert.ok(first>=0&&last>first,'missing source block '+start);
  return source.slice(first,last);
}

test('Koin Market Reference exposes only the four canonical BINER v1.1 symbols',()=>{
  const supported=between(market,'const KOIN_MARKET_SYMBOLS','const KOIN_MARKET_INTERVALS');
  for(const symbol of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']) assert.ok(supported.includes(symbol));
  for(const legacy of ['XAUUSD.vxc','BTCUSD.vxc','PAXG/USDT']) assert.equal(supported.includes(legacy),false);
});

test('Koin Market Reference supports exactly the five approved chart intervals',()=>{
  const supported=between(market,'const KOIN_MARKET_INTERVALS','const KOIN_MARKET_CACHE_TTL_MS');
  for(const interval of ['1min','5min','15min','30min','1h']) assert.ok(supported.includes(interval));
  assert.ok(market.includes("rawInterval = '30min'"));
  assert.ok(market.includes("url.searchParams.set('interval', interval)"));
});

test('Koin Market Reference uses a server secret and never places the API key in a query or response',()=>{
  const provider=between(market,'export async function getLiveKoinMarketData','\n}');
  assert.ok(provider.includes('env.TWELVE_DATA_API_KEY'));
  assert.ok(provider.includes("Authorization: 'apikey ' + apiKey"));
  assert.ok(provider.includes("url.searchParams.set('symbol', symbol)"));
  assert.ok(provider.includes("url.searchParams.set('outputsize', '60')"));
  assert.equal(provider.includes("url.searchParams.set('apikey'"),false);
  const publicPayload=between(provider,'const data = {','    };');
  assert.equal(publicPayload.includes('apiKey'), false);
  assert.ok(provider.includes('MARKET_DATA_PROVIDER_NOT_CONFIGURED'));
});

test('Koin candle validation rejects malformed OHLC rows and sorts the valid series chronologically',()=>{
  const validator=between(market,'function validateTwelveDataCandles','export async function getLiveKoinMarketData');
  assert.ok(validator.includes('Number.isFinite(row.t)'));
  assert.ok(validator.includes('row.high >= Math.max(row.open, row.close, row.low)'));
  assert.ok(validator.includes('row.low <= Math.min(row.open, row.close, row.high)'));
  assert.ok(validator.includes('.sort((a, b) => a.t - b.t)'));
  assert.ok(validator.includes('candles.slice(-60)'));
});

test('Member-only API returns chart data while round settlement remains market-independent',()=>{
  assert.ok(engine.includes("if (path === '/api/koin/market' && method === 'GET')"));
  assert.ok(engine.includes('getLiveKoinMarketData(env,symbol,interval)'));
  const start=between(engine,'async function startRound(', 'async function memberHandler(');
  assert.equal(start.includes('getLiveKoinMarketData'),false);
  assert.equal(start.includes('market.price'),false);
  assert.equal(start.includes('market.close'),false);
  const router=between(engine,'export async function handleKoinRequest','export { parseKoinCents');
  assert.ok(router.includes("if (user.role !== 'user') return errorReply"));
});

test('Member Arena requests server-validated candles and never submits a market price with Koin rounds',()=>{
  assert.ok(ui.includes("api('/api/koin/market?symbol='+encodeURIComponent(symbol)+'&interval='+encodeURIComponent(interval))"));
  assert.ok(ui.includes("koinMarketInterval:'30min'"));
  const arena=between(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
  for(const interval of ['1min','5min','15min','30min','1h']) assert.ok(arena.includes(interval));
  assert.ok(arena.includes('memberKoinChartSvg(market.candles)'));
  assert.ok(arena.includes('data-koin-market-refresh'));
  assert.match(arena,/harga hanya referensi visual dan tidak menentukan hasil ronde/i);
  const submit=between(ui,'async function submitMemberKoinRound(){','async function openMemberKoinRound(roundId){');
  assert.equal(submit.includes('koinMarket'),false);
  assert.equal(submit.includes('marketPrice'),false);
});


test('State 11 symbol picker renders server-validated live prices and 60-candle changes for all four symbols',()=>{
  const arena=between(ui,'function memberKoinArenaView(){','function memberKoinAllSymbolsView(){');
  const all=between(ui,'function memberKoinAllSymbolsView(){','function memberKoinModalHtml(kind){');
  const quotes=between(ui,'async function loadMemberKoinMarketQuotes','function memberKoinOutcomeRecord');
  for(const symbol of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']){
    assert.ok(quotes.includes(symbol));
    assert.ok(arena.includes(symbol));
    assert.ok(all.includes(symbol));
  }
  assert.ok(quotes.includes("Promise.allSettled"));
  assert.ok(quotes.includes("interval=30min"));
  assert.ok(arena.includes('memberKoinMarketPrice(item[0],quote.price)'));
  assert.ok(arena.includes('memberKoinQuoteChange(quote)'));
  assert.ok(arena.includes('memberKoinQuoteStatus(quote)'));
  assert.ok(arena.includes('data-koin-market-quotes-refresh'));
  assert.ok(all.includes('Harga Referensi'));
  assert.ok(ui.includes("loadMemberKoinMarketQuotes();"));
  assert.ok(ui.includes("if(b.hasAttribute('data-koin-market-quotes-refresh'))"));
});

test('Member shared-market quote cards respect the five-minute client cache cooldown', () => {
  assert.ok(ui.includes("now-Number(state.koinMarketQuotesLoadedAt)<300000"));
  assert.ok(ui.includes("state.koinMarketQuotesLoadedAt=Date.now()"));
});

test('Selected Market Reference requests respect provider Retry-After to prevent request loops', () => {
  assert.ok(ui.includes("error.retryAfterSeconds=Number(r.headers.get('Retry-After')||0)||0"));
  assert.ok(ui.includes("state.koinMarketRetryKey=key"));
  assert.ok(ui.includes("Date.now()<Number(state.koinMarketRetryAt||0)"));
  assert.ok(ui.includes("state.koinMarketRetryAt=Date.now()+backoffSeconds*1000"));
  assert.ok(ui.includes("backoffSeconds=Number.isFinite(retrySeconds)&&retrySeconds>0?Math.min(86400,retrySeconds):30"));
});

test('All Symbols quote refresh respects provider Retry-After as well as the normal client cache', () => {
  assert.ok(ui.includes("now<Number(state.koinMarketQuotesRetryAt||0)"));
  assert.ok(ui.includes("state.koinMarketQuotesRetryAt=retrySeconds>0?Date.now()+Math.min(86400,retrySeconds)*1000:0"));
  assert.ok(ui.includes("Date.now()+30000"));
});

test('Each displayed Market Reference price view links the required Twelve Data attribution', () => {
  assert.ok(ui.includes('href="https://twelvedata.com"'));
  assert.ok(ui.includes('Source: <a class="biner-data-attribution"'));
  assert.equal(ui.split('class="biner-data-attribution"').length - 1, 3);
});
