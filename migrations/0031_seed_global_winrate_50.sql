-- BINER v1.1: the initial Global Winrate is 50.00% by the explicit product decision.
-- Only an active Admin may be recorded as the actor for this Admin-controlled policy.
-- If no active Admin exists, leave Global unseeded and fail closed until an Admin exists.
INSERT INTO koin_policy_versions (
  id,scope,target_user_id,version,target_winrate_bp,distribution_mode,batch_size,
  is_enabled,effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at
)
SELECT
  'global-winrate-default-50-20261218','GLOBAL',NULL,1,5000,'PROBABILITY',NULL,1,
  strftime('%Y-%m-%dT%H:%M:%fZ','now'),NULL,
  'Winrate Global awal 50.00% sesuai keputusan produk BINER v1.1 yang disahkan BOS.',
  actor.id,actor.role,'system-default-global-winrate-50-20261218',
  strftime('%Y-%m-%dT%H:%M:%fZ','now')
FROM (
  SELECT id,role
  FROM users
  WHERE role='admin' AND status='ACTIVE'
  ORDER BY created_at ASC
  LIMIT 1
) AS actor
WHERE NOT EXISTS (
  SELECT 1 FROM koin_policy_versions
  WHERE scope='GLOBAL' AND target_user_id IS NULL
);

INSERT INTO koin_policy_audit (
  id,event_type,actor_user_id,actor_role,scope,target_user_id,
  version_before,version_after,before_json,after_json,reason,effective_at,request_id,created_at
)
SELECT
  'audit-global-winrate-default-50-20261218','POLICY_ENABLED',
  policy.actor_user_id,policy.actor_role,'GLOBAL',NULL,NULL,policy.version,'{}',
  json_object(
    'id',policy.id,
    'scope',policy.scope,
    'targetUserId',NULL,
    'version',policy.version,
    'targetWinrate',50.00,
    'distributionMode','PROBABILITY',
    'batchSize',NULL,
    'enabled',true,
    'effectiveAt',policy.effective_at,
    'expiresAt',NULL,
    'reason',policy.reason,
    'actorUserId',policy.actor_user_id,
    'actorRole',policy.actor_role,
    'createdAt',policy.created_at
  ),
  policy.reason,policy.effective_at,policy.request_id,policy.created_at
FROM koin_policy_versions AS policy
WHERE policy.id='global-winrate-default-50-20261218'
  AND NOT EXISTS (
    SELECT 1 FROM koin_policy_audit AS audit
    WHERE audit.actor_user_id=policy.actor_user_id
      AND audit.request_id=policy.request_id
  );
