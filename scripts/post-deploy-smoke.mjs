const DEFAULT_BASE_URL = 'https://biner.my.id';
const PAUSED_CODE = 'SYSTEM_PAUSED';

async function requestJson(fetchImpl, url, timeoutMs) {
  const response = await fetchImpl(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(timeoutMs)
  });
  const payload = await response.json().catch(() => null);
  return { response, payload };
}

function isExpectedPause(status, payload) {
  return status === 503 && payload?.error?.code === PAUSED_CODE;
}

function requireCondition(condition, message) {
  if (!condition) throw new Error(message);
}

export async function runPostDeploySmoke({
  baseUrl = DEFAULT_BASE_URL,
  fetchImpl = globalThis.fetch,
  timeoutMs = 15000
} = {}) {
  if (typeof fetchImpl !== 'function') throw new Error('Fetch is unavailable for production smoke checks.');
  const parsedBase = new URL(baseUrl);
  requireCondition(
    parsedBase.protocol === 'https:' || parsedBase.protocol === 'http:',
    'Smoke-test base URL must use HTTP or HTTPS.'
  );
  const base = parsedBase.origin;
  const checks = [];

  const publicResponse = await fetchImpl(base + '/', {
    method: 'GET',
    headers: { Accept: 'text/html' },
    signal: AbortSignal.timeout(timeoutMs)
  });
  requireCondition(publicResponse.status === 200, 'Public home route did not return HTTP 200.');
  checks.push({ path: '/', status: publicResponse.status });

  const health = await requestJson(fetchImpl, base + '/api/health', timeoutMs);
  if (isExpectedPause(health.response.status, health.payload)) {
    checks.push({ path: '/api/health', status: 503, expected: 'SYSTEM_PAUSED' });
  } else {
    requireCondition(health.response.status === 200, 'Health endpoint did not return HTTP 200.');
    requireCondition(
      health.payload?.ok === true &&
      health.payload?.service === 'BINER' &&
      health.payload?.database === true &&
      health.payload?.realExecution === false &&
      health.payload?.legacyFeatures === 'DISABLED',
      'Health response does not satisfy the BINER non-cash runtime contract.'
    );
    checks.push({ path: '/api/health', status: 200, database: true });
  }

  const config = await requestJson(fetchImpl, base + '/api/config', timeoutMs);
  if (isExpectedPause(config.response.status, config.payload)) {
    checks.push({ path: '/api/config', status: 503, expected: 'SYSTEM_PAUSED' });
  } else {
    const koin = config.payload?.koin;
    const payout = config.payload?.payout;
    requireCondition(config.response.status === 200, 'Config endpoint did not return HTTP 200.');
    requireCondition(
      koin?.closedLoop === true &&
      koin?.initialProvisioning === 0 &&
      koin?.provisioning === 'ADMIN_MANUAL' &&
      koin?.maximumPerRound === 50000 &&
      koin?.topUp === 'DISABLED',
      'Koin configuration does not match the approved closed-loop contract.'
    );
    requireCondition(
      payout?.minimumTotalMultiplier === 1.85 &&
      payout?.maximumTotalMultiplier === 1.95 &&
      payout?.step === 0.01 &&
      payout?.includesStake === true &&
      payout?.adminConfigurable === false,
      'Payout configuration does not match the approved 1.85x–1.95x total-return contract.'
    );
    checks.push({ path: '/api/config', status: 200, koinCap: 50000, payout: '1.85x-1.95x' });
  }

  const auth = await requestJson(fetchImpl, base + '/api/auth/me', timeoutMs);
  if (isExpectedPause(auth.response.status, auth.payload)) {
    checks.push({ path: '/api/auth/me', status: 503, expected: 'SYSTEM_PAUSED' });
  } else {
    requireCondition(
      auth.response.status === 401 &&
      auth.payload?.error?.code === 'UNAUTHENTICATED',
      'Unauthenticated session endpoint did not fail closed with HTTP 401.'
    );
    checks.push({ path: '/api/auth/me', status: 401, expected: 'UNAUTHENTICATED' });
  }

  return { ok: true, baseUrl: base, checks };
}

async function main() {
  const result = await runPostDeploySmoke({
    baseUrl: process.env.BINER_BASE_URL || DEFAULT_BASE_URL
  });
  process.stdout.write('POST_DEPLOY_SMOKE: PASS\n');
  process.stdout.write(JSON.stringify(result) + '\n');
}

if (process.argv[1] && new URL(import.meta.url).pathname === process.argv[1]) {
  main().catch(error => {
    console.error('Post-deploy smoke failed: ' + error.message);
    process.exitCode = 1;
  });
}
