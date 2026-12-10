# RupeeMate "Hisaab" Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace RupeeMate's neon "synthwave" visual layer with a professional, Indian "modern bahi-khata" design, and make the app deployable as static files on Cloudflare.

**Architecture:** Restyle in place. Design tokens live in `app/globals.css` (`@theme`) and are mirrored in `lib/palette.ts` so a test can check contrast and drift. A small set of primitives in `components/ui/` is built first; every page is then rebuilt on them. Domain logic in `lib/expenses.ts` stays DOM-free and only loses its emoji/neon fields. Route groups split the marketing home from the app shell.

**Tech Stack:** Next.js 16.5 (App Router, React Compiler, static export), React 19, TypeScript strict, Tailwind CSS 4, `@phosphor-icons/react` (replaces `lucide-react`), `next/font/google` (Anek Latin, Anek Devanagari, IBM Plex Sans), Vitest.

**Spec:** `docs/superpowers/specs/2026-12-10-indian-redesign-design.md` (read it first; colour table, screen list and "Done when" come from there).

## Global Constraints

- Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (AGENTS.md). Static exports: `node_modules/next/dist/docs/app/guides/static-exports.md`. Route groups: `node_modules/next/dist/docs/app/api-reference/file-conventions/route-groups.md` (find via grep if path differs).
- **No git commits, staging or pushes by the agent.** At the end of each task, list changed files; the owner commits.
- No gradients on text, no glow, no glassmorphism, no purple, no emoji in UI, no flag/tricolour stripes/Ashoka Chakra/national emblem, no rangoli/mandala/diya/paisley.
- Light theme only. Tokens are named by role (`--color-ink`, not `--color-navy`).
- Every text/background token pair in use passes WCAG AA: ≥ 4.5:1 normal text, ≥ 3:1 large text and UI parts.
- Budget-status colours (good / warn / danger) are used only for budget status; category colours only next to a category; saffron and ink are brand.
- Icons: import only from `@phosphor-icons/react/ssr` (works in server and client components, no context). Names use the `Icon` suffix, e.g. `ForkKnifeIcon`. UI icons `weight="regular"`, category icons `weight="duotone"`.
- Numbers use the `.num` class → `font-variant-numeric: tabular-nums` with IBM Plex Sans.
- Stored data and backups (`rupeemate_expenses_v1`, `rupeemate_budget_v1`, JSON backup, CSV) must keep working unchanged. All existing tests keep passing.
- `prefers-reduced-motion: reduce` disables all transitions/animations.
- CI gate after every task: `npm run lint && npm run typecheck && npm test && npm run build` all pass.

## Review Focus

1. **Huge amounts and long text** (₹10,00,00,000; 200-char description): stat cards and list rows must wrap or truncate, never overflow horizontally at 390px. → visual check in Task 11 with seeded data; `truncate`/`min-w-0` required in Task 6/7 rows.
2. **Old saved data with an unknown category name** (e.g. "Travel" from an imported backup): must render with the "Other" icon and colour, not crash. → test in Task 2.
3. **Storage blocked** (private window): the session-only warning must stay visible in the new shell. → Task 4 keeps the existing `saved === false` toast path; Task 11 checks it in the browser.
4. **Keyboard use of the mobile "More" sheet and bottom bar:** Tab reaches every item, Escape closes the sheet, focus returns to the More button. → Task 4 Step 4.
5. **Static export with client-only data:** first paint shows the loading state, never a flash of the empty state for a user who has data. → Task 10 verifies on the served `out/` build.

---

### Task 1: Tokens, fonts and icon library

**Files:**
- Create: `lib/palette.ts`, `tests/palette.test.ts`
- Modify: `app/globals.css` (full rewrite), `app/layout.tsx`, `package.json`

