# Pondo — Budget Tracker

A responsive Next.js budget tracker built for Vercel. It includes local browser persistence for instant demo use, plus a Supabase-ready client and schema for cloud storage.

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
3. Redeploy the app.

The screen currently uses local browser storage as its demo mode. The shared Supabase client lives in [`src/lib/supabase.ts`](./src/lib/supabase.ts), ready to be connected to authentication and the included tables.
