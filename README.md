# Pondo — Budget Tracker

A responsive Next.js budget tracker built for Vercel. It uses Supabase Authentication and row-level security so each account sees only its own budget data.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. Import that repository in [Vercel](https://vercel.com/new).
3. Vercel detects Next.js automatically; click **Deploy**.

## Connect Supabase

1. Create a Supabase project and run [`supabase/schema.sql`](./supabase/schema.sql) in its SQL editor.
2. In Vercel project settings, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from [`.env.example`](./.env.example).
3. In **Supabase → Authentication → URL Configuration**, set the Site URL to your Vercel deployment URL.
4. Redeploy the app.

There is no demo data. A new account starts at zero and all account data is stored privately in Supabase.
