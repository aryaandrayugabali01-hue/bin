import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');

test('production deployment is never triggered by a main push or pull request', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  assert.notEqual(deployStart, -1);
  const deployJob = workflow.slice(deployStart);
  assert.match(deployJob, /github\.event_name == 'workflow_dispatch'/);
  assert.doesNotMatch(deployJob, /github\.event_name == 'push'/);
  assert.doesNotMatch(deployJob, /github\.event_name == 'pull_request'/);
});

test('production release approvals default to NO and require explicit migration and deploy approval', () => {
  for (const name of ['release_authorized', 'approve_d1_migrations', 'approve_worker_deploy']) {
    const start = workflow.indexOf('      ' + name + ':');
    assert.notEqual(start, -1);
    const nextInput = workflow.slice(start + 8).match(/\\n      [a-z_]+:/);
    const end = nextInput ? start + 8 + nextInput.index : workflow.length;
    const block = workflow.slice(start, end);
    assert.match(block, /default: "NO"/);
    assert.match(block, /required: true/);
  }
  assert.match(workflow, /inputs\.release_authorized == 'YES'/);
  assert.match(workflow, /inputs\.approve_d1_migrations == 'YES'/);
  assert.match(workflow, /inputs\.approve_worker_deploy == 'YES'/);
});

test('production migrations require exact current Gate 0 GO plus backup and rollback evidence', () => {
  assert.match(workflow, /GATE0_DECISION: GO/);
  assert.match(workflow, /BACKUP_RESTORE_VERIFIED: PASS/);
  assert.match(workflow, /WORKER_ROLLBACK_VERIFIED: PASS/);
  assert.match(workflow, /git fetch --no-tags origin refs\/heads\/audit\/gate0-v11/);
  assert.match(workflow, /test "\$GATE0_AUDIT_COMMIT" = "\$audit_head"/);
});


test('main validation applies the full migration history only to isolated local D1 before tests', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  const validation = workflow.slice(0, deployStart);
  assert.match(validation, /run: npm run db:local/);
  assert.ok(validation.indexOf('npm run db:local') < validation.indexOf('npm run check && npm test'));
  assert.match(workflow, /run: npm run db:remote/);
  assert.match(workflow, /github\.event_name == 'workflow_dispatch'/);
});


test('QA validation builds and retains a schema-aware Worker artifact without deployment', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  assert.notEqual(deployStart, -1);
  const validation = workflow.slice(0, deployStart);
  assert.match(validation, /wrangler deploy --dry-run --outdir/);
  assert.match(validation, /actions\/upload-artifact@v4/);
  assert.match(validation, /name: biner-schema-aware-worker-\$\{\{ github\.event\.pull_request\.head\.sha \|\| github\.sha \}\}/);
  assert.match(validation, /retention-days: 30/);
  assert.match(validation, /CLOUDFLARE_API_TOKEN: ""/);
  assert.doesNotMatch(validation, /wrangler deploy(?! --dry-run)/);
});

test('missing Cloudflare deployment credential fails the production job closed without an unreachable report step', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  const deployJob = workflow.slice(deployStart);
  assert.match(deployJob, /Fail closed when Cloudflare deployment credential is unavailable/);
  assert.match(deployJob, /if: steps\.cloudflare-token\.outputs\.available != 'true'[\s\S]*?exit 1/);
  assert.doesNotMatch(deployJob, /name: Report missing Cloudflare token/);
});
