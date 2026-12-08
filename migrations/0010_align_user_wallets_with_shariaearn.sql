-- Biner migration 0010
-- Align User wallet assets with the supplied ShariaEarn reference and reverse
-- only the verified, untouched 10,000 USDT registration credit.
PRAGMA foreign_keys = ON;

INSERT OR IGNORE INTO ledger(
  id,user_id,asset,event_type,available_delta,locked_delta,
  reference_type,reference_id,idempotency_key,note
)
SELECT
  'reversal-demo-6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c',
  '6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c',
  'USDT','REGISTRATION_CREDIT_REVERSED',-1000000000000,0,
  'SYSTEM_CORRECTION','dafeec61-fce3-40ba-9eff-100f861b1ceb',
  'remove-unrequested-demo-credit-6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c',
  'Reversal kredit registrasi 10.000 USDT yang tidak terdapat dalam referensi ShariaEarn.'
WHERE
  EXISTS (
    SELECT 1 FROM ledger
    WHERE id='dafeec61-fce3-40ba-9eff-100f861b1ceb'
      AND user_id='6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c'
      AND asset='USDT' AND event_type='DEMO_CREDIT'
      AND available_delta=1000000000000 AND locked_delta=0
  )
  AND (SELECT COUNT(*) FROM ledger WHERE user_id='6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c')=1
  AND EXISTS (
    SELECT 1 FROM wallets
    WHERE user_id='6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c'
      AND asset='USDT' AND available_units=1000000000000 AND locked_units=0
  )
  AND NOT EXISTS (SELECT 1 FROM deposit_requests WHERE user_id='6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c')
  AND NOT EXISTS (SELECT 1 FROM withdrawal_requests WHERE user_id='6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c')
  AND NOT EXISTS (SELECT 1 FROM exchange_trades WHERE user_id='6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c')
  AND NOT EXISTS (SELECT 1 FROM positions WHERE user_id='6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c');

UPDATE wallets
SET available_units=0,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE user_id='6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c'
  AND asset='USDT' AND available_units=1000000000000 AND locked_units=0
  AND EXISTS (
    SELECT 1 FROM ledger
    WHERE id='reversal-demo-6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c'
      AND user_id=wallets.user_id AND event_type='REGISTRATION_CREDIT_REVERSED'
  );

INSERT OR IGNORE INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
SELECT
  'audit-reversal-demo-6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c',NULL,
  'UNREQUESTED_REGISTRATION_CREDIT_REVERSED','USER',
  '6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c',
  '{"asset":"USDT","amount":10000,"reason":"Remove unrequested registration credit using verified source history"}'
WHERE EXISTS (
  SELECT 1 FROM ledger
  WHERE id='reversal-demo-6ae5910c-bf4f-4ac2-897c-8eef8a8ab11c'
    AND event_type='REGISTRATION_CREDIT_REVERSED'
);

INSERT OR IGNORE INTO wallets(user_id,asset,available_units,locked_units)
SELECT id,'HT',0,0 FROM users WHERE role='user';
INSERT OR IGNORE INTO wallets(user_id,asset,available_units,locked_units)
SELECT id,'TEST',0,0 FROM users WHERE role='user';

DELETE FROM wallets
WHERE asset IN ('BNB','SOL','XRP','DOGE')
  AND available_units=0 AND locked_units=0
  AND NOT EXISTS (SELECT 1 FROM ledger WHERE ledger.user_id=wallets.user_id AND ledger.asset=wallets.asset)
  AND NOT EXISTS (SELECT 1 FROM exchange_trades WHERE exchange_trades.user_id=wallets.user_id AND (exchange_trades.from_asset=wallets.asset OR exchange_trades.to_asset=wallets.asset))
  AND NOT EXISTS (SELECT 1 FROM deposit_requests WHERE deposit_requests.user_id=wallets.user_id AND deposit_requests.asset=wallets.asset)
  AND NOT EXISTS (SELECT 1 FROM withdrawal_requests WHERE withdrawal_requests.user_id=wallets.user_id AND withdrawal_requests.asset=wallets.asset)
  AND NOT EXISTS (SELECT 1 FROM positions WHERE positions.user_id=wallets.user_id AND positions.symbol LIKE wallets.asset || '%');
