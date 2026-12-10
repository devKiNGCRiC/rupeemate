# RupeeMate redesign: "Hisaab" (Indian, professional, not AI-generic)

Date: 2026-12-10 · Status: draft, awaiting approval

## Intent

The current UI (Orbitron/Bungee/Rajdhani fonts, neon cyan/pink/purple, gradient
headings, glow, emoji category icons) reads as AI-generated "synthwave" slop.
Judged as a professional product, the visual layer is the weakest part; the
logic, tests and security are strong. The owner wants an outstanding,
distinctive design with a clear Indian identity, real icons instead of emoji,
and a build that deploys cheaply on Cloudflare's free tier.

Owner's words: Indian touch through the flag's colours (saffron, white, blue,
green) plus red, yellow, orange; cool, unique, professional icons; earning is
optional ("even if I don't earn anything, it's fine").

## Concept

**A modern bahi-khata.** The red cloth ledger Indian shops keep (and open fresh
at Diwali) is the brand idea: warm paper, ink, ruled lines, a red margin rule.
Combined with:
- **Tricolour-inspired roles** (saffron = action, India green = good, navy = ink),
- **Banknote colours for categories** (each category coloured like a rupee note),
- **One guilloche pattern** (the fine line-work on banknotes) used sparingly.

It should feel like a calm Indian fintech product (think CRED/Jupiter restraint),
with craft details a person would notice, not a theme.

## Goals

1. Replace the whole visual layer: fonts, colours, surfaces, icons, page headers,
   charts, empty states, home page, navigation.
2. A small design system (tokens + primitives) so every page is consistent.
3. Professional icon set, no emoji anywhere in the UI.
4. Fix the layout issues found in review: empty right half of /expenses on wide
   screens, empty space in dashboard stat cards, landing page shown inside the
   app sidebar, single-colour category bars.
5. Deployable as static files on Cloudflare (Pages or Workers static assets),
   with the security headers still applied.
6. A small, optional "Support RupeeMate" card (UPI link), hidden unless configured.

## Non-goals (this pass)

- Backend, accounts, sync, recurring automation, receipts.
- Dark mode. Tokens are named by role so a dark theme can be added later, but
  only the light theme is designed and tested now.
- Ads. No ad slot is built; the privacy promise (no tracking, no cookies) stays.
- Changing domain logic or stored data format. `rupeemate_*_v1` keys and backup
  files must keep working unchanged.

## Anti-goals (a failure even if it works)

- Gradients on text, glow, glassmorphism, purple anywhere as a brand colour.
- A literal flag, tricolour stripes as decoration, the Ashoka Chakra, or any
  national emblem (Flag Code / Emblems Act; also kitsch).
- "Festival poster" kitsch: rangoli, mandalas, diyas, paisley everywhere.
- The generic shadcn/Inter look.
- Lower readability of numbers than today, or failing WCAG AA contrast.

## Approaches considered

1. **Restyle in place on a new token system + own primitives (chosen).** Keeps
   all logic, tests and data flow; replaces only presentation. Lowest risk.
2. Rebuild on shadcn/ui. Faster consistency, but its default look is exactly the
   "AI app" look the owner wants to leave. Rejected.
3. Rewrite screens from scratch. Throws away ~4k tested lines for no gain. Rejected.

Owner handed the choice to Claude; Claude picked 1.

## Visual system

### Colour (light theme; builder verifies every text/background pair ≥ 4.5:1, large text/UI ≥ 3:1)

| Role | Name | Starting value | Use |
|---|---|---|---|
| Page background | Kagaz (paper) | `#FAF6EF` | app background |
| Surface | — | `#FFFFFF` | cards |
| Sunken | — | `#F2ECE2` | inputs, tracks, table stripes |
| Line | — | `#E4DBCC` | borders, ledger rules |
| Ink | Navy | `#1A2340` | text, sidebar background, primary icons |
| Ink muted | — | `#5B6178` | secondary text |
| Action | Saffron | `#E8731C` fill with **navy** text, or `#B9520A` with white text, whichever passes AA | primary buttons, active nav, links on hover, focus ring |
| Good | India green | `#13803A` | "on track", money saved, down-vs-last-month |
| Warning | Haldi | `#C98A00` (text may need a darker `#8A5E00`) | "close to limit" |
| Danger | Sindoor | `#C8102E` | "over budget", delete, the ledger margin rule |

