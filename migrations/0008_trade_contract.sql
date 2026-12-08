-- Biner migration 0008
-- Persist ShariaEarn hands and multiplier trade contract plus market provenance.
ALTER TABLE positions ADD COLUMN hands_units INTEGER NOT NULL DEFAULT 0;
ALTER TABLE positions ADD COLUMN multiplier_x REAL NOT NULL DEFAULT 1;
ALTER TABLE positions ADD COLUMN market_source TEXT NOT NULL DEFAULT '';
ALTER TABLE positions ADD COLUMN market_updated_at TEXT;
