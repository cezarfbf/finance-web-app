# finance-web-app

Frontend for the personal/business finance platform. Talks to the
companion Spring Boot services:

- [`finance-core-service`](https://github.com/cezarfbf/finance-core-service)
  — transactions, accounts, holdings, monthly reports
- [`finance-identity-service`](https://github.com/cezarfbf/finance-identity-service)
  — auth, users (wired but not yet used)

## Stack

- **React 19** + **TypeScript** with **Vite**
- **TailwindCSS v4** (via `@tailwindcss/vite`)
- **React Router v7** for routing
- **TanStack Query v5** + **Axios** for data fetching
- **lucide-react** for icons

## Getting started

```bash
npm install
cp .env.example .env       # adjust if your services run on different ports
npm run dev                # http://localhost:5173
```

## Available scripts

| Script         | Purpose                       |
| -------------- | ----------------------------- |
| `npm run dev`  | Start the Vite dev server     |
| `npm run build`| Type-check and build for prod |
| `npm run lint` | Run ESLint                    |
| `npm run preview` | Serve the production build |

## Project layout

```
src/
  components/
    layout/      Sidebar + AppLayout
    ui/          Card, KpiCard, Badge — small primitives
  lib/
    api/         Axios clients (core + identity) and endpoint wrappers
    utils.ts     cn(), currency / date / percent formatters
  pages/
    Dashboard.tsx              Investments / Net Worth overview (personal)
    Holdings.tsx               Portfolio composition (personal)
    Transactions.tsx           Live GET /transactions from finance-core-service
    Business.tsx               Business area landing — monthly result cards
    BusinessReportDetail.tsx   Monthly KPI cards + transaction table (mirrors relatorio_contabil_*.html)
  data/
    businessReports.ts         Static Q4 2025 dataset (placeholder until backend lands)
  types/         Transaction, Classification, MonthlyReport
  router.tsx     Route table
  main.tsx       App bootstrap (QueryClient + RouterProvider)
```

## Backend contracts

The frontend expects the following endpoints from `finance-core-service`:

| Method | Path                              | Status     |
| ------ | --------------------------------- | ---------- |
| GET    | `/transactions`                   | implemented (stub) |
| GET    | `/reports/monthly?year=YYYY`      | not yet    |
| GET    | `/reports/monthly/{year}/{month}` | not yet    |

The shape consumed by the UI is defined in `src/types/`.

The **Business** area is currently driven by static data in
`src/data/businessReports.ts`, ported from the
`relatorio_contabil_<mes>2025.html` files (Q4 2025). When the backend
exposes the monthly report endpoint, swap the data source — types are
already aligned.

## Authentication

Auth is stubbed: an `Authorization: Bearer <token>` header is added if
`localStorage["auth.token"]` is present. Login wiring against
`finance-identity-service` will be added in a follow-up.

## Pessoal & Empresa (static mode, PWA)

Two contexts, switched in the header, with the same sections (Resumo, Mês,
Agenda, Dados): **Pessoal** (Revolut + Brazil + company card) and **Empresa**
(Vivid company account: result by nature, categories, cash, fiscal agenda).
The monthly close produces one file, `financas_pessoal.json / financas_empresa.json`
(`{ versao: 2, gerado_em, pessoal: {...}, empresa: {...} }`), **imported in the
browser**. Older personal-only files are still accepted:

- `dados_dashboard.json` — monthly totals per category (source of truth)
- `operacoes_consolidadas.csv` — operation-level ledger (optional)
- `pagamentos_recorrentes.csv` — recurring payments agenda (optional)

Data is stored only in the browser's IndexedDB. It is never sent to a
server and never committed (see `.gitignore`). On import the app checks the
pipeline invariants (PT + BR + EMP = despesa, CSV = JSON per month × category).

`VITE_APP_MODE=static` builds a backend-free version: no login, only the
Personal area. That build is safe to host publicly because it contains code
only, and it installs as an app on iPhone/Android ("Add to Home Screen").

```bash
VITE_APP_MODE=static npm run dev     # local, Personal only
VITE_APP_MODE=static npm run build   # static deploy (dist/)
```

### Deploy (Vercel)

- Import the repo in Vercel (framework preset: Vite). `vercel.json` sets the
  build, output (`dist`) and SPA rewrites.
- Environment variable (Production + Preview): `VITE_APP_MODE=static`.
- Production branch: `develop` for now (Settings → Git), `main` later.

### Deploy (Cloudflare Pages)

- Build command: `npm run build` · Output: `dist`
- Environment variable: `VITE_APP_MODE=static`
- `public/_redirects` handles SPA routes.

Monthly update: close the month in the Claude project, then open the app →
**Dados** → import the new files on each device.
