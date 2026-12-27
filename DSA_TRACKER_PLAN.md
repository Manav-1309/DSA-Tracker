# DSA Tracker: build brief for Codex

## How to work
Build one phase at a time. Before each phase, give a short plan and name the skills and tools you will use. After each phase, run it, check "Done when", summarise the changes, add a few lines to `AGENT_LOG.md` (skills and tools used, what failed, what you fixed) and wait for my OK.

## Goal
A personal DSA tracker for one specific problem sheet, for one user, built to explore what coding agents can do. Keep it simple. Build only what is listed here.

## Stack
- Next.js (App Router) + TypeScript, React 19+
- UI components: Astryx (`@astryxdesign/core`, neutral theme) with its Next.js + Tailwind bridge. Do not add a second component system.
- Supabase Auth (Google) + Postgres, using `@supabase/ssr`
- `react-icons` (`SiLeetcode`, `FaYoutube`)
- GSAP with `@gsap/react`
- Vercel later

Follow the current official docs for Next.js, Supabase and Astryx.

## Architecture
```
data/problems.json (static, in repo)
          |
Browser <-> Next.js <-> Supabase (Google Auth, progress table with RLS)
                |
              Google OAuth
```

## Data
If `data/problems.json` already exists, **keep it and do not overwrite it** with the root `problems.json`. **Do not invent or rewrite links or video IDs.** The original extract had 269 problems; the running app now shows 333. Compute all totals from the data, never hardcode them.

| Field | Meaning |
|---|---|
| `id`, `order`, `title`, `topic`, `sources`, `note` | identity and grouping |
| `difficulty` | Easy / Medium / Hard |
| `difficultySource` | `leetcode`, `striver` or `estimate` |
| `leetcodeUrl` | may be null |
| `leetcodeMatch` | `exact`, `equivalent`, `similar` or null |
| `leetcodePremium` | true if LeetCode needs a subscription |
| `youtubeUrl`, `youtubeSource` | `sheet`, `striver` or null |
| `neetcodeUrl`, `striverUrl` | may be null |

## Database (save as a migration)
```sql
create table public.progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  problem_id text not null,
  solved boolean not null default false,
  solved_at timestamptz,
  revise boolean not null default false,
  my_note text not null default '' check (char_length(my_note) <= 5000),
  updated_at timestamptz not null default now(),
  primary key (user_id, problem_id)
);
alter table public.progress enable row level security;
grant select, insert, update, delete on public.progress to authenticated;
create policy "own rows" on public.progress for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
```

## Auth: Google only
- `/login` has one "Continue with Google" button (`signInWithOAuth`). `/auth/callback` exchanges the code for a session.
- `/` requires a signed-in user, checked on the server. Add sign out.
- `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Provide `.env.example`. Never use a secret or service-role key.

Steps I do by hand (walk me through them in Phase 2):
1. Google Cloud console: create a Web OAuth client with redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`.
2. Supabase, Google provider: paste the client ID and secret.
3. Supabase URL configuration: allow `http://localhost:3000/auth/callback` (add the Vercel URL later).
4. Keep new sign-ups on so friends can join. RLS keeps each person's progress private.

## Screen
**Top (stays visible):** overall progress bar with `solved / total`, then solved and total for Easy, Medium and Hard.

**List:** collapsible topics, each with `solved / total`. Each row has:
- Solved checkbox and Revise Later toggle
- Title, difficulty, source badges, `note` in small muted text
- LeetCode icon. If `leetcodeMatch` is `similar`, label it "Similar". If premium, label it "Premium". If there is no URL, show an external-link icon to `striverUrl` or `neetcodeUrl`.
- YouTube icon. If `youtubeUrl` is null, show a dimmed icon that opens `https://www.youtube.com/results?search_query=` + encoded `takeuforward <title>`.
- Small NeetCode / Striver link when present

**Controls:** search, filters for topic, difficulty, solved and Revise Later.

Saves are optimistic; on failure, revert and show a message. External links open in a new tab with `rel="noopener noreferrer"` and have accessible labels.

## Features

### Pick for me
A button near the progress bar. It picks one random problem that is unsolved or marked Revise Later, within the current search and filters. Open its topic, scroll to it and highlight it. Offer "Pick another" without repeating the last pick if there is a choice. If nothing qualifies, say so.

