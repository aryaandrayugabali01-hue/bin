import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}

test('Stage 1 design tokens use the approved BINER v1.1 palette and mobile breakpoints', () => {
  assert.match(ui, /--bg:#071629!important/);
  assert.match(ui, /--panel:#0d223a!important/);
  assert.match(ui, /--panel2:#173a5c!important/);
  assert.match(ui, /--blue:#00d5e8!important/);
  assert.match(ui, /--gold:#ff6b2c!important/);
  assert.match(ui, /@media\(max-width:760px\)/);
  assert.match(ui, /@media\(max-width:390px\)/);
  assert.match(ui, /prefers-reduced-motion:reduce/);
});

test('Profit dashboard is registered and its fixture is clearly labelled as sample IDR data', () => {
  const profit = blockBetween(ui, 'function profitView(){', 'function readProofDataUrl(blob){');
  assert.match(ui, /profit:profitView/);
  assert.match(ui, /\['profit','▤','Profit'\]/);
  assert.match(profit, /DATA CONTOH/);
  assert.match(profit, /Virtual IDR/);
  assert.match(profit, /Kurva Performa/);
  assert.match(profit, /Riwayat Hasil/);
  assert.doesNotMatch(profit, /\bapi\s*\(/);
});

test('Rise/Fall workspace is a disabled prototype with no order API or wallet mutation', () => {
  const panel = blockBetween(ui, 'function riseFallPrototypePanel(currentPrice){', 'function tradeView(){');
  assert.match(panel, /PROTOTYPE · NONAKTIF/);
  assert.match(panel, /RISE/);
  assert.match(panel, /FALL/);
  assert.match(panel, /disabled/);
  assert.match(panel, /tidak mengirim transaksi/);
  assert.doesNotMatch(panel, /\bapi\s*\(/);
  assert.doesNotMatch(panel, /data-open-trade-side/);
});

test('Existing LONG/SHORT trading module remains available and keeps its USDT margin disclosure', () => {
  const trade = blockBetween(ui, 'function tradeView(){', 'function assetPrice(');
  assert.match(trade, /SIMULASI INTERNAL/);
  assert.match(trade, /Margin didebit dari saldo USDT Wallet BINER/);
  assert.match(trade, /MODUL TRADING LAMA · LONG \/ SHORT · USDT/);
  assert.match(trade, /data-open-trade-side/);
  assert.match(ui, /async function loadTradeMarket\(/);
});

test('Winrate Control exposes the full Stage 1 configuration surface without persistence calls', () => {
  const adminPanels = blockBetween(ui, 'function adminStage1Panels(){', 'async function adminView(){');
  assert.match(adminPanels, /data-admin-panel="winrate"/);
  for (const field of [
    'biner-winrate-target', 'biner-winrate-mode', 'Cakupan Instrumen',
    'Kelompok Anggota', 'Periode Mulai', 'Periode Selesai',
    'Jadwal', 'biner-winrate-batch', 'Versi Kebijakan',
    'Pratinjau Pengaturan', 'Riwayat Perubahan', 'Admin Contoh'
  ]) assert.ok(adminPanels.includes(field), 'missing Winrate Control field: ' + field);
  assert.match(adminPanels, /min="0" max="100"/);
  assert.match(adminPanels, /Simpan konfigurasi · belum aktif/);
  assert.match(adminPanels, /simulasi virtual/);
  assert.doesNotMatch(adminPanels, /\bapi\s*\(/);
  const preview = blockBetween(ui, 'function updateWinratePreview(){', "document.addEventListener('input'");
  assert.doesNotMatch(preview, /\bapi\s*\(/);
});

test('Admin prototype panels cover settings, analytics, risk, payout, market, settlement, audit and system', () => {
  for (const panel of [
    'contract-settings', 'winrate-analytics', 'risk', 'payout-config',
    'market-monitor', 'settlement-monitor', 'audit-log', 'system-settings'
  ]) assert.ok(ui.includes('data-admin-panel="' + panel + '"'), 'missing Admin panel ' + panel);
  for (const tab of [
    'contract-settings', 'winrate', 'winrate-analytics', 'risk', 'payout-config',
    'market-monitor', 'settlement-monitor', 'audit-log', 'system-settings'
  ]) assert.ok(ui.includes("['" + tab + "'"), 'missing Admin navigation ' + tab);
});

test('The existing four-item member bottom navigation order is preserved', () => {
  const match = ui.match(/<nav id="bottom" class="bottom" aria-label="Navigasi utama">[\s\S]*?<\/nav>/);
  assert.ok(match);
  const entries = Array.from(match[0].matchAll(/data-nav="([^"]+)"[\s\S]*?<span>([^<]+)<\/span>/g), item => [item[1], item[2]]);
  assert.deepEqual(entries, [
    ['home', 'Home'], ['transactions', 'Transaksi'], ['trade', 'Trading'], ['profile', 'Profile']
  ]);
});
