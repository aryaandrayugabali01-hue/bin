# Run 638G — Member Arena interaction and disclosure source audit

Timestamp: 2026-12-30T21:43:57+07:00 Asia/Jakarta

## Confirmed current-main behavior

- `src/ui.js:3270`: mobile overlay uses `display:flex; align-items:flex-end`; desktop media query centers it. The Arena preview/confirm panel is bottom-sheet-like on mobile.
- `src/ui.js:5037`: `memberKoinModalHtml()` is the preview state. The `data-koin-preview` click handler at line 5298 only replaces DOM with the preview overlay; no round API or Koin reservation is invoked.
- `src/ui.js:5043`: `memberKoinConfirmHtml()` is the confirm state. NAIK/TURUN replaces the existing overlay with the confirm state; no two overlays are stacked. Batal/close removes the current overlay.
- `src/ui.js:4883`: `submitMemberKoinRound()` uses one idempotency key and sends one `POST /api/koin/rounds`; the only call is the Confirm handler at line 5298.
- `src/ui.js:5102`: Top Up is an inert disabled placeholder “Top Up Segera Hadir” with disabled button “Segera Hadir”; no top-up API handler/path found.

## Disclosure mismatch

- Current main text: “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” The effective winrate/source appears in a separate field.
- Required exact text is not present: “SIMULASI KOIN NON-TUNAI. Hasil ronde mengikuti winrate simulasi yang dikonfigurasi Admin. Winrate efektif untuk akun ini: [nilai]% ([GLOBAL/PER USER]). Market Reference hanya referensi visual, bukan penentu hasil.”
- Active production v89 lacks the exact disclosure and the Market Reference surface.

## Decision

Preview/confirm mechanics and disabled Top Up behavior are source-aligned in current main. Exact disclosure wording and deployed production UI parity remain incomplete. No source code changed in this Gate 0 audit.
