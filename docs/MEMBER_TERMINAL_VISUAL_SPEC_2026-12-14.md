# BINER Member — Terminal Visual Authority

**Status:** Active visual authority for the logged-in Member portal  
**Decision date:** 2026-12-14  
**Scope:** Member pages after successful Member authentication only  
**Reference package:** `BINER_Member_v1.1_ACUAN_FINAL_Gaya_Terminal_2026-12-14.zip`  
**Reference package SHA-256:** `28dad91e0e3d0edc12c4b4bc5be4855b648385560a46db4809706ffde2e6bd45`

## 1. Precedence and scope

The three MT-style terminal screenshots in the reference package are the active visual reference for every logged-in Member page and Member navigation state.

This decision changes presentation only. It does not change authentication, sessions, routes, API contracts, market-data providers, D1 schema, Koin balance, ledger, round duration, amount bounds, outcome engine, winrate, settlement, or security behavior.

The following must retain their current appearance and behavior:
- Public landing and all public content.
- Login, registration, password reset, and all pre-authentication screens.
- Admin Console and Owner Console.

Existing route destinations and Member actions remain available. The hamburger drawer is the primary Member navigation. Existing bottom navigation is hidden only for the authenticated Member portal.

## 2. Visual design tokens

| Token | Value | Use |
|---|---|---|
| Terminal background | `#000000` | Main Member background |
| Terminal surface | `#080808` | Header, drawer and secondary surface |
| Divider | `#2A2A2A` | Row and section separators |
| Chart grid | `#383838` | Chart grid |
| Primary text | `#F2F2F2` | Titles, symbols and main values |
| Secondary text | `#A0A0A0` | Labels, time and metadata |
| Muted text | `#777777` | Secondary metadata |
| Blue | `#438BF0` | Positive values, active underline and focus |
| Red | `#EA4D4B` | Negative values and down direction |
| Teal | `#2CA79A` | Up candles and current-price marker |
| Yellow | `#E7DF59` | Secondary chart indicator |
| Magenta | `#D73578` | Secondary chart indicator |
| Cyan | `#299BD3` | Secondary chart indicator |

Colors are presentation tokens only. Positive/negative meaning must also be conveyed with text, signs, or icons.

## 3. Typography and numbers

Use a condensed sans-serif similar to the reference terminal. Preferred stack: `Roboto Condensed`, then `Arial Narrow`, `Roboto`, `Arial`, sans-serif. The exact font used in the screenshots is **belum diketahui**; no external font dependency may make the page fail. Use tabular numerals for prices, Koin, percentages, times and identifiers.

## 4. Layout rules

- Black full-screen Member surface, compact composition, high contrast and thin gray separators.
- Toolbar at top with hamburger and a concise page-context title. Use only actions that already have working behavior.
- Use the existing hamburger drawer; preserve every existing Member destination.
- Prefer flat rows and aligned columns over cards. Use minimal radius (0–4 px), no decorative gradients, strong shadows, neon glow, oversized icon discs or pill containers.
- Use compact labels and metadata. Primary numbers should be visually dominant.
- Keep the current mobile-first width and responsive behavior.

## 5. Screen-specific patterns

### 5.1 Arena / instrument list

Render instrument choices as flat quote/watchlist rows: compact instrument mark, ticker, status/change metadata on the left, and aligned reference-value columns only when backed by a verified provider. Separate rows with thin dividers. Use blue/red only for source-backed values. Keep existing approved asset catalog; screenshots and examples do not authorize adding symbols.

When price, percentage, timestamp, high/low or volume is unavailable/stale, show a clear unavailable/stale state. Never invent market values or present a static fixture as live data. Selecting an instrument remains a Market Reference selection only; it must not create a trade or mutate Koin.

### 5.2 Market Reference chart

Use a black plotting area, dark dashed grid, right-side value scale and bottom time labels. Down candles are red, up candles teal; secondary indicator lines may use magenta, yellow and cyan. All OHLC, current price, volume and timestamps must come from a verified market-data source. Mark the chart as Market Reference. It must not determine game outcomes or submit trading orders.

If a verified chart series/provider is not available, retain the chart-grid visual with a clearly labelled unavailable state. Do not invent candles or prices.

### 5.3 History, rounds and Koin ledger

Use horizontal text tabs with a blue underline for the active tab. Use flat summary rows with labels on the left and values aligned right. Detail rows use thin separators, concise type/symbol text, timestamps and signed values. Keep only product-native entities such as rounds, Koin and activity. Do not introduce trading concepts such as positions, orders, deals, swap or commission where those entities are not part of the BINER Member product.

Only display metrics supported by the current Member data source. Do not create fixture balances, win rates, round counts or ledger totals in production.

### 5.4 Round direction and confirmation

NAIK uses terminal blue; TURUN uses terminal red. Keep labels and direction icons. Reuse the existing preview/confirmation flow and state. Visual resemblance to Buy/Sell controls does not authorize trading behavior. Preview does not debit or reserve Koin. A round is created only by the existing authorized backend flow.

## 6. Implementation boundary

The visual skin must be scoped to `body.user-portal-active` and Member-only components. Do not change global root design tokens, public-shell styles, auth markup, Admin/Owner styles, shared backend behavior, or route handlers to achieve the visual change.

The current UI entry point is `src/ui.js`. Member render state is identified by `state.user.role === 'user' && state.portal === 'user'`. Current Member view functions and the shared hamburger drawer must retain their route/action semantics.

## 7. Superseded visual guidance

For the authenticated Member portal only, all prior navy/cyan/orange gradients, large rounded cards, neon surfaces, and Member bottom-navigation styling are superseded by this document and the three screenshots in the reference package. Historical mockups remain archival context only and are not active implementation references.

This supersession does not change any product rules, labels, route destinations, data ownership, API behavior or backend acceptance criteria.
