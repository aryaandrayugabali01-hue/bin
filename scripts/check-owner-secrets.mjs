import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const OWNER_AUTH_SECRET_NAMES = Object.freeze([
  'OWNER_USERNAME',
  'OWNER_PASSWORD',
  'BINER_BOOTSTRAP_KEY'
]);

export const OWNER_GUARD_SCHEMA_SQL = "SELECT COUNT(*) AS owner_guard_table_count FROM sqlite_master WHERE type='table' AND name='owner_guard'";
export const OWNER_STATE_NO_GUARD_SQL = `SELECT
  (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
  0 AS owner_guard_count,
  (SELECT COUNT(*) FROM users WHERE role='owner' AND status='ACTIVE') AS active_owner_count,
  0 AS guard_match_count`;
export const OWNER_STATE_SQL = `SELECT
  (SELECT COUNT(*) FROM users WHERE role='owner') AS owner_count,
  (SELECT COUNT(*) FROM owner_guard) AS owner_guard_count,
  (SELECT COUNT(*) FROM users WHERE role='owner' AND status='ACTIVE') AS active_owner_count,
  (SELECT COUNT(*) FROM users u JOIN owner_guard g
    ON g.singleton_id=1 AND g.owner_user_id=u.id WHERE u.role='owner') AS guard_match_count`;

function result(ok, mode, reason, extra = {}) {
  return { ok, mode, missing: [], reason, ...extra };
}

function normalizeOwnerState(ownerState) {
  if (!ownerState || typeof ownerState !== 'object') return null;
  const values = [
    ownerState.ownerCount,
    ownerState.ownerGuardCount,
    ownerState.activeOwnerCount,
    ownerState.guardMatchCount
  ];
  if (!values.every(value => Number.isSafeInteger(value) && value >= 0)) return null;
  const [ownerCount, ownerGuardCount, activeOwnerCount, guardMatchCount] = values;
  if (ownerCount > 1 || ownerGuardCount > 1 || guardMatchCount > 1) return null;
  if (guardMatchCount > ownerCount || guardMatchCount > ownerGuardCount) return null;
  if (ownerCount === 0 && (ownerGuardCount !== 0 || activeOwnerCount !== 0 || guardMatchCount !== 0)) return null;
  if (ownerCount === 1 && activeOwnerCount !== 1 && activeOwnerCount !== 0) return null;
  if (ownerCount > 0 && ownerGuardCount === 0) return null;
  if (ownerCount === 1 && ownerGuardCount === 1 && guardMatchCount !== 1) return null;
  if (ownerGuardCount === 0 && guardMatchCount !== 0) return null;
  return { ownerCount, ownerGuardCount, activeOwnerCount, guardMatchCount };
}

// Direct credentials remain necessary after an Owner has been initialized.
// The bootstrap key is only a first-claim credential and cannot recover an
// expired Owner session after a singleton Owner already exists.
export function resolveOwnerAuthMode(secretRows, ownerState) {
  if (!Array.isArray(secretRows)) {
    throw new TypeError('Cloudflare Worker secret binding response must be an array.');
  }
  const state = normalizeOwnerState(ownerState);
  if (!state) return result(false, null, 'OWNER_SINGLETON_STATE_INVALID');

  const rows = new Map();
  for (const row of secretRows) {
    if (!row || typeof row.name !== 'string' || !OWNER_AUTH_SECRET_NAMES.includes(row.name)) continue;
    if (row.type !== 'secret_text') {
      return result(false, null, 'OWNER_SECRET_TYPE_INVALID', { invalid: [row.name] });
    }
    rows.set(row.name, true);
  }

  const hasUsername = rows.has('OWNER_USERNAME');
  const hasPassword = rows.has('OWNER_PASSWORD');
  const hasBootstrapKey = rows.has('BINER_BOOTSTRAP_KEY');

  if (state.ownerCount === 1 && state.activeOwnerCount !== 1) {
    return result(false, null, 'OWNER_ACCOUNT_DISABLED');
  }
  if (hasUsername !== hasPassword) {
    return result(false, null, 'OWNER_CREDENTIAL_PAIR_INCOMPLETE', {
      missing: [hasUsername ? 'OWNER_PASSWORD' : 'OWNER_USERNAME']
    });
  }
  if (hasUsername && hasPassword) {
    return result(true, 'DIRECT_CREDENTIALS', null);
  }
  if (state.ownerCount > 0) {
    return result(false, null, 'OWNER_REAUTH_CREDENTIALS_REQUIRED', {
      missing: ['OWNER_USERNAME', 'OWNER_PASSWORD']
    });
  }
  if (hasBootstrapKey) {
    return result(true, 'BOOTSTRAP_KEY', null);
  }
  return result(false, null, 'OWNER_AUTH_MODE_NOT_CONFIGURED', {
    missing: [...OWNER_AUTH_SECRET_NAMES]
  });
}

