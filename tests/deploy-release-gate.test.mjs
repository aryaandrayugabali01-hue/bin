import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');

test('production deployment is never triggered by a main push or pull request', () => {
  const deployJob = workflow.slice(workflow.indexOf('  deploy-production:'), workflow.indexOf('\n  ', workflow.indexOf('  deploy-production:') + 3));
  assert.match(deployJob, /github\.event_name == 'workflow_dispatch'/);
  assert.doesNotMatch(deployJob, /github\.event_name == 'push'/);
  assert.doesNotMatch(deployJob, /github\.event_name == 'pull_request'/);
});

test('production release approvals default to NO and require explicit migration and deploy approval', () => {
  for (const name of ['release_authorized', 'approve_d1_migrations', 'approve_worker_deploy']) {
    const block = workflow.slice(workflow.indexOf('      ' + name + ':'), workflow.indexOf('\n      ', workflow.indexOf('      ' + name + ':') + 8));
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