**Interfaces:**
- Produces: `PALETTE` (role → hex), `CATEGORY_COLORS` (`CategoryColorKey` → `{ fg: string; tint: string }`), `type CategoryColorKey = "food" | "transport" | "entertainment" | "shopping" | "bills" | "health" | "other"`, `contrastRatio(a: string, b: string): number`.
- Produces CSS: Tailwind colour utilities `bg-paper`, `bg-surface`, `bg-sunken`, `border-line`, `text-ink`, `text-ink-muted`, `bg-saffron`, `text-on-saffron`, `text-good`, `bg-good`, `text-warn`, `bg-warn`, `text-danger`, `bg-danger`, `bg-cat-<key>`, `text-cat-<key>`, `bg-cat-<key>-tint`; font utilities `font-sans` (Anek Latin), `font-display` (Anek Latin, `font-stretch: 87.5%`), `font-deva` (Anek Devanagari); class `.num`.

- [ ] **Step 1: Write failing tests** in `tests/palette.test.ts`:
  - `contrastRatio("#000000", "#ffffff")` ≈ 21 (toBeCloseTo, 1); `contrastRatio("#777777", "#ffffff")` ≈ 4.48 (toBeCloseTo, 1).
  - `it("text pairs pass AA")`: for each `[fg, bg]` in `[[ink, paper], [ink, surface], [inkMuted, paper], [inkMuted, surface], [onSaffron, saffron], [good, surface], [warnText, surface], [danger, surface]]` expect ratio ≥ 4.5.
  - `it("category colours pass 3:1 on their tint and on surface")` for every key in `CATEGORY_COLORS`.
  - `it("globals.css matches palette")`: read `app/globals.css` with `fs`, and for every `PALETTE` role assert the CSS contains `--color-<kebab-role>: <hex>` (case-insensitive).
