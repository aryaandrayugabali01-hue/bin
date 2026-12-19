# Run 303 Supplement — active ZIP contract reconciliation

**Timestamp:** 2026-12-18T20:46:35+07:00  
**Authority package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad

## Active ZIP findings

- The exact ZIP was reopened and reverified: SHA-256 matches; ZIP integrity PASS; manifest 64/64 payload byte-length and SHA-256 checks PASS.
- Search across all non-archive active package files found no numeric initial Global Winrate (no 50.00% seed / 5000 bp).
- Search across all non-archive active package files found no maximum per-round stake of 50,000 or 100,000 Koin. The README explicitly labels 125,000.00 Koin as a UI/fixture example, not a production allocation, and says provisioning mechanism/amount remain unknown.
- The active package defines GLOBAL as the default scope for all accounts and PER_USER as a targeted override. It does not define a numeric initial Global target. Initial Global percentage is therefore BELUM DIKETAHUI.
- Maximum per-round stake is BELUM DIKETAHUI from the active package. The previous Run 303 note treating 50,000 as a ZIP requirement is corrected by this evidence.

## Current main drift

- Current main HEAD: 7b77dfbf132c60d9cc985a4aca6b522e4ec6076f.
- Main is 32 commits ahead / 0 behind deployed v89 source commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f.
- Main commit 7b77dfbf adds migration 0031 that seeds a 50.00% Global policy when an Admin/Owner exists, and migration 0032 that caps new stakes at 50,000 Koin.
- Neither the 50.00% numeric seed nor the 50,000 stake maximum is specified by the active ZIP. These are unsupported product assumptions and must remain NO-GO until reconciled to the active authority. Migration 0032's cap is not accepted as a ZIP requirement; production's current 100,000 cap is also not confirmed by the ZIP.
- Production D1 remains at 28 applied migrations through 0028; 0031/0032 are not applied. Production triggers still reject BATCH_QUOTA, use legacy .vxc symbols, and enforce 85–95% / 1.85x–1.95x payout rather than the active 0.89–0.95 win-profit factor.
- Current-main Actions #1868 is in progress at capture; no PASS claim is made from the commit message alone.

## Decision and boundary

- Initial Global percentage: BELUM DIKETAHUI.
- Maximum round stake: BELUM DIKETAHUI.
- The 50% seed and 50,000 cap in current main are not accepted as active ZIP requirements.
- No migration, DDL/DML, provisioning, Worker deployment, balance/ledger/round/settlement/user/session mutation, or public/auth page change occurred.
- Gate 0 remains NO-GO.

## Current main CI result

- Main HEAD 7b77dfbf132c60d9cc985a4aca6b522e4ec6076f Actions #1868 / run 50308180117: SUCCESS.
- Source pack PASS; dependency install PASS; full D1 migration history applied to isolated local D1 PASS; npm run check PASS; npm test 404/404 PASS, 0 failures, 0 skipped.
- Production Worker deployment job SKIPPED. This proves the current-main code/migrations are internally testable in local CI; it does not make the 50% seed or 50,000 cap authorized by the active ZIP.
