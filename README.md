# SmartFarm FMIS

SmartFarm is a farm management application for field activity, livestock, harvest, mixed-farming, marketplace, and financial records.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the values from your Supabase project.
4. Start the app with `npm run dev` and open `http://localhost:3000`.

The app reads and writes records through Supabase. Configure the tables and row-level security policies in the Supabase project before using it with real farm data. This repository does not currently include Supabase migrations.

## Project commands

- `npm run dev` starts the development server.
- `npm run build` creates a production build.
- `npm run start` runs the production build.
- `npm run lint` checks the source with ESLint.
- `npx tsc --noEmit` checks TypeScript types.
