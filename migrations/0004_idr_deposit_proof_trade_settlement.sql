-- ShariaEarn-style IDR wallet, bank binding, private deposit proof and admin trade settlement.
-- Additive-only migration. Existing accounts, ledger rows and balances are preserved.
ALTER TABLE users ADD COLUMN bank TEXT;
ALTER TABLE users ADD COLUMN account_number TEXT;
ALTER TABLE users ADD COLUMN account_name TEXT;
ALTER TABLE users ADD COLUMN is_verified INTEGER NOT NULL DEFAULT 0 CHECK (is_verified IN (0,1));

ALTER TABLE deposit_requests ADD COLUMN method TEXT NOT NULL DEFAULT 'BANK_TRANSFER';
ALTER TABLE deposit_requests ADD COLUMN proof_data_url TEXT;

ALTER TABLE positions ADD COLUMN settlement_note TEXT;
ALTER TABLE positions ADD COLUMN settled_by TEXT;
ALTER TABLE positions ADD COLUMN settled_at TEXT;

INSERT OR IGNORE INTO wallets(user_id,asset,available_units,locked_units)
SELECT id,'IDR',0,0 FROM users;
