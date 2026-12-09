import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';
import { PUBLIC_HEADER_HTML, PUBLIC_FOOTER_HTML, BINER_BRAND_DARK_HTML, BINER_BRAND_LIGHT_HTML, PUBLIC_SHELL_CSS } from '../src/public-shell.js';
import { renderLegalPage } from '../src/legal-pages.js';

const source = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const legalSource = await readFile(new URL('../src/legal-pages.js', import.meta.url), 'utf8');
const indexSource = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const landing = source.slice(source.indexOf('function publicLandingMarketCard('), source.indexOf('function heroCarouselView()'));

test('public landing follows the mobile reference structure from header through footer', () => {
  for (const marker of [
    'nx-public-hero', 'nx-public-trust', 'nx-public-market',
    'nx-public-promo', 'nx-public-features', 'nx-public-cta',
    'nx-public-benefits', 'run-block'
  ]) assert.ok(landing.includes(marker), 'missing landing section: ' + marker);
  assert.ok(PUBLIC_HEADER_HTML.includes('nx-public-topbar'));
  assert.ok(PUBLIC_FOOTER_HTML.includes('nx-public-footer-wave'));
  for (const label of [
    'Ruang kerja aset digital dalam', 'satu ekosistem.',
    'Trading Aset Digital Lebih Fleksibel', 'Wallet Multi-aset',
    'Informasi Pasar', 'Long / Short', 'Riwayat Aktivitas',
    'Mulai di Biner sekarang!'
  ]) assert.ok(landing.includes(label), 'missing reference copy: ' + label);
});

test('public landing references its three dedicated artwork assets', () => {
  for (const asset of [
    '/hero/biner-landing-hero.svg',
    '/hero/biner-landing-promo.svg',
    '/hero/biner-landing-cta.svg'
  ]) assert.ok(landing.includes(asset), 'missing artwork reference: ' + asset);
});

test('public market ticker displays prices from the current market response, not hardcoded sample quotes', () => {
  assert.ok(landing.includes('(state.market||[]).find'));
  assert.ok(landing.includes('row&&row.price'));
  assert.ok(landing.includes('row&&row.change24h'));
  assert.ok(landing.includes("price.toLocaleString('en-US'"));
  for (const sample of ['2,086.72','68,324.10','3,592.40','1.0000']) {
    assert.equal(landing.includes(sample), false, 'fixed sample price leaked into public landing');
  }
});

test('landing CTA links still enter the existing Login and Register routes', () => {
  assert.ok(landing.includes('href="/?auth=login"'));
  assert.ok(landing.includes('href="/?auth=register"'));
  assert.ok(source.includes('function isPublicLandingRoute()'));
  assert.ok(APP_HTML.includes('id="auth-form"'));
  assert.ok(APP_HTML.includes('function authView()'));
});

test('landing canvas and responsive styles are scoped to the public landing route', () => {
  assert.ok(source.includes('body.landing-screen #app{width:min(100%,430px)!important'));
  assert.ok(source.includes('body.landing-screen #app .nx-public-landing'));
  assert.ok(source.includes('@media(max-width:390px)'));
  assert.ok(source.includes('body.landing-screen .nx-global-header,body.landing-screen #bottom{display:none!important}'));
});