Rule kept from today: green / haldi / sindoor mean budget status only. Saffron and
navy are brand. Category colours (below) appear only next to a category.

### Category colours (from rupee banknotes; tuned for AA where used as text)

| Category | Note | Colour family |
|---|---|---|
| Food | ₹200 | bright yellow-orange |
| Transport | ₹50 | fluorescent blue |
| Entertainment | ₹100 | lavender |
| Shopping | ₹2000 | magenta |
| Bills | ₹10 | chocolate brown |
| Health | ₹20 | greenish-yellow → use a teal-leaning shade so it does not read as "good" green |
| Other | ₹500 | stone grey |

Used as: a tinted square behind the category icon (10–15% tint, icon in the full
shade), the category's bar in charts, a small dot in lists.

### Type

- One family, **Anek Latin** (Google Fonts, by Ek Type, Mumbai). It is variable in
  width: semi-condensed bold for headings, normal width for body. Distinctive,
  Indian-made, not the Inter default.
- Numbers: tabular figures (`font-variant-numeric: tabular-nums`). **Builder
  checks** Anek Latin has `tnum`; if not, numbers use **IBM Plex Sans** (has tnum).
- Optional Devanagari accent: a small `हिसाब` eyebrow on the home page only, with
  **Anek Devanagari**. Nowhere else.
- Page headings are plain ink, no gradients, no letter-spaced caps.

### Shape, depth, motion

- Radius 12px cards, 10px inputs/buttons, full-round chips.
- Borders over shadows; one soft shadow for raised items (dialogs, sticky bars).
- Motion: 150–200ms ease-out for hover/press/toasts only; respect
  `prefers-reduced-motion`. Remove glitch, scanline, neon-pulse, holo animations.

### Signature details (use all three, nowhere else)

1. **Ledger rule:** under each page header, a thin double line, the left
   ~3rem in sindoor red (the ledger margin), the rest in Line colour.
2. **Guilloche:** one SVG line pattern (hand-built, no image) at low opacity on
   the dashboard's main "spent this month" card and the home page hero only.
3. **Rupee as a mark:** the logo is a custom ₹ in a rounded square, navy on
   saffron. No lightning bolt.

### Icons

- **Phosphor Icons** (`@phosphor-icons/react`), replacing lucide everywhere, so
  there is one icon voice. Regular weight for UI, duotone for category icons.
- Category → icon (builder confirms names exist in the installed version):
  Food: fork & knife · Transport: bus or car · Entertainment: film slate ·
  Shopping: shopping bag · Bills: lightning or receipt · Health: first-aid kit
  or heartbeat · Other: package.
- `lib/expenses.ts` must stay DOM/React-free: replace `icon` (emoji) and
  `NeonColor`/`NEON_GRADIENTS` with a plain `colorKey`; the icon map lives in a
  component file (e.g. `components/ui/CategoryIcon.tsx`).
- CSV export currently may include emoji via `icon`; builder checks and keeps
  CSV output free of emoji.

## Layout and screens

### Shell

- **Desktop (≥ md):** navy sidebar (ink background, paper text), saffron
  left-bar + tinted row for the active item. Sidebar keeps the live budget
  summary and the "saved only in this browser" note, restyled. Top header
  becomes a slim bar on the content side with page title area and the
  "Add expense" saffron button.
- **Mobile (< md):** replace the slide-out drawer with a **bottom tab bar**:
  Dashboard · Expenses · [＋ Add, raised saffron] · Analytics · More (Budget,
  Categories, Settings, Privacy). Safe-area padding.
- **Home (`/`)** gets its own layout without the sidebar: top bar with logo +
  "Open app", hero, three features, privacy promises, footer. Use a route group
  so the app pages keep the shell. (Builder reads Next 16 route-group docs in
  `node_modules/next/dist/docs/` first, per AGENTS.md.)

