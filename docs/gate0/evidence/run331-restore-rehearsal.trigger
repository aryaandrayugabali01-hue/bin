BINER Gate 0 restore rehearsal for exact QA candidate commit. Production D1 export is read-only; all restore and candidate migrations run on an isolated local D1 clone.

Second rehearsal: exact candidate SHA after Cloudflare token scope hardening. Export remains remote read-only; migrations/tests remain local-only.

Third rehearsal: exact candidate commit after updating workflow contract tests and token scoping.

Fourth rehearsal: allow the QA pull request to run the exact-snapshot restore on its own head SHA.

Final rehearsal after correcting exact candidate and branch assertion regexes.

Token exposure regression assertion tightened to job scope.
