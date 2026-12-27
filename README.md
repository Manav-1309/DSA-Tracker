# DSA Tracker

A personal problem sheet with Google sign-in, per-account progress, notes, and activity.

1. Run `npm ci`.
2. Copy `env.example` to `.env.local` and use the DSA Tracker Supabase URL and publishable key.
3. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

The Supabase migration is in `supabase/migrations`. The Google provider must allow `http://localhost:3000/auth/callback` in Supabase. Keep the Google client secret in the Supabase dashboard.

Run `npm test`, `npm run lint`, and `npm run build` before committing.