### My notes
Each row has a notes button that opens a text box, with the placeholder "Approach, time and space complexity". Save to `my_note` (not the sheet's `note` field), show "Saving" / "Saved", and keep the typed text if a save fails. Plain text only, never rendered as HTML. Mark rows that have a note.

### Streak and heatmap
- Set `solved_at` when a problem becomes solved and clear it when unticked. Editing a note or Revise Later must not change it.
- Heatmap: the last 12 months, one cell per day, shaded by the number of problems solved that day, with a tooltip. Scrolls sideways on a phone.
- Show current streak and longest streak. A day counts if at least one problem has that solve date. The current streak stays alive if the last solve was today or yesterday.
- Group days in the browser's local time zone, not UTC.
- This is built from currently solved problems, so unticking one removes it from history.
- Add unit tests for the streak logic: empty data, a gap, yesterday only, and two solves on either side of local midnight.

## Design: space theme (Phases 4 and 5)
References in `design/`: `concept_A2_galaxy.jpg` and `preview_galaxy.mp4` (dashboard), plus the one `tracker_*.jpg` named in my prompt (tracker page). The preview shows the motion: overview, hover, click to expand, hover a problem, go back. Extract frames with ffmpeg if you cannot play it. All numbers in images are samples: **compute every count from `data/problems.json` and real progress.**

Keep existing data, auth and features. Difficulty colours: Easy `#00B8A3`, Medium `#FFC01E`, Hard `#EF4743`.

### Phase 4: Dashboard galaxy (`/dashboard`)
- A large real 3D galaxy (`three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, compatible versions): spiral dust, a glowing core, one star cluster per topic, one star per problem. Solved stars glow in their difficulty colour; unsolved are dim.
- Gentle rotation that pauses on interaction. Drag to rotate, scroll to zoom within limits.
- Hover a cluster: it grows, others dim, tooltip with `solved/total`.
- Click: the camera flies in and the stars spread into rings. Hover a star for title and difficulty; click it to show it in the panel with Solved, Revise Later, notes and links. Esc or Back returns.
- Below, in one aligned row: solved stats, selected topic's problems, streak and Pick for me. Pick for me flies to the star. Solved wheel and heatmap stay further down.
- Keyboard users get a topic list.

### Phase 5: Tracker page (`/`)
Use the concept named in my prompt:
- `tracker_1_orbit_sidebar`: topic sidebar with a small planet and progress ring per topic; slim stats bar; compact rows.
- `tracker_2_constellation_bar`: a clickable strip of star clusters on top to switch topics; full-width rows.
- `tracker_3_planet_cards`: topic cards with planets on the left; the selected topic's rows on the right.

The list is where I work, so keep it calm and readable: a faint, mostly still starfield (2D canvas or CSS, no 3D scene), solid enough panels, one-line rows about 52px high. Small effects only: ring fill, row hover glow, a burst on solving. "NeetCode" and "Add note" must not wrap or be cut off. Keep all search, filters, Revise Later, notes and links. A topic clicked here can open in the galaxy, and the galaxy panel can link back.

### For both pages
- Desktop only: with no hover and a coarse pointer, or a screen under 900px wide, show only "Open DSA Tracker on a laptop or desktop" and load no 3D.
- Lazy-load 3D, use instanced meshes, pause when hidden, respect `prefers-reduced-motion`, and show the topic list if WebGL is unavailable.

## Tool setup (Phase 0: run in the project folder, then restart Codex)
```bash
npm install -g ui-ux-pro-max-cli && uipro init --ai codex    # needs Python 3
npx skills add nutlope/hallmark --agent codex
npx skills add vercel-labs/agent-skills --skill web-design-guidelines --agent codex
npx skills add supabase/agent-skills --agent codex
npx skills add https://github.com/greensock/gsap-skills --agent codex
npm install -g @playwright/cli@latest && playwright-cli install --skills agents
```
Keep keys and secrets out of the repo. Read each `SKILL.md` before first use.

After scaffolding Next.js (Phase 1). This folder is not empty, so scaffold in a temporary subfolder and move the files up. Do not overwrite this plan, `problems.json`, `AGENT_LOG.md` or the installed skills, and merge any `AGENTS.md` instead of replacing it:
```bash
npm install @astryxdesign/core @stylexjs/stylex @astryxdesign/theme-neutral @astryxdesign/cli
npx @astryxdesign/cli init --features agents --agent codex
```

### One job per design tool
| Tool | Job |
|---|---|
| UI/UX Pro Max | Once, at the start: colours, type, spacing. Save it as the design reference. |
| Astryx | All base components |
| Hallmark | Guide the look, then audit for generic "AI slop" |
| GSAP | Motion |
| web-design-guidelines | Final accessibility and UX review |

If two tools disagree, follow the saved design reference and tell me.

## Phases
0. **Setup:** check Node and Python, install the tools, create `AGENT_LOG.md`, list anything that needs me. No app code. Done when I have restarted you and the skills are visible.
1. **Static tracker:** design reference, scaffold, list, links, search, filters. Done when every problem in the data shows and the build passes.
2. **Google sign-in and saving:** Solved, Revise Later, notes, `solved_at`. Done when all survive a refresh and a second account sees none of them.
3. **Features:** Pick for me, streak and heatmap. Done when the streak tests pass and Pick for me respects filters.
4. **Dashboard galaxy.** Confirm earlier phases work and commit first. Done when hover, click, Back and real progress work.
5. **Tracker page** in the chosen concept. Done when every existing feature still works.
6. **Review:** Hallmark audit, web-design-guidelines, Playwright. Screenshot both pages and compare with `design/`. Google blocks automated login, so let me sign in in a visible browser and keep that session out of git. Done when lint, tests and build pass.
7. **Deploy (only when I ask):** Vercel. Add the env vars and the Vercel callback URL in Supabase, then test sign-in live.

## Not now
Spaced revision, weak-topic view, AI hints, custom PDF upload.
