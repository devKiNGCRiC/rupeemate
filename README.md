# 💰 RupeeMate

**A private, browser-based expense tracker for India.** Log expenses in rupees, set monthly budgets and see where your money goes. No signup, and your data never leaves your browser.

RupeeMate is a learning project by an MCA student, built to practise full-stack development with a real, usable app.

![RupeeMate home page: "Know where every rupee goes." on warm paper with banknote line-work and a sample budget card](docs/screenshots/home.png)

---

## 📸 Screenshots

The screenshots below use sample data.

| Dashboard | Expenses |
| --- | --- |
| ![Dashboard: this month's spend against the same days of last month, budget left per day, a 30-day spend chart, categories in banknote colours and latest expenses](docs/screenshots/dashboard.png) | ![Expenses: the add form on the left with the date set to today and category tiles, the searchable list on the right](docs/screenshots/expenses.png) |
| **Analytics** | **Budget** |
| ![Analytics: summary figures and a 6-month trend where the current month is hatched in saffron and marked "so far"](docs/screenshots/analytics.png) | ![Budget: how much can still be spent per day, overall and per-category progress, and the limits form](docs/screenshots/budget.png) |
| **Categories** | **Settings** |
| ![Spending per category and sub-category, biggest category first](docs/screenshots/categories.png) | ![Download a spreadsheet or backup file, restore a backup, delete all data](docs/screenshots/settings.png) |

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Dashboard on a phone, with the bottom bar and its raised add button" width="300">
  <br><em>Mobile layout</em>
</p>

---

## ✅ What works today

| Area | What you can do |
| --- | --- |
| **Expenses** | Add expenses in Basic or Advanced mode (sub-category, payment method, tags, location, notes) with the date set to today, **Quick add** chips that fill the form from what you log most often, search, filter by category / payment method / date range, sort, **edit**, delete with **undo**. Long lists load 50 at a time. "+ Add expense" in the header works from every page |
| **Dashboard** | This month's spend compared with the same days of last month, budget left and how much you can spend per day, average per day, **insights** (when you will hit your budget at this pace, with fixed bills like rent counted once; the category that changed most since last month), **recurring bills that are due** with one-tap logging, a **backup reminder**, category breakdown, latest expenses |
| **Analytics** | 6-month trend (the current month is marked "so far"), spend by category and payment method, biggest expenses |
| **Categories** | Totals per category and sub-category, biggest first |
| **Budget** | Overall monthly limit and optional per-category limits, a daily allowance for the rest of the month, and status for each line: on track, close to the limit or over |
| **Settings** | Export to CSV, download / restore a JSON backup, add or remove **sample data**, delete all data |
| **Sample data** | New visitors can fill the app with six months of realistic spending ("Try with sample data" on the empty dashboard). A banner shows while it is there, and removing it keeps anything you added yourself |
| **Install & offline** | Installable as an app (web manifest + icons). A service worker keeps every page available without a network; your data is already on the device |
| **Privacy** | See [/privacy](app/%28app%29/privacy/page.tsx): no accounts, no analytics, no cookies |

### Where your data lives

Everything is saved in your browser's `localStorage` (keys `rupeemate_expenses_v1` and `rupeemate_budget_v1`). There is no server database yet, so data is **not** shared between devices, and clearing site data or using a private window deletes it. Use **Settings → Download backup** regularly; the dashboard reminds you when you have 10 or more expenses and no backup in the last 30 days.

### Not built yet

- **Receipts** (attach / scan) needs file storage and OCR. It is left out of the menu until it works; `/receipts` explains why.
- **Accounts, sync between devices, bill splitting and settlement.** The "Shared with" field is only a note, and amounts are not divided.
- **Recurring expenses** are not added on their own: the dashboard lists the ones that are due, and you log each with one tap.

---

## 🛠️ Tech stack

- [Next.js 16.5](https://nextjs.org/) (App Router, Turbopack) with the React Compiler
- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) (strict)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Phosphor Icons](https://phosphoricons.com/) (duotone category icons)
- Fonts: [Anek Latin](https://fonts.google.com/specimen/Anek+Latin) by Ek Type (Mumbai) and IBM Plex Sans for numbers, self-hosted by `next/font`
- Built as a static export (`output: "export"`) for Cloudflare
- [Vitest](https://vitest.dev/) for unit tests, [Playwright](https://playwright.dev/) for end-to-end tests against the static build

---

## 🚀 Getting started

**Prerequisites:** Node.js 20.9 or newer.

```bash
npm install
npm run dev       # http://localhost:3000
```

### Scripts

```bash
npm run dev        # development server with hot reload
npm run build      # static export into out/
npm start          # preview the static build (out/) locally
npm run lint       # ESLint
npm run typecheck  # TypeScript, no emit
npm test           # unit tests
npm run test:e2e   # end-to-end tests (run npm run build first)
```

The end-to-end tests serve `out/` and drive it in a desktop and a phone-sized browser, using the same sample data as the app: adding, editing, deleting and undoing an expense, quick add, search, paging, the phone menu, the backup reminder, every page rendering without errors or sideways scrolling, and opening offline. They need Playwright's Chromium (`npx playwright install chromium`), or set `PW_CHANNEL=msedge` (or `chrome`) to use a browser you already have.

CI (`.github/workflows/ci.yml`) runs lint, typecheck, unit tests, the build and the end-to-end tests on every push to `main` and every pull request.

---

## 🎨 Design

**A modern bahi-khata.** The look comes from the red cloth ledger Indian shops keep: warm paper, navy ink, and a red margin rule under every page title. It borrows colours from India without copying the flag.

- **Colour has a job.** Saffron is the action colour (buttons, active menu item). Navy ink is the text and the sidebar. India green, haldi yellow and sindoor red are used **only** for budget status: on track, close to the limit (85% or more) and over. Status always comes with words, never colour alone ([components/ui/status.ts](components/ui/status.ts)).
- **Categories are coloured like rupee notes:** Food like the ₹200, Transport like the ₹50, Entertainment like the ₹100, Shopping like the ₹2000, Bills like the ₹10, Health in teal (₹20 family) and Other like the ₹500.
- **Banknote line-work** (a guilloche pattern drawn in SVG) appears in two places only: the main dashboard card and the home page.
- **Every colour pair passes WCAG AA.** The tokens live in [app/globals.css](app/globals.css) and are mirrored in [lib/palette.ts](lib/palette.ts); a test checks contrast and that the two stay in sync.
- **Readable by default.** Amounts use tabular figures so they line up, buttons are at least 44 px tall, keyboard focus is always a visible saffron ring, and animation stops when the system asks for reduced motion.
- **Navigation:** a navy sidebar on desktop; on phones a bottom bar with a raised "+" button and a "More" sheet.

---

## 📁 Project structure

```
app/                  Routes (App Router): /, /expenses, /dashboard, /analytics,
                      /categories, /budget, /settings, /receipts, /privacy
components/           UI: layout shell, sidebar, bottom bar, toast
  AppDataProvider.tsx   single source of truth for expenses + budget (localStorage)
  ui/                   design primitives: Button, Card, PageHeader, Stat, Meter, CategoryIcon, ...
  expenses/             expense list, rows and filters
  expense-form/         category picker and advanced fields
  dashboard/            insights, due-now bills, backup reminder
lib/
  expenses.ts         types, categories, date maths, aggregation, budget status, parsing, CSV
  insights.ts         quick-add picks, recurring bills due, budget forecast, biggest change
  demo.ts             sample data (deterministic, removable)
  backup.ts           when to remind about backups (+ backup-store.ts for its dates)
  local-store.ts      localStorage store for useSyncExternalStore
  download.ts         browser file download helper
  palette.ts          design tokens as data (contrast-tested)
  support.ts          optional UPI support link
tests/                unit tests for lib/ and config
e2e/                  Playwright end-to-end tests
public/sw.js          service worker (offline pages)
docs/screenshots/     README screenshots
```

Dates are stored as plain `YYYY-MM-DD` strings and compared as local calendar days (never through `toISOString()`, which is UTC and would shift the day for users in India).

---

## 🌐 Deploying

The app is fully static (every route is prerendered into `out/`) and needs **no environment variables**, so it runs on Cloudflare's free tier with no server.

**Cloudflare (Workers & Pages):**

1. Cloudflare dashboard → **Workers & Pages** → **Create** → connect this GitHub repository.
2. Build command: `npm run build`. Build output directory: `out`. Set the `NODE_VERSION` variable to `22`.
3. Deploy. Every push to `main` deploys again.

Cloudflare reads [public/_headers](public/_headers) and applies the security headers below to every page.

> Build on Linux (Cloudflare's builders or CI). Next.js 16.5 writes the router's prefetch files with the wrong names when the static export is built on Windows; pages still work, but link prefetching misses.

### Security

Security headers are set for every page in [public/_headers](public/_headers) (Next.js `headers()` does not apply to static exports). A test checks them.

- **Content-Security-Policy:** scripts, styles, fonts and network requests may only come from the app's own site, so injected code could not send your data anywhere. It does not use nonces, because the pages are static. Next.js's inline bootstrap scripts need `'unsafe-inline'`.
- **Strict-Transport-Security**, **X-Content-Type-Options**, **X-Frame-Options** (no embedding in other sites), **Referrer-Policy**, **Permissions-Policy** (camera, microphone, location, payment and USB off) and **Cross-Origin-Opener-Policy**.

Backups you restore are checked field by field before anything is saved: amounts must be positive and within ₹10 crore, dates must be real, and text is cut to the same lengths the form allows. CSV exports guard against spreadsheet formula injection.

---

## 🗺️ Roadmap

1. Accounts and a database (PostgreSQL + Prisma) so data syncs across devices
2. Bill splitting with settlement between friends
3. Receipt upload and OCR
4. Hindi interface
5. Multi-currency

---

## 📝 License

This project is for educational purposes.

**Developer:** MCA student, India · **Started:** December 6, 2025
