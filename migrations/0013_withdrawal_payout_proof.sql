-- Add optional external payout proof for approved withdrawal requests.
-- Existing approval, balance and ledger workflow remains unchanged.
ALTER TABLE withdrawal_requests ADD COLUMN payout_proof_data_url TEXT;
ALTER TABLE withdrawal_requests ADD COLUMN payout_proof_uploaded_by TEXT;
ALTER TABLE withdrawal_requests ADD COLUMN payout_proof_uploaded_at TEXT;
