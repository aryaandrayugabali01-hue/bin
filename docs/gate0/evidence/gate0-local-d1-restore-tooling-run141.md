# Local D1 restore rehearsal tooling — Run 141

- Checked: 2026-12-13T08:41:57.570+07:00 (Asia/Jakarta); UTC 2026-12-13T01:41:57.570Z.
- Container inspection: Node.js v22.16.0 and npm 10.9.2 available.
- `wrangler`: not installed. `sqlite3` CLI: not installed. No repository worktree, `.git` directory, or `node_modules` present under `/mnt/data`.
- Direct container GitHub DNS/network resolution failed during the Run 141 clone/HTTP attempt. GitHub source/CI was inspected through the connected GitHub integration instead.
- The authorized Cloudflare D1 resource remains the existing production `biner-db`; no separate QA D1 was specified. No new D1, Worker, repo, domain, or account was created.
- A local D1 restore drill cannot be executed in this runtime until an existing repository worktree and Wrangler/local D1 toolchain are available. No production restore was attempted.
- Result: local restore rehearsal **BLOCKED BY ENVIRONMENT**, not by D1 Time Travel availability. Existing current/historical Time Travel bookmarks were retrievable (see `gate0-d1-time-travel-readiness-run141.md`).
- Next: use the existing repo/CI path to establish a synthetic local D1 restore rehearsal without creating Cloudflare resources or touching production.
