import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import app from '../src/index.js';

const index = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const publicShell = await readFile(new URL('../src/public-shell.js', import.meta.url), 'utf8');
const legal = await readFile(new URL('../src/legal-pages.js', import.meta.url), 'utf8');

function publicEnv() {
  return {
    DB: {
      prepare(sql) {
        if (sql.includes('SELECT is_paused FROM system_control')) {
          return { first: async () => ({ is_paused: 0 }) };
        }
        throw new Error('Unexpected database access in public-route smoke test: ' + sql);
      }
    }
  };
}

async function get(path) {
  return app.fetch(new Request('https://biner.my.id' + path), publicEnv(), {});
}

test('approved public, legal, admin and owner entry routes retain stable Worker responses', async () => {
  for (const path of ['/', '/index.html', '/admin', '/admin/login', '/owner', '/owner/login']) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-type') || '', /text\/html/i);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.match(await response.text(), /id="app"/);
  }

  for (const path of ['/privacy', '/privacy-policy', '/terms', '/terms-of-service']) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get('content-type') || '', /text\/html/i);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.match(response.headers.get('content-security-policy') || '', /script-src 'none'/);
    assert.ok((await response.text()).length > 1000);
  }

  const favicon = await get('/favicon.svg');
  assert.equal(favicon.status, 301);
  assert.match(favicon.headers.get('location') || '', /\/brand\/biner-favicon\.webp$/);
  const manifest = await get('/manifest.webmanifest');
  assert.equal(manifest.status, 200);
  assert.match(manifest.headers.get('content-type') || '', /application\/manifest\+json/i);
});

test('public and legal rendering dependencies remain explicit and separately owned', () => {
  assert.ok(index.includes("pagePath === '/' || pagePath === '/index.html'"));
  assert.ok(index.includes("pagePath === '/privacy' || pagePath === '/privacy-policy'"));
  assert.ok(index.includes("pagePath === '/terms' || pagePath === '/terms-of-service'"));
  assert.ok(index.includes('renderLegalPage(legalKind)'));
  assert.ok(ui.includes('function publicLandingView()'));
  assert.ok(publicShell.includes('PUBLIC_HEADER_HTML'));
  assert.ok(publicShell.includes('PUBLIC_FOOTER_HTML'));
  assert.ok(legal.includes('PUBLIC_HEADER_HTML'));
  assert.ok(legal.includes('PUBLIC_FOOTER_HTML'));
});

test('Member screen routing remains distinct from Admin and Owner portal selection', () => {
  assert.ok(ui.includes("const primary=['home','results','arena','profile']"));
  assert.ok(ui.includes("if(path==='/admin'||path==='/admin/login'||params.has('admin'))return 'admin'"));
  assert.ok(ui.includes("if(path==='/owner'||path==='/owner/login'||params.has('owner'))return 'owner'"));
});

test('server-side role and session boundaries remain enforced', () => {
  assert.ok(index.includes("path.startsWith('/api/admin/') ? 'biner_admin_session'"));
  assert.ok(index.includes("path.startsWith('/api/owner/') ? 'biner_owner_session'"));
  assert.ok(index.includes("path.startsWith('/api/admin/') || path.startsWith('/api/owner/')"));
  assert.ok(index.includes("requireRole(user, path.startsWith('/api/admin/') ? ['admin'] : ['owner'])"));
  assert.ok(index.includes("u.status='ACTIVE'"));
  assert.ok(index.includes("WHERE s.token_hash=? AND s.expires_at > ?"));
});

test('Owner bootstrap remains protected by configured credentials and bootstrap guard', () => {
  const start = index.indexOf("if (path === '/api/owner/bootstrap' && method === 'POST')");
  const end = index.indexOf("if (path.startsWith('/api/admin/')", start);
  assert.ok(start >= 0 && end > start);
  const bootstrap = index.slice(start, end);
  assert.match(bootstrap, /env\.BINER_BOOTSTRAP_KEY/);
  assert.match(bootstrap, /owner_guard/);
});