test('landing, authentication, privacy and terms share the same public header and footer', () => {
  assert.ok(landing.includes('PUBLIC_HEADER_HTML') && landing.includes('PUBLIC_FOOTER_HTML'));
  assert.ok(PUBLIC_HEADER_HTML.includes(BINER_BRAND_DARK_HTML));
  assert.ok(PUBLIC_HEADER_HTML.includes('href="/?auth=register"') && PUBLIC_HEADER_HTML.includes('>Gabung</a>'));
  assert.ok(BINER_BRAND_DARK_HTML.includes('/brand/biner-logo-dark-wide.webp?v=20261209-06'));
  assert.ok(BINER_BRAND_LIGHT_HTML.includes('/brand/biner-logo-light-wide.webp?v=20261209-06'));
  assert.ok(BINER_BRAND_DARK_HTML.includes('alt="BINER, One Decision, Maximum Potential"'));
  assert.equal(BINER_BRAND_DARK_HTML.includes('/brand/biner-favicon.webp'),false);
  assert.ok(PUBLIC_FOOTER_HTML.includes(BINER_BRAND_DARK_HTML));
  assert.ok(PUBLIC_HEADER_HTML.includes('biner-logo-dark-wide.webp?v=20261209-06'));
  assert.ok(PUBLIC_FOOTER_HTML.includes('biner-logo-dark-wide.webp?v=20261209-06'));
  assert.ok(APP_HTML.includes('biner-logo-light-wide.webp?v=20261209-06'));
  
  
  
  
  assert.equal(PUBLIC_HEADER_HTML.includes('href="/?auth=login"'), false);
  assert.ok(PUBLIC_FOOTER_HTML.includes('href="/privacy"') && PUBLIC_FOOTER_HTML.includes('href="/terms"'));
  const authStart=source.indexOf('function authView(){');
  const authEnd=source.indexOf('function coinLogo(',authStart);
  const auth=source.slice(authStart,authEnd);
  assert.ok(auth.includes('PUBLIC_HEADER_HTML') && auth.includes('PUBLIC_FOOTER_HTML'));
  assert.ok(auth.includes("${JSON.stringify(BINER_BRAND_LIGHT_HTML)}"));
  assert.equal((source.match(/\.nx-global-brand img\{/g)||[]).length,0);
  assert.equal((source.match(/\.nx-auth-brand img\{/g)||[]).length,0);
  for(const page of ['privacy','terms']){
    const html=renderLegalPage(page);
    assert.ok(html.includes(PUBLIC_HEADER_HTML) && html.includes(PUBLIC_FOOTER_HTML));
    assert.ok(html.includes('href="/brand/biner-favicon.webp"'));
  }
  assert.equal((PUBLIC_SHELL_CSS.match(/\.nx-public-topbar\{/g)||[]).length,2);
  assert.equal((PUBLIC_SHELL_CSS.match(/\.nx-public-footer\{/g)||[]).length,2);
});


test('landing hero has no login or registration action buttons', () => {
  const heroStart=landing.indexOf('<section class="nx-public-hero"');
  const heroEnd=landing.indexOf('</section>',heroStart);
  const hero=landing.slice(heroStart,heroEnd);
  assert.ok(heroStart>=0 && heroEnd>heroStart);
  assert.equal(hero.includes('auth=login'),false);
  assert.equal(hero.includes('auth=register'),false);
  assert.equal(hero.includes('nx-public-hero-actions'),false);
});

test('privacy and terms mobile content use the full viewport width without stale-page caching', () => {
  assert.ok(legalSource.includes('.wrap{display:block;width:100%;max-width:1080px'));
  assert.ok(legalSource.includes('.wrap{width:100%;max-width:none;margin:15px 0 44px;padding:0}'));
  assert.ok(indexSource.includes("'Cache-Control': 'no-store'"));
});

test('full Run Block is directly below Hero and includes both seven-item marquee tracks', () => {
  const heroEnd=landing.indexOf('</section>',landing.indexOf('<section class="nx-public-hero"'));
  const runStart=landing.indexOf('<section class="run-block">');
  const trustStart=landing.indexOf('<section class="nx-public-trust"');
  assert.ok(heroEnd>=0 && runStart>heroEnd && trustStart>runStart);
  const runEnd=landing.indexOf('</section>',runStart);
  const run=landing.slice(runStart,runEnd);
  assert.equal((run.match(/class="run-block__list marquee"/g)||[]).length,2);
  assert.equal((run.match(/class="run-block__list-item"/g)||[]).length,14);
  for(const award of ['Global Forex<br>Awards','Forex Traders<br>Summit Dubai','Money Expo<br>Colombia','Money Expo<br>India','SVS<br>South Africa','SVS<br>Bahrain','Forex Expo<br>Dubai']) assert.equal(run.split(award).length-1,2);
  assert.match(run,/aria-hidden="true" class="run-block__list marquee"/);
});

test('Run Block uses both supplied laurel assets, 30-second marquee, pointer pause and edge fades', () => {
  assert.ok(source.includes('url(/run-block/assets/list.svg)'));
  assert.ok(source.includes('url(/run-block/assets/list-hover.svg)'));
  assert.ok(source.includes('animation:nx-run-block-scroll 30s linear infinite'));
  assert.ok(source.includes('.nx-public-landing .run-block:hover .marquee{animation-play-state:paused}'));
  assert.ok(source.includes('linear-gradient(90deg,#087fc9 0%,rgba(8,127,201,0) 100%)'));
});

test('footer restores the previous marketing description instead of the sandbox warning paragraph', () => {
  assert.ok(PUBLIC_FOOTER_HTML.includes('platform ekosistem aset digital modern'));
  assert.ok(PUBLIC_FOOTER_HTML.includes('mengelola peluang di pasar digital secara praktis dalam satu ekosistem.'));
  assert.equal(PUBLIC_FOOTER_HTML.includes('aplikasi sandbox untuk evaluasi fungsional'),false);
});


test('public landing and legal pages use the same metallic navy header and footer', () => {
  assert.ok(PUBLIC_HEADER_HTML.includes(BINER_BRAND_DARK_HTML));
  assert.ok(PUBLIC_FOOTER_HTML.includes(BINER_BRAND_DARK_HTML));
  assert.ok(PUBLIC_SHELL_CSS.includes('linear-gradient(112deg,#04172f 0%,#0a2b4d 20%,#17436b 42%,#0b2e53 63%,#061d3a 84%,#031329 100%)'));
  assert.ok(PUBLIC_SHELL_CSS.includes('radial-gradient(ellipse at 50% 0%,rgba(81,143,197,.22),transparent 54%),linear-gradient(180deg,#0b2e53 0%,#082347 36%,#051a35 72%,#031329 100%)'));
});

test('public landing and auth screens share the mobile canvas without conflicting max widths', () => {
  assert.ok(source.includes('body.landing-screen #app{width:min(100%,430px)!important;max-width:430px!important'));
  assert.ok(PUBLIC_SHELL_CSS.includes('body.auth-screen:not(.landing-screen) #app{'));
  assert.ok(PUBLIC_SHELL_CSS.includes('width:100%!important;max-width:none!important'));
  assert.ok(PUBLIC_SHELL_CSS.includes('nx-public-auth-main'));
  assert.ok(PUBLIC_SHELL_CSS.includes('padding:24px 14px calc(28px + env(safe-area-inset-bottom))'));
  assert.ok(PUBLIC_SHELL_CSS.includes('display:flex;flex-direction:column;width:100%;min-height:100svh'));
});