- [ ] **Step 2:** `npm test -- palette` → FAIL (module not found).
- [ ] **Step 3: Implement `lib/palette.ts`.** Start from the spec's values: paper `#FAF6EF`, surface `#FFFFFF`, sunken `#F2ECE2`, line `#E4DBCC`, ink `#1A2340`, inkMuted `#5B6178`, saffron `#E8731C`, onSaffron = ink (`#1A2340`) unless white passes on a darker saffron, good `#13803A`, warn `#C98A00`, warnText `#8A5E00`, danger `#C8102E`. Category families per spec table (₹200 yellow-orange, ₹50 fluorescent blue, ₹100 lavender, ₹2000 magenta, ₹10 chocolate, ₹20 → teal-leaning, ₹500 stone grey); tune each `fg` until the tests pass; `tint` = `fg` at ~12% over white, as hex. `contrastRatio` uses WCAG relative luminance.
- [ ] **Step 4: Rewrite `app/globals.css`:** `@import "tailwindcss"`; keep the `--breakpoint-xs: 30rem` theme entry; `@theme` with every palette role and category colour as `--color-*`, fonts `--font-sans`, `--font-display`, `--font-deva` pointing at the next/font CSS variables; radius `--radius-card: 12px`, `--radius-control: 10px`. Base: `body` = paper bg, ink text, `font-sans`; focus-visible ring 2px saffron with 2px offset on all interactive elements; `.num` (IBM Plex Sans + tabular-nums); `@media (prefers-reduced-motion: reduce)` removes transitions/animations; one `@keyframes toast-in` (150ms). Delete every neon/holo/glass/glitch/scanline/synthwave rule.
- [ ] **Step 5: Fonts in `app/layout.tsx`:** load `Anek_Latin` (variable, axes `["wdth"]`, subsets `latin`, variable `--font-anek`), `IBM_Plex_Sans` (weights 400/500/600, variable `--font-plex`). Remove Orbitron/Rajdhani/Bungee. `viewport.themeColor` = paper hex, `colorScheme: "light"`. (Anek Devanagari is loaded only in Task 5's home layout.)
- [ ] **Step 6:** `npm install @phosphor-icons/react` (keep `lucide-react` until Task 9 removes the last import).
- [ ] **Step 7:** `npm test` → all pass (42 old + new). `npm run build` passes (pages will look unstyled; expected until later tasks).
- [ ] **Step 8:** List changed files for the owner; no commit.

### Task 2: Category data without emoji/neon + CategoryIcon

**Files:**
- Modify: `lib/expenses.ts:34-75`, `tests/expenses.test.ts`
- Create: `components/ui/CategoryIcon.tsx`

**Interfaces:**
- Consumes: `CategoryColorKey` from `lib/palette.ts`.
- Produces: `interface CategoryDef { name: string; colorKey: CategoryColorKey; subCategories: string[] }` (fields `icon`, `color` removed); `NeonColor` and `NEON_GRADIENTS` deleted; `categoryMeta(name)` unchanged signature, unknown names → `Other`.
- Produces: `<CategoryIcon category={string} size?: "sm" | "md" | "lg" />` — a rounded tile (`bg-cat-<key>-tint`) with the duotone icon in `text-cat-<key>`; `aria-hidden`; sizes 32/40/48px. Icon map: Food `ForkKnifeIcon`, Transport `BusIcon`, Entertainment `FilmSlateIcon`, Shopping `ShoppingBagIcon`, Bills `LightningIcon`, Health `FirstAidKitIcon`, Other `PackageIcon`.
- Produces: `categoryColorVar(name: string): string` in `CategoryIcon.tsx` → `"var(--color-cat-<key>)"`, for bar fills.

- [ ] **Step 1: Failing tests** in `tests/expenses.test.ts`: `categoryMeta("Food").colorKey === "food"`; `categoryMeta("Travel").name === "Other"` and `.colorKey === "other"`; every `CATEGORIES` entry has a distinct `colorKey`; `expensesToCsv` output for an expense in each category contains no character in the emoji range (`/\p{Extended_Pictographic}/u` does not match).
- [ ] **Step 2:** `npm test -- expenses` → FAIL.
- [ ] **Step 3:** Change `CategoryDef`/`CATEGORIES` in `lib/expenses.ts`; delete `NeonColor`, `NEON_GRADIENTS`. Create `components/ui/CategoryIcon.tsx`. Replace every `.icon` usage listed by `grep -rn "\.icon" app components` with `<CategoryIcon>` (labels become plain text names); keep layout changes minimal here — pages are restyled later.
- [ ] **Step 4:** `npm test && npm run typecheck` → PASS.
- [ ] **Step 5:** List changed files; no commit.

### Task 3: UI primitives

**Files:**
- Create in `components/ui/`: `Button.tsx`, `Card.tsx`, `PageHeader.tsx`, `Stat.tsx`, `Meter.tsx`, `StatusChip.tsx`, `SegmentedControl.tsx`, `Guilloche.tsx`, `Logo.tsx`
- Modify: `components/ui/BarList.tsx`, `components/ui/status.ts`, `components/EmptyState.tsx`, `lib/expenses.ts` (one helper), `tests/expenses.test.ts`

**Interfaces:**
- `Button`: props `variant: "primary" | "secondary" | "ghost" | "danger"`, `size?: "md" | "lg"`, plus native button props; `ButtonLink` same variants for `next/link`. Primary = saffron bg + `text-on-saffron`; min height 44px.
- `Card`: `{ as?: "section" | "div" | "article"; padded?: boolean; className?: string; children }` — surface bg, `border-line`, `rounded-[--radius-card]`.
- `PageHeader`: `{ title: string; description?: string; action?: ReactNode }` — `h1` in `font-display` ink, semibold, no caps; below it the **ledger rule**: two 1px lines 3px apart, first 3rem `bg-danger`, rest `bg-line`.
- `Stat`: `{ label: string; value: string; hint?: ReactNode; size?: "md" | "xl" }` — value uses `.num`, `xl` = text-5xl, wraps with `break-words`.
- `Meter`: `{ value: number /*0..1 or more*/; status: BudgetStatus; label: string }` — role `progressbar`, `aria-valuenow` = `meterPercent(value)`.
- `StatusChip`: `{ status: BudgetStatus }` — dot + text label from `STATUS_STYLES` (never colour alone).
- `SegmentedControl<T extends string>`: `{ options: { value: T; label: string; icon?: ReactNode }[]; value: T; onChange(v: T): void; label: string }` — `role="radiogroup"`, arrow keys move selection.
- `Guilloche`: `{ className?: string }` — inline SVG of overlapping sine/rosette strokes in `currentColor`, `aria-hidden`, intended at `opacity-[0.07]` in ink.
- `Logo`: `{ showWord?: boolean }` — rounded square, saffron fill, custom-drawn ₹ path in ink; wordmark "RupeeMate" in `font-display`.
- `BarList` item gains `color?: string` (CSS colour; default `var(--color-ink)`); track `bg-sunken`.
- `STATUS_STYLES` re-mapped to `text-good/bg-good`, `text-warn/bg-warn` (text uses warnText), `text-danger/bg-danger`, none/unused → `text-ink-muted`/`bg-ink`.
- `lib/expenses.ts`: `meterPercent(value: number): number` → `Math.min(100, Math.max(0, Math.round(value * 100)))`, NaN → 0.
- `EmptyState`: `{ icon: Icon (phosphor component); title; text; action?: ReactNode }` — 56px icon in a sunken circle, no emoji.

- [ ] **Step 1: Failing tests:** `meterPercent(0.5) === 50`, `meterPercent(1.4) === 100`, `meterPercent(-1) === 0`, `meterPercent(NaN) === 0`.
- [ ] **Step 2:** `npm test -- expenses` → FAIL.
- [ ] **Step 3:** Implement `meterPercent` and all primitives above.
- [ ] **Step 4:** `npm test && npm run lint && npm run typecheck` → PASS.
- [ ] **Step 5:** List changed files; no commit.

### Task 4: App shell — route groups, navy sidebar, header, mobile bottom bar

**Files:**
- Move: `app/{dashboard,expenses,analytics,categories,budget,settings,privacy,receipts}/` → `app/(app)/…` (keep each folder's `layout.tsx`/`page.tsx`)
- Create: `app/(app)/layout.tsx`, `components/BottomNav.tsx`, `components/MoreSheet.tsx`
- Modify: `app/layout.tsx` (remove `AppLayout`; keep `AppDataProvider`), `components/AppLayout.tsx`, `components/Sidebar.tsx`, `components/Header.tsx`, `components/Footer.tsx`, `components/TopLoadingBar.tsx`, `components/Toast.tsx`, `components/PageShell.tsx`

**Interfaces:**
- Consumes: `Logo`, `Button`/`ButtonLink`, `Meter`, `StatusChip` (Task 3); `useAppData()`.
- Produces: `app/(app)/layout.tsx` renders `<AppLayout>{children}</AppLayout>`; `PageShell` becomes `{ title; description?; action?; children }` and renders `PageHeader` + `max-w-6xl` content.
- Nav items (one array exported from `components/nav.ts`: `NAV_ITEMS: { href; label; icon }[]`): Dashboard `SquaresFourIcon`, Expenses `ReceiptIcon`, Analytics `ChartBarIcon`, Budget `TargetIcon`, Categories `TagIcon`, Settings `GearSixIcon`. Home is reached via the Logo.

- [ ] **Step 1:** Read the route-groups doc; move folders; `npm run build` → same routes listed as before (`/dashboard`, `/expenses`, …).
- [ ] **Step 2: Desktop (≥ md):** Sidebar = `bg-ink` full height, paper-coloured text at 80% (verify AA on ink), Logo at top (replaces the header logo), active item = saffron 3px left bar + `bg-white/8` + full-opacity text; bottom: budget summary card (Meter + StatusChip + `formatINR(spent) of formatINR(limit)`) and "Saved only in this browser · Back up" note. Header = slim content-side bar, sticky, paper bg with bottom `border-line`, right side `ButtonLink primary` "Add expense" → `/expenses#add-expense`. Remove the drawer/hamburger.
- [ ] **Step 3: Mobile (< md):** no sidebar. `BottomNav` fixed bottom, surface bg, top `border-line`, `pb-[env(safe-area-inset-bottom)]`: Dashboard · Expenses · center raised 56px saffron circle "Add" (`PlusIcon`, `aria-label="Add expense"`) · Analytics · More. Content gets bottom padding so nothing hides behind it. Mobile top bar shows Logo + page context only.
- [ ] **Step 4: `MoreSheet`:** bottom sheet listing Budget, Categories, Settings, Privacy + the budget summary; opens from More; `role="dialog"` `aria-modal`, focus moves to first item, Tab is trapped, Escape and backdrop close it, focus returns to More. Verify by keyboard in the browser.
- [ ] **Step 5:** Toast restyled: surface card, left 3px bar in good/danger/ink by type, `toast-in` animation; above BottomNav on mobile. TopLoadingBar = 2px saffron. Footer = small ink-muted text row (Privacy link, "Made in India" text, version).
- [ ] **Step 6:** CI gate passes; run `npm run dev`, check `/dashboard` at 1440×900 and 390×844.
- [ ] **Step 7:** List changed files; no commit.

### Task 5: Home page (marketing layout)

**Files:**
- Create: `app/(marketing)/layout.tsx`, move `app/page.tsx` → `app/(marketing)/page.tsx`
- Modify: `app/(marketing)/page.tsx`

**Interfaces:**
- Consumes: `Logo`, `ButtonLink`, `Card`, `Guilloche`.
- `(marketing)/layout.tsx` loads `Anek_Devanagari` (subset `devanagari`, variable `--font-anek-deva`) and renders top bar (Logo + `ButtonLink secondary` "Open app" → `/dashboard`) and Footer; no sidebar, no BottomNav.

- [ ] **Step 1:** Hero on paper with `Guilloche` behind it at 7% ink: eyebrow `हिसाब` in `font-deva` saffron-dark + " · An expense tracker made for India"; h1 in `font-display` ink: "Know where every rupee goes." (exact copy); sub copy kept from the current page; buttons: primary "Add your first expense" → `/expenses#add-expense`, secondary "Open dashboard".
- [ ] **Step 2:** A static product preview: a `Card` showing a sample "Spent in December ₹2,373 · ₹485/day left" with a Meter and three category rows using `CategoryIcon` (hard-coded sample, labelled "Example").
- [ ] **Step 3:** Three feature cards (icons `PencilSimpleLineIcon`, `TargetIcon`, `ChartPieSliceIcon`) and the three privacy promises (`HardDrivesIcon`, `UserCircleMinusIcon`, `DownloadSimpleIcon`) with current copy.
- [ ] **Step 4:** CI gate; check `/` at both sizes.
- [ ] **Step 5:** List changed files; no commit.

### Task 6: Dashboard

**Files:**
- Modify: `app/(app)/dashboard/page.tsx`, `lib/expenses.ts`, `tests/expenses.test.ts`
- Create: `components/charts/MiniBars.tsx`

**Interfaces:**
- Produces `dailyTotals(expenses: Expense[], days: number, now: Date = new Date()): { date: string; amount: number }[]` — oldest first, length `days`, ends at today (local), zero-filled.
- `MiniBars`: `{ values: number[]; highlightLast?: boolean; label: string }` — inline SVG bars, ink at 25%, last bar saffron when highlighted, `role="img"` with `aria-label`.

- [ ] **Step 1: Failing tests:** with `now = new Date(2026, 11, 6)` and expenses on 2026-12-06 (₹100, ₹50) and 2026-12-04 (₹30): `dailyTotals(x, 3, now)` equals `[{date:"2026-12-04",amount:30},{date:"2026-12-05",amount:0},{date:"2026-12-06",amount:150}]`; an expense on 2026-11-01 is excluded; across month boundary `dailyTotals(x, 7, new Date(2026, 11, 2))` starts at `"2026-11-26"`.
- [ ] **Step 2:** FAIL → implement → PASS.
- [ ] **Step 3:** Page: `PageShell title="Dashboard"`. Row 1: hero `Card` (col-span 2) with `Guilloche` corner, `Stat size="xl"` "Spent in {month}", change-vs-last-month line (down = good + `ArrowDownRightIcon`, up = warn + `ArrowUpRightIcon`), then Meter + "₹X left · ₹Y/day". Card 2: average/day `Stat` + `MiniBars` of `dailyTotals(…, 30)`. Card 3: last month `Stat` + two horizontal bars "this month so far" vs "last month same days". Row 2: "By category" `BarList` with `CategoryIcon size="sm"` labels and `color={categoryColorVar(name)}`; "Latest expenses" list rows: `CategoryIcon`, description (truncate), "Category · date" muted, amount `.num` right. Empty state via `EmptyState` (`ChartBarIcon`).
- [ ] **Step 4:** CI gate; browser check with sample data, empty data, no budget, over budget.
- [ ] **Step 5:** List changed files; no commit.

### Task 7: Expenses page and form (split the two 600-line files)

**Files:**
- Modify: `app/(app)/expenses/page.tsx`, `components/ExpenseForm.tsx`
- Create: `components/expenses/ExpenseFilters.tsx`, `components/expenses/ExpenseRow.tsx`, `components/expenses/ExpenseList.tsx`, `components/expense-form/CategoryPicker.tsx`, `components/expense-form/AdvancedFields.tsx`

**Interfaces:**
- No behaviour change: add, edit, delete with undo, search, filters, sort, import/export and the `#add-expense` anchor keep working exactly as today. Move state and handlers verbatim; only markup/styling changes. Each resulting file ≤ ~250 lines.
- `ExpenseRow`: `{ expense: Expense; onEdit(): void; onDelete(): void }` — `CategoryIcon`, description (`min-w-0 truncate`), muted meta line (category · sub-category · payment · date), amount `.num`; actions as icon `Button ghost` (`PencilSimpleIcon`, `TrashIcon`) with `aria-label`s.
- `CategoryPicker`: `{ value: string; onChange(name: string): void }` — `role="radiogroup"` of tiles with `CategoryIcon size="md"` + name; selected tile = `border-2` in that category's colour + tint background.
- Basic/Advanced uses `SegmentedControl`.

- [ ] **Step 1:** Extract components without visual change; `npm test && npm run typecheck`; manually add, edit, delete, undo → all work.
- [ ] **Step 2:** Restyle. Layout ≥ lg: `grid-cols-[minmax(0,420px)_1fr]`, form card left `sticky top-20`, list right with filters bar on top. < lg: stacked. Amount input 48px tall, ₹ prefix, `.num`, `inputMode="decimal"`.
- [ ] **Step 3:** CI gate; browser check: 0, 1 and 120 expenses; 200-char description at 390px; ₹10,00,00,000 amount.
- [ ] **Step 4:** List changed files; no commit.

### Task 8: Analytics, Categories, Budget

**Files:**
- Modify: `app/(app)/analytics/page.tsx`, `app/(app)/categories/page.tsx`, `app/(app)/budget/page.tsx`

**Interfaces:** Consumes primitives, `CategoryIcon`, `categoryColorVar`, `MiniBars` is not used here.

- [ ] **Step 1: Analytics:** summary `Stat` row; 6-month trend as vertical bars (ink; current month with diagonal hatch pattern + "so far" label); category `BarList` in category colours; payment-method `BarList` in ink; biggest expenses using `ExpenseRow`-like read-only rows.
- [ ] **Step 2: Categories:** responsive grid of `Card`s: `CategoryIcon size="lg"`, name, total `.num`, share; sub-category `BarList` in that category's colour.
- [ ] **Step 3: Budget:** hero `Card` with "You can spend ₹Y per day" (`Stat xl`), days left, overall `Meter` + `StatusChip`; per-category rows with `CategoryIcon`, `Meter`, `StatusChip`; limits form below with ₹-prefixed `.num` inputs.
- [ ] **Step 4:** CI gate; browser check incl. no budget, near (≥ 85%), over.
- [ ] **Step 5:** List changed files; no commit.

### Task 9: Settings + Support card, Privacy, Receipts, 404, error; remove lucide

**Files:**
- Create: `lib/support.ts`, `tests/support.test.ts`, `components/SupportCard.tsx`
- Modify: `app/(app)/settings/page.tsx`, `app/(app)/privacy/page.tsx`, `app/(app)/receipts/page.tsx`, `app/not-found.tsx`, `app/error.tsx`, `package.json`

**Interfaces:**
- `lib/support.ts`: `export const SUPPORT_UPI_ID = ""` (owner fills in), `buildUpiLink(upiId: string, payeeName: string): string | null`.
- `SupportCard`: renders nothing when `buildUpiLink(SUPPORT_UPI_ID, "RupeeMate")` is null; otherwise a `Card` with `HeartIcon`, one line of copy ("RupeeMate is free and has no ads. If it helps you, you can support it."), `ButtonLink` "Pay with UPI" to the link, and the ID with a copy button (`CopyIcon`, toast "UPI ID copied").

- [ ] **Step 1: Failing tests:** `buildUpiLink("", "RupeeMate") === null`; `buildUpiLink("   ", "x") === null`; `buildUpiLink("king@upi", "RupeeMate") === "upi://pay?pa=king%40upi&pn=RupeeMate&cu=INR"`; `buildUpiLink("bad id", "x") === null` (must match `/^[\w.\-]{2,256}@[a-zA-Z]{2,64}$/`).
- [ ] **Step 2:** FAIL → implement → PASS.
- [ ] **Step 3:** Settings grouped as `Card` sections: "Your data" (where it lives), "Backup" (CSV, JSON download, restore), "Support" (`SupportCard`), "Danger zone" (delete all, `Button danger`, existing confirm flow). Privacy, Receipts ("Not available yet", `ReceiptIcon`), 404 (`CompassIcon`), error (`WarningCircleIcon`) via `EmptyState`/`PageShell`.
- [ ] **Step 4:** `grep -rn "lucide-react" app components` → no matches; `npm uninstall lucide-react`; CI gate passes.
- [ ] **Step 5:** List changed files; no commit.

### Task 10: Cloudflare static export

**Files:**
- Modify: `next.config.ts`, `README.md`, `.gitignore` (add `/out`)
- Create: `public/_headers`, `tests/headers.test.ts`

**Interfaces:** none.

- [ ] **Step 1: Failing test** `tests/headers.test.ts`: read `public/_headers`; first non-empty line is `/*`; it contains lines for `Content-Security-Policy`, `Strict-Transport-Security: max-age=63072000; includeSubDomains`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`; the CSP includes `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `upgrade-insecure-requests`, and does **not** include `unsafe-eval`.
- [ ] **Step 2:** FAIL → write `public/_headers` with the production values from the current `next.config.ts` → PASS.
- [ ] **Step 3:** `next.config.ts`: `output: "export"`, keep `reactCompiler` and `poweredByHeader: false`; remove `headers()` (unsupported with export per the static-exports doc) and replace its comment with a pointer to `public/_headers`. If any `next/image` is used, set `images.unoptimized: true`.
- [ ] **Step 4:** `npm run build` → `out/` contains `index.html`, `dashboard.html` (or `dashboard/index.html`), `_headers`, `404.html`. Serve with `npx serve out` and click through every page; with saved data, first paint shows the loading state, not the empty state (Review Focus 5).
- [ ] **Step 5:** README "Deploy to Cloudflare" section: Cloudflare dashboard → Workers & Pages → connect GitHub repo; build command `npm run build`; output directory `out`; Node 22; `_headers` applies security headers. Remove the claim that headers come from `next.config.ts`.
- [ ] **Step 6:** CI gate; list changed files; no commit.

### Task 11: Final verification and screenshots

**Files:** Modify: `docs/screenshots/*.png`, `README.md`

- [ ] **Step 1: Leftover sweep** — each must return nothing: `grep -rniE "orbitron|rajdhani|bungee|neon|holo|glass-card|glitch|scanline|cyan-|purple|lucide" app components lib`; `grep -rnP "\p{Extended_Pictographic}" app components lib`.
- [ ] **Step 2:** Seed sample data (≈70 expenses over 3 months, budget ₹15,000 with two category limits, one near and one over). Check every page at 1440×900 and 390×844 in: loading, empty, one expense, 120 expenses, no budget, over budget, storage blocked (DevTools → block site data), huge amount, 200-char description, imported backup with category "Travel". Fix anything that overflows or fails.
- [ ] **Step 3:** Keyboard pass: Tab through every page, visible saffron focus ring everywhere, MoreSheet Escape/focus return, SegmentedControl arrows.
- [ ] **Step 4:** Replace `docs/screenshots/` (home, dashboard, expenses, analytics, budget, categories, settings at 1440×900; mobile dashboard at 390×844) and update README tech stack (Phosphor, Anek Latin, static export) and alt texts.
- [ ] **Step 5:** `npm run lint && npm run typecheck && npm test && npm run build` → all pass; report results and the full changed-file list to the owner for committing.
