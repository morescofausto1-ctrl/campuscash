# CampusCash

CampusCash is a student-focused finance app designed to help college students manage monthly budgets, recurring expenses, savings goals, and high-cost semester months in one place.

This project is built with `Next.js`, `Supabase`, and server actions. It now supports:

- Email/password sign up and sign in
- User-specific dashboard data
- Editable budget categories
- Recurring monthly expenses
- One-time transaction tracking
- Savings-goal progress
- Semester stress testing
- Spending charts and finance insights

## Stack

- `Next.js 15`
- `React 19`
- `TypeScript`
- `Supabase Auth`
- `Supabase Postgres`

## Local setup

Create a `.env.local` file with:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

Then run the SQL in [supabase/schema.sql](/Users/faustomoresco/Documents/Codex/2026-04-22-what-ai-am-i-on/supabase/schema.sql).

## Run locally

Because this Codex environment needed a local Node workaround, the reliable local command here is:

```bash
./node-v20.20.2-darwin-arm64/bin/node ./node_modules/next/dist/bin/next dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Import that repository into [Vercel](https://vercel.com/).
3. Add these environment variables in Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy.

For a normal GitHub/Vercel environment, Vercel will use the standard scripts from [package.json](/Users/faustomoresco/Documents/Codex/2026-04-22-what-ai-am-i-on/package.json), so you do not need the local standalone Node workaround there.

## Project story

CampusCash is a strong resume project because it shows:

- product thinking for a real student problem
- full-stack auth and persistence
- financial calculations and dashboard logic
- user-focused UI decisions
- deployment-ready web app structure

## Portfolio assets

- Case study draft: [docs/portfolio-case-study.md](/Users/faustomoresco/Documents/Codex/2026-04-22-what-ai-am-i-on/docs/portfolio-case-study.md)
- Resume bullets: [docs/resume-bullets.md](/Users/faustomoresco/Documents/Codex/2026-04-22-what-ai-am-i-on/docs/resume-bullets.md)