export function ownerAuthModeNotice(mode) {
  if (mode !== 'BOOTSTRAP_KEY') return null;
  return 'Bootstrap-key mode is for the first Owner claim only. After the Owner singleton is created, configure both OWNER_USERNAME and OWNER_PASSWORD in Cloudflare Worker Secrets before the four-hour Owner session expires; the bootstrap key cannot recover an expired Owner session.';
}

function requireTokenAndIdentity({ accountId, scriptName, token, fetchImpl }) {
  if (!token) throw new Error('CLOUDFLARE_API_TOKEN is required for Owner authentication preflight.');
  if (!accountId || !scriptName) throw new Error('Worker account or script identity is missing.');
  if (typeof fetchImpl !== 'function') throw new Error('Fetch is unavailable for Owner authentication preflight.');
}

async function readJsonResponse(response, operation) {
  if (!response || response.ok !== true) {
    const status = response && Number.isFinite(response.status) ? response.status : 'unknown';
    throw new Error(operation + ' failed (HTTP ' + status + ').');
  }
  const body = await response.json();
  if (!body || body.success !== true || !Array.isArray(body.result)) {
    throw new Error(operation + ' returned an invalid response.');
  }
  return body.result;
}

export async function fetchOwnerSecretBindings({
  accountId,
  scriptName,
  token,
  fetchImpl = globalThis.fetch
}) {
  requireTokenAndIdentity({ accountId, scriptName, token, fetchImpl });
  const url = 'https://api.cloudflare.com/client/v4/accounts/' +
    encodeURIComponent(accountId) + '/workers/scripts/' +
    encodeURIComponent(scriptName) + '/secrets';
  const rows = await readJsonResponse(await fetchImpl(url, {
    method: 'GET',
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' }
  }), 'Cloudflare Worker secret-binding lookup');

  // Copy metadata only. Secret values are intentionally never accessed.
  return rows
    .filter(row => row && typeof row.name === 'string')
    .map(row => ({ name: row.name, type: row.type }));
}

