-- Notify the owning User after a successful asset exchange.
-- The event is inserted inside the same D1 batch as wallet and ledger updates.

CREATE TRIGGER IF NOT EXISTS exchange_notification_created
AFTER INSERT ON exchange_trades
BEGIN
  INSERT OR IGNORE INTO user_notifications (
    id,user_id,title,body,type,reference_type,reference_id,dedupe_key
  ) VALUES (
    lower(hex(randomblob(16))),
    NEW.user_id,
    'Penukaran Aset Berhasil',
    'Penukaran ' || NEW.from_asset || ' ke ' || NEW.to_asset ||
      ' berhasil dicatat. Periksa jumlah dan nilai konversi pada riwayat transaksi.',
    'success',
    'EXCHANGE',
    NEW.id,
    'exchange-created:' || NEW.id
  );
END;
