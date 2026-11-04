# Kantong

A budget tracker for students. Log what you spend, give every category a monthly budget, and see how much you can spend per day until the month ends. Save towards goals and export your data to CSV.

**Live demo:** _add your GitHub Pages link here_ (press **Try the demo** to explore with sample data, no account needed)

## Features

- **Pace-aware budget.** The dashboard shows what is left this month, a safe amount per day, and whether you are spending faster than an even pace
- **Budgets by category** with progress bars and alerts when a category is close to or over its limit
- **Six-month trend chart** (hand-built SVG) compared with your total budget
- **Savings goals** with progress and the monthly amount needed to meet a deadline
- **CSV export** for the current month or everything
- **Accounts and cloud storage** with Supabase, so your data is available on any device
- **Demo mode** with seeded sample data, running fully in memory

## How the numbers work

| Value | Calculation |
| --- | --- |
| Total budget | Sum of the category budgets |
| Left to spend | Total budget minus everything spent in the month |
| Safe per day | Left to spend divided by the days remaining, today included |
| Even pace | Total budget multiplied by the share of the month that has passed |
| "Spending faster than planned" | After day 5, when the share of budget used is more than 15 points ahead of the share of the month passed |
| Category alert | "Close" from 80% of a budget, "Over" above 100% |

The logic lives in [`src/lib/finance.js`](src/lib/finance.js) as pure functions, covered by tests in `finance.test.js`.

## Tech stack

React 18, Vite, Supabase (Postgres, Auth, Row Level Security), plain CSS, Vitest and Testing Library, GitHub Actions.

## Architecture notes

- The UI talks to a small data layer (`src/data`) with the same methods in two versions: `supabaseApi.js` for real accounts and `demoApi.js` for the in-memory demo. Swapping them does not touch any component.
- Security is handled by **Row Level Security** in Postgres (see [`supabase/schema.sql`](supabase/schema.sql)): each user can only read and change their own rows. The Supabase anon key is public by design and ends up in the built JavaScript, so RLS is what protects the data. Never use the `service_role` key in this app.

## Getting started

### 1. Create a free Supabase project

1. Sign up at [supabase.com](https://supabase.com) and create a new project.
2. Open the **SQL Editor**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and run it.
3. Open **Project Settings → API** and copy the **Project URL** and the **anon public key**.
4. Optional, for easier testing: in **Authentication**, turn off email confirmation so new accounts can sign in immediately.

> Free Supabase projects are paused after a week of inactivity. If the app shows a loading error after a quiet period, open the Supabase dashboard and restore the project.

### 2. Run locally

```bash
git clone https://github.com/<your-username>/kantong.git
cd kantong
npm install
cp .env.example .env     # then paste your Supabase URL and anon key
npm run dev
```

Other scripts: `npm test`, `npm run build`, `npm run preview`. The demo works even without the `.env` file.

## Deploy to GitHub Pages

1. Push the repo to GitHub.
2. In **Settings → Secrets and variables → Actions**, add two secrets: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. In **Settings → Pages**, set **Source** to **GitHub Actions**.
4. Push to `main`. The workflow in `.github/workflows/deploy.yml` tests, builds and publishes the site.
5. In Supabase, open **Authentication → URL Configuration** and set the **Site URL** to your GitHub Pages address so confirmation emails link to the right place.

## Project structure

```
supabase/schema.sql        Tables and Row Level Security policies
src/
  lib/finance.js           Budget, pace, alert, goal and CSV logic
  lib/finance.test.js      Unit tests for that logic
  data/supabaseApi.js      Real data layer
  data/demoApi.js          In-memory data layer with seeded sample data
  hooks/                   useFinance (state and actions), useSession (auth)
  components/              Hero, budgets, chart, goals, expenses, auth
  App.jsx / App.test.jsx   App shell and UI smoke tests
```

## Ideas for next steps

- Recurring expenses such as rent and subscriptions
- Different budgets per month
- Import expenses from a bank CSV
- Installable PWA with offline entry

## License

Released under the [MIT License](LICENSE).
