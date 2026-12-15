-- Retire the obsolete MOU/contract document store after legacy MOU routes and UI were removed.
-- Production audit confirmed mou_documents contains zero records.
DROP TABLE IF EXISTS mou_documents;
