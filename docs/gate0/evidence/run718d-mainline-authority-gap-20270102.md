# G0-R718D — current mainline authority gap against the audit branch

**Review time:** 2027-01-02T17:52+07:00  
**Current main:** `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`  
**Audit branch before this commit:** `8f8ccd548721bdc291c51395d5e0677720aa58b6`  
**PR:** #60, Draft / unmerged

## 1. Mainline commits missing from the audit branch

GitHub compare of current main against the audit branch reports main is 2 commits ahead. The exact missing commits are:

1. `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7` — 1 January authority consolidation for QRIS/Dipay Top Up, 12 symbols and Rp100/Koin.
2. `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab` — explicit restoration of BOS 19 December authority, superseding the 1 January decisions.

The current BOS 19 December authority in this run therefore remains the controlling contract; the audit branch has not yet incorporated the two mainline commits.

## 2. Product-contract test drift

Compared the same test files on current main and the audit branch:

- Main `tests/member-koin-ui.test.mjs` reads `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md` and asserts no Rp/IDR/sample content, exactly four approved symbols, and the disabled Top Up placeholder. The branch copy is older and does not load the current authority file; it has weaker assertions.
- Main `tests/product-contract-reconciliation.test.mjs` reads the current BOS authority and explicitly asserts Top Up disabled, no IDR/Rupiah exchange rate, exactly four symbols, five timeframes, PROBABILITY only and BATCH_QUOTA retired. The branch copy is older and does not include those current authority assertions.
- `src/ui.js` itself is the same blob on main and audit branch, and the authenticated Member Koin route/static cash-boundary audit passed. The drift is in the branch's authority/test baseline, not a newly observed Member UI regression.

## 3. Branch safety

Current branch comparison remains 2 commits behind and 2,877 commits ahead of main, with 300 changed paths. PR #60 is still Draft/unmerged. Its passing CI #53286392040 (440/440) validates the branch's own snapshot, but does not prove that the two current-main authority commits or their stronger product-contract tests are present.

**Decision:** keep PR #60 Draft/unmerged. Before any merge or release, reconcile the two mainline commits and re-run the stronger current-main authority tests on the reconciled branch. No main merge, PR merge, Worker deployment or D1 migration occurred.