```
Desktop dashboard
┌──────────┬───────────────────────────────────────────────────────┐
│ ₹ Rupee  │ Dashboard                          [+ Add expense]    │
│   Mate   │ ══━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  (red margin rule)   │
│          │ ┌─ Spent in December ─────────────┐ ┌ Avg/day ┐┌Last ┐│
│ ▌Dashbrd │ │ ₹2,373        ▼65% vs 1–6 Nov  │ │ ₹396    ││₹26k ││
│  Expenses│ │ ₹12,627 left · ₹485/day        │ │ sparkln ││ bar ││
│  Analytic│ │ ▓▓░░░░░░░░░░  (guilloche bg)   │ └─────────┘└─────┘│
│  Budget  │ └─────────────────────────────────┘                   │
│  Categor │ ┌ By category ────────┐ ┌ Latest expenses ───────────┐│
│  Settings│ │ [▣] Health ₹1,230 52%│ │ [▣] Coffee   Food · 4 Dec ₹209│
│ ┌budget┐ │ │ ▓▓▓▓▓▓ (teal)       │ │ [▣] Wi-Fi    Bills· 3 Dec ₹781│
│ └──────┘ │ └─────────────────────┘ └────────────────────────────┘│
└──────────┴───────────────────────────────────────────────────────┘
```

### Per screen

- **Dashboard:** main card as sketched. Small cards fill their space with
  something useful: average/day gets a 30-day mini bar chart; last month gets a
  this-vs-last comparison bar. Category bars in category colours with icon tiles.
- **Expenses:** at ≥ lg, two columns: add/edit form left (sticky), list right
  with filters on top. Below lg, form on top, list below (as today). List rows:
  icon tile, description, category · date, amount right-aligned in tabular
  numbers. Undo toast restyled.
- **Add/Edit form:** category picker as icon tiles in category colours; Basic /
  Advanced as a segmented control; amount input large with ₹ prefix.
- **Analytics:** 6-month trend bars (navy, current month hatched/"so far"),
  category and payment-method bars, biggest expenses list.
- **Budget:** per-day allowance as the hero number; status chips (green/haldi/
  sindoor) with text labels, never colour alone.
- **Categories:** grid of category cards with icon tile, total, sub-category bars.
- **Settings:** grouped list (Data · Backup · Danger zone). Add the **Support
  RupeeMate** card: UPI deep link `upi://pay?pa=<id>&pn=RupeeMate` + copyable ID,
  read from a single constant in `lib/`; card hidden when the constant is empty.
- **Privacy, Receipts (not available), 404, error:** restyled with the same
  EmptyState component, Phosphor illustration-size icon, no emoji.

### States to cover on every data screen

Loading, empty (no expenses), single expense, many expenses (100+), no budget
set, over budget, storage blocked (session-only warning).

## Cloudflare deployment

- Build as a static export (`output: "export"`), so it runs on Cloudflare's free
  static hosting with no server and no Worker invocations. **Builder confirms**
  every route is static-compatible in Next 16 (read the static-export guide in
  `node_modules/next/dist/docs/`), including `not-found` and `error`.
- `headers()` in `next.config.ts` does not apply to static exports. Move the same
  CSP and security headers to `public/_headers` (Cloudflare's format). Keep one
  source of truth or a test that the two match.
- README gets a short "Deploy to Cloudflare" section.
- Not in scope: custom domain, analytics, ads.

## Earning (decided: optional, no ads)

Only the Support card above in this pass. Later ideas recorded, not built:
one-time "Pro" (sync, recurring, PDF reports) once a backend exists, via
Razorpay; Carbon Ads only if ads are ever wanted (single, non-tracking).

## Constraints

- Next.js 16.5 with breaking changes: read the relevant guide in
  `node_modules/next/dist/docs/` before writing code (AGENTS.md).
- Tailwind CSS 4: tokens go in `@theme` in `app/globals.css`.
- React Compiler is on; keep components compiler-friendly.
- All 42 existing tests must still pass; lint, typecheck and build stay clean in CI.
- No git commits/pushes by the agent; the owner commits.

## Left to the builder

- Exact colour values after contrast checks, and category shade tuning.
- Primitive set and file names (suggested: Button, Card, Stat, Meter, Chip,
  CategoryIcon, SegmentedControl, PageHeader, EmptyState, BottomNav).
- The guilloche SVG and the ₹ logo drawing.
- Whether the mini charts are SVG or divs.

## Done when

- No Orbitron/Rajdhani/Bungee, no `neon-*`/`holo*`/`glass-card` classes, no
  emoji, no lucide imports remain.
- Every page screenshotted at 1440×900 and 390×844 in the states above; README
  screenshots replaced.
- Contrast checked on every token pair in use.
- Static export builds; `_headers` present; app works served from `out/`.
- Tests, lint, typecheck, build pass.
