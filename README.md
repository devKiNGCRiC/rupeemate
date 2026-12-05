# 💰 RupeeMate

**A private, browser-based expense tracker for India.** Log expenses in rupees, set monthly budgets and see where your money goes. No signup, and your data never leaves your browser.

RupeeMate is a learning project by an MCA student, built to practise full-stack development with a real, usable app.

![RupeeMate home page](docs/screenshots/home.png)

---

## 📸 Screenshots

The screenshots below use sample data.

| Dashboard | Expenses |
| --- | --- |
| ![Dashboard: this month's spend compared with the same days of last month, budget left per day, category split and latest expenses](docs/screenshots/dashboard.png) | ![Add expense form in Basic mode, with the date already set to today](docs/screenshots/expenses.png) |
| **Analytics** | **Budget** |
| ![Analytics: summary figures and a 6-month trend where the current month is marked "so far"](docs/screenshots/analytics.png) | ![Budget: how much can still be spent per day, overall and per-category progress, and the limits form](docs/screenshots/budget.png) |
| **Categories** | **Settings** |
| ![Spending per category and sub-category, biggest category first](docs/screenshots/categories.png) | ![Download a spreadsheet or backup file, restore a backup, delete all data](docs/screenshots/settings.png) |

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Dashboard on a phone" width="300">
  <br><em>Mobile layout</em>
</p>

---

## ✅ What works today

| Area | What you can do |
| --- | --- |
| **Expenses** | Add expenses in Basic or Advanced mode (sub-category, payment method, tags, location, notes) with the date set to today, search, filter by category / payment method / date range, sort, **edit**, delete with **undo**. "+ Add expense" in the header works from every page |
| **Dashboard** | This month's spend compared with the same days of last month, budget left and how much you can spend per day, average per day, category breakdown, latest expenses |
| **Analytics** | 6-month trend (the current month is marked "so far"), spend by category and payment method, biggest expenses |
| **Categories** | Totals per category and sub-category, biggest first |
| **Budget** | Overall monthly limit and optional per-category limits, a daily allowance for the rest of the month, and status for each line: on track, close to the limit or over |
| **Settings** | Export to CSV, download / restore a JSON backup, delete all data |
| **Privacy** | See [/privacy](app/privacy/page.tsx): no accounts, no analytics, no cookies |

### Where your data lives

Everything is saved in your browser's `localStorage` (keys `rupeemate_expenses_v1` and `rupeemate_budget_v1`). There is no server database yet, so data is **not** shared between devices, and clearing site data or using a private window deletes it. Use **Settings → Download backup** regularly.

### Not built yet

- **Receipts** (attach / scan) needs file storage and OCR. It is left out of the menu until it works; `/receipts` explains why.
- **Accounts, sync between devices, bill splitting and settlement.** The "Shared with" field is only a note, and amounts are not divided.
- **Recurring expenses** are labelled but not added automatically.

---

## 🛠️ Tech stack

- [Next.js 16.5](https://nextjs.org/) (App Router, Turbopack) with the React Compiler
- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) (strict)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [lucide-react](https://lucide.dev/) icons
- [Vitest](https://vitest.dev/) for unit tests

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
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint
npm run typecheck  # TypeScript, no emit
npm test           # unit tests
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, tests and the build on every push to `main` and every pull request.

---

## 🎨 Design

The synthwave look is kept to one place per page: the holographic logo and page title. Everything else stays calm so the numbers are what you notice.

- **Colour has a meaning.** Cyan is the brand and action colour (links, buttons, the active menu item, chart bars). Green, amber and red are used only for budget status: on track, close to the limit (85% or more) and over. They live in [components/ui/status.ts](components/ui/status.ts).
- **Three fonts, three jobs.** Bungee for the logo and page titles, Orbitron for section headings, Rajdhani for everything else. Money uses the `.num` class: Rajdhani bold with fixed-width digits, so amounts line up.
- **Readable by default.** Labels are in sentence case, text is at least 12 px, buttons are at least 44 px tall, keyboard focus is always visible, and animation stops when the system asks for reduced motion.
- **One menu.** The sidebar (a drawer on phones) is the only navigation. The header holds the logo and the main action, "+ Add expense".

---

## 📁 Project structure

```
app/                  Routes (App Router): /, /expenses, /dashboard, /analytics,
                      /categories, /budget, /settings, /receipts, /privacy
components/           UI: layout shell, form, sidebar, toast, shared cards
  AppDataProvider.tsx   single source of truth for expenses + budget (localStorage)
  ui/status.ts          the green / amber / red budget status styles
lib/
  expenses.ts         types, categories, date maths, aggregation, budget status, parsing, CSV
  local-store.ts      localStorage store for useSyncExternalStore
  download.ts         browser file download helper
tests/                unit tests for lib/
docs/screenshots/     README screenshots
```

Dates are stored as plain `YYYY-MM-DD` strings and compared as local calendar days (never through `toISOString()`, which is UTC and would shift the day for users in India).

---

## 🌐 Deploying

The app is fully static (every route is prerendered) and needs **no environment variables**.

**Vercel (simplest):** import the GitHub repository, keep the defaults (framework: Next.js, build command `npm run build`) and deploy.

Any Node host also works: `npm run build` then `npm run start`.

### Security

Security headers are set for every route in [next.config.ts](next.config.ts):

- **Content-Security-Policy:** scripts, styles, fonts and network requests may only come from the app's own site, so injected code could not send your data anywhere. It does not use nonces: those would force every page to be rendered per request, and these pages are static. Next.js's inline bootstrap scripts need `'unsafe-inline'`; `'unsafe-eval'` is added only in development.
- **Strict-Transport-Security**, **X-Content-Type-Options**, **X-Frame-Options** (no embedding in other sites), **Referrer-Policy**, **Permissions-Policy** (camera, microphone, location, payment and USB off) and **Cross-Origin-Opener-Policy**.

Backups you restore are checked field by field before anything is saved: amounts must be positive and within ₹10 crore, dates must be real, and text is cut to the same lengths the form allows. CSV exports guard against spreadsheet formula injection.

---

## 🗺️ Roadmap

1. Accounts and a database (PostgreSQL + Prisma) so data syncs across devices
2. Bill splitting with settlement between friends
3. Receipt upload and OCR
4. Recurring transactions that add themselves
5. Multi-currency

---

## 📝 License

This project is for educational purposes.

**Developer:** MCA student, India · **Started:** December 6, 2025