export async function fetchOwnerState({
  accountId,
  databaseId,
  token,
  fetchImpl = globalThis.fetch
}) {
  if (!token) throw new Error('CLOUDFLARE_API_TOKEN is required for Owner authentication preflight.');
  if (!accountId || !databaseId) throw new Error('D1 account or database identity is missing.');
  if (typeof fetchImpl !== 'function') throw new Error('Fetch is unavailable for Owner authentication preflight.');

  const url = 'https://api.cloudflare.com/client/v4/accounts/' +
    encodeURIComponent(accountId) + '/d1/database/' +
    encodeURIComponent(databaseId) + '/query';

  async function querySingleReadOnlyRow(sql, operation) {
    const result = await readJsonResponse(await fetchImpl(url, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ sql })
    }), operation);
    if (result.length !== 1 || !Array.isArray(result[0]?.results) || result[0].results.length !== 1) {
      throw new Error(operation + ' returned an invalid result set.');
    }
    const meta = result[0].meta;
    if (!meta || meta.changed_db !== false || meta.rows_written !== 0) {
      throw new Error(operation + ' was not confirmed read-only (changed_db must be false and rows_written must be zero).');
    }
    return result[0].results[0];
  }

  // D1 0028 predates owner_guard. Probe sqlite_master first so a missing
  // table is treated as an uninitialized Owner state, not as a failed SQL query.
  const schema = await querySingleReadOnlyRow(OWNER_GUARD_SCHEMA_SQL, 'Cloudflare D1 Owner-guard schema lookup');
  const guardTableCount = Number(schema.owner_guard_table_count);
  if (!Number.isSafeInteger(guardTableCount) || (guardTableCount !== 0 && guardTableCount !== 1)) {
    throw new Error('Cloudflare D1 Owner-guard schema lookup returned an invalid table count.');
  }
  const row = await querySingleReadOnlyRow(
    guardTableCount === 1 ? OWNER_STATE_SQL : OWNER_STATE_NO_GUARD_SQL,
    'Cloudflare D1 Owner-state lookup'
  );
  const state = {
    ownerCount: Number(row.owner_count),
    ownerGuardCount: Number(row.owner_guard_count),
    activeOwnerCount: Number(row.active_owner_count),
    guardMatchCount: Number(row.guard_match_count)
  };
  if (!normalizeOwnerState(state)) {
    throw new Error('Cloudflare D1 Owner-state lookup returned inconsistent singleton counts.');
  }
  return state;
}

async function main() {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const configPath = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'wrangler.jsonc');
  const config = JSON.parse(await readFile(configPath, 'utf8'));
  const database = (config.d1_databases || []).find(item =>
    item && item.binding === 'DB' && item.database_name === 'biner-db'
  );
  if (!database?.database_id) throw new Error('Existing biner-db binding is missing from wrangler.jsonc.');

  const [secretBindings, ownerState] = await Promise.all([
    fetchOwnerSecretBindings({
      accountId: config.account_id,
      scriptName: config.name,
      token
    }),
    fetchOwnerState({
      accountId: config.account_id,
      databaseId: database.database_id,
      token
    })
  ]);
  const mode = resolveOwnerAuthMode(secretBindings, ownerState);

  if (!mode.ok) {
    const detail = mode.reason === 'OWNER_REAUTH_CREDENTIALS_REQUIRED'
      ? 'An Owner already exists; direct OWNER_USERNAME + OWNER_PASSWORD are required for future login and recovery.'
      : mode.reason === 'OWNER_SINGLETON_STATE_INVALID'
        ? 'The production Owner/owner_guard singleton state is inconsistent; investigate before release.'
        : mode.reason === 'OWNER_ACCOUNT_DISABLED'
          ? 'The existing Owner account is not ACTIVE; restore its approved custody before release.'
          : mode.reason === 'OWNER_SECRET_TYPE_INVALID'
            ? 'Owner credentials and bootstrap key must be secret_text bindings.'
            : mode.reason === 'OWNER_CREDENTIAL_PAIR_INCOMPLETE'
              ? 'OWNER_USERNAME and OWNER_PASSWORD must be configured together.'
              : 'Configure direct Owner credentials, or a bootstrap key while no Owner exists.';
    console.error('Owner authentication preflight failed (' + mode.reason + '): ' + detail +
      (mode.missing?.length ? ' Missing names: ' + mode.missing.join(', ') : '') +
      (mode.invalid?.length ? ' Invalid binding types: ' + mode.invalid.join(', ') : ''));
    process.exitCode = 1;
    return;
  }

  const notice = ownerAuthModeNotice(mode.mode);
  if (notice) console.warn('Owner authentication preflight notice: ' + notice);
  console.log('Owner authentication preflight passed using ' + mode.mode +
    '; D1 Owner state was checked read-only.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error('Owner authentication preflight failed: ' + error.message);
    process.exitCode = 1;
  });
}
