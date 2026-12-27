# Agent log

## Phase 0 — Setup

- Read `C:\Users\ManavPC\Downloads\DSA_TRACKER_PLAN.md` in full and inspected `C:\Users\ManavPC\Downloads\problems.json` in place. The dataset has all expected fields, 269 unique IDs, orders 1–269, and 17 topics. Difficulty totals are 42 Easy, 186 Medium, and 41 Hard. Seven rows have no LeetCode URL and all seven have a Striver or NeetCode URL. Ten rows have no YouTube URL.
- Verified Node.js v26.15.1, npm 11.4.2, Git 2.50.1.windows.1, and Python 3.9.13 via `python`. The `py` launcher defaults to Python 2.7.18 and `py -3` could not find Python 3. Use `python` for this project.
- Installed UI/UX Pro Max CLI 2.15.0 and Playwright CLI 0.1.27 globally with npm, then ran their project setup commands. Playwright detected Chrome as its default browser.
- Used the existing Skills CLI 1.5.14 directly to install Hallmark, Web Design Guidelines, both Supabase skills, and all eight GSAP skills. Verified all 14 requested skill manifests plus six bundled manifests under `.agents/skills`. The installers also generated `skills-lock.json` and `.playwright/`.
- The first npm attempt failed because the sandbox could not resolve `registry.npmjs.org`. The first local skill setup attempt hit a write restriction on `.agents`. Both succeeded with sandbox approval. No installer failures remain.
- Used PowerShell, npm, and the setup CLIs. Read each installed `SKILL.md` before its first use in a later phase. No app code was written.
- Phase 0 restart check passed. The new Codex session exposed all 20 project skills.

## Phase 1 — Static tracker

- Used UI/UX Pro Max once to establish the visual direction, Hallmark's app-screen guidance to shape the problem index, Astryx CLI for setup and component references, and Playwright CLI for browser verification. Saved the palette, typography, and spacing in `DESIGN.md`. The dark Astryx Neutral theme uses one green accent.
- Scaffolded Next.js 16.5.3 with the App Router, React 19, TypeScript, Tailwind, and the Astryx Tailwind bridge. Merged Astryx guidance into the generated `AGENTS.md`. Copied the problem dataset to `data/problems.json` and verified that its SHA-256 hash matches the original.
- Built the collapsible topic list, title search, topic and difficulty filters, and static solved and revision filters. Every problem starts unsolved and unmarked. Rows show the sheet's titles, difficulties, sources, notes, and resources with the specified fallbacks.
- `npm run build` and `npm run lint` passed. Playwright opened all 17 topics and verified 269 distinct visible rows, original URLs and fallbacks, accessible external-link attributes, filter combinations, keyboard disclosure, and the topic picker at 375px. The browser reported no page errors.
- Fixed the first build's Astryx prop errors and scoped lint away from installed skill scripts and browser artifacts. Switched ESLint to the 9.x range supported by the scaffold's lint plugins. Chrome could only verify the local build with sandbox approval. Astryx doctor reported zero failures and an advisory about its source conventions, including findings in installed skill fixtures. Hallmark's rendered check reported zero failures and one responsive warning because the topic rail becomes a topic picker on phones. Playwright confirmed that the picker works.

## Phase 2 — Google sign-in and saving

- Used the Supabase skill and connector, official Supabase and Next.js docs, Supabase CLI, Astryx, and Playwright CLI. Resolved the new **DSA Tracker** project to `lwnvpvauzwjmnxjvnvab` and inspected its empty public schema before applying `create_progress`. All Supabase operations after project discovery used that ref. No remote repository changes were made.
- Added server-verified Google PKCE sign-in, callback exchange, local sign-out, and request-time rendering for authenticated pages. Added `.env.example` and configured the ignored `.env.local` with the project URL and publishable key.
- Added Solved, Revise later, and plain-text notes with save feedback. Failed toggle saves restore the previous value and failed note saves retain the draft. A database trigger maintains `solved_at` and `updated_at`.
- A rolled-back database test verified ownership isolation for two simulated authenticated identities, partial updates, and setting, preserving, and clearing `solved_at`. Verified that anonymous users have no table read grant and the Supabase security advisor returned no findings.
- Production build and lint passed. A lint error on the reload link was resolved by using a GET form. Astryx doctor passed with its source-conventions advisory. Playwright verified the signed-out gate, callback error path, no-store responses, and Google's PKCE request to the new project with the external authorization request intercepted.
- Pending live verification. DSA Tracker's Auth settings still reported Google disabled at the last check. The user needs to complete the Google provider and localhost URL configuration, then manually sign in with both test accounts so refresh persistence and account isolation can be verified in the actual app. Keep sign-ups enabled until both accounts are verified. The local production preview is running at `http://localhost:3000/login`.

## Later phases

- Wait for the user's OK before Phase 3. Use only the new Supabase **DSA Tracker** project `lwnvpvauzwjmnxjvnvab` for this tracker.
- The user will create a new repository when deployment is in scope. Use only that new repository for deployment.

## Phases 1–3 baseline

- Rechecked the source data against the 269-row app copy, ran the six streak and picker tests, and passed the production build. The live project has one account and persisted revision and note values. The revision toggle survived a browser refresh in the signed-in session. The second Google account check still requires a separate manual sign-in. The transactional two-identity RLS check passed in Phase 2.
- Next is 4A. The latest user request authorizes proceeding through Phase 5 without approval between phases.

## Phase 4A

- Added an original dashboard with the segmented wheel, difficulty filters, progress strip, month blocks, streak and picker cards, desktop rows, favicon, and README. Production build passed. Desktop and narrow layout checks are included in the Phase 5 browser review.
- Next is 4B, the optional 3D scenes.

## Phase 4B

- Added lazy WebGL galaxy, ambient particles, and login graph with pinned Three, Fiber, and Drei. The galaxy uses instanced nodes tied to solve state and topic filters. Rendering pauses offscreen or in a hidden tab. Production build passed.
- Next is 4C motion and reduced-motion handling.

## Phase 4C

- Used the GSAP React skill to add card tilt, wheel draw, counters, heatmap wave, row entrance, topic reveal, solve particles, and picker reveal. The first build exposed nullable GSAP types. Added guards and confirmed the production build passes. Reduced motion skips the GSAP effects and touch input skips tilt.
- Next is the Phase 5 audit and verification.

## Phase 5

- Applied Hallmark and Web Design Guidelines findings. Added skip navigation and focus clearance, improved hover feedback, reduced offscreen row work, and fixed ambient pointer tracking and WebGL initialization lint. Hallmark reported zero failures and one shared-surface styling advisory.
- Lint, six tests, and the production build passed. Isolated Playwright confirmed the signed-out gate and login at 390px and 1440px with reduced motion. The signed-in dashboard and 3D browser review still need the tracker tab visible. Live second-account isolation still needs a manual Google sign-in. The Phase 2 database isolation check already passed.
- Local commits only. Phase 6 remains parked until requested.

## Problem sheet and dashboard refinement

- Moved the galaxy, solved wheel and sticky progress, streak, and heatmap to the signed-in dashboard. Its difficulty and galaxy controls open the matching filter on the sheet. Added profile navigation, a LeetCode daily challenge redirect, and a compact CSS 3D meter and picker on the sheet with reduced-motion support.
- Gave topic counts and bars stable positions and reserved fixed desktop columns for difficulty, links, solved and revision controls, and notes. Kept smaller layouts stacked.
- Build, lint, and all six tests passed. Local HTTP checks confirmed the dashboard redirects signed-out visitors to login and the daily link resolves to the current LeetCode challenge. Signed-in visual review is ready for the user at localhost:3000.

## Practice and video link priorities

- Audited all 269 rows. Selected one practice link per row using the supplied LeetCode availability and premium flags, then matched NeetCode and existing Take U Forward alternatives. LeetCode’s public catalog returned HTTP 403 during the independent premium-status check.
- Checked official Take U Forward sheets, NeetCode page metadata, and public YouTube results. Selected 198 Striver videos and 66 NeetCode solutions. Five rows have an inactive video icon because a matching solution from either provider could not be verified.
- Replaced the dashboard link with an accessible two-page profile dropdown. Isolated the Galaxy from rendering errors and removed the duplicate ambient WebGL canvas on the dashboard. Build, lint, and all eight tests passed. Both routes redirect signed-out visitors to login.

## Persistent navigation and Top Interview 150

- Put the sheet and dashboard in one authenticated layout. The page menu uses the browser’s history API, and the mounted sheet keeps filters, open topics, and drafts while the dashboard shares its progress state. In a temporary Playwright fixture with sample progress, switching both ways and using Back and Forward kept the search and draft through a single document load. Removed the fixture after testing.
- Compared all 150 entries in LeetCode’s regional version of the official study plan with the tracker. Tagged 86 existing problems and appended 64 with canonical URLs and official difficulty and premium metadata. The tracker now has 333 problems across 17 topics. Added 14 verified Striver videos, 37 verified NeetCode videos and two NeetCode solution articles. Eleven additions still lack a verified solution from the requested providers.
- Regression checks cover all 333 practice destinations, all 150 study-plan tags, and preservation of the original 269 problem IDs and data. Changes are local.

## Animated dashboard return crash

- Inspected the recording and reproduced the failure with normal motion enabled. The reduced-motion test had skipped the code that failed. GSAP callbacks registered in an outer context created a cycle with the media context and caused a stack overflow during cleanup.
- Kept the callbacks and their cleanup in one media context. Playwright verified three animated round trips with card tilt active, a single document load, and the original search and unsaved note intact. Removed the temporary sample-data test page.

## Revised Phase 4 — dashboard galaxy

- Audited the dataset without editing it. The original 269 entries plus 64 additions from LeetCode Top Interview 150 give 333 problems. The other 86 study-plan entries matched existing rows. There are no repeated IDs or repeated exact/equivalent LeetCode destinations. Nineteen shared LeetCode destinations involve links marked Similar. The two Number of Islands variants explicitly use four- and eight-direction connectivity.
- Published the pre-galaxy baseline to `Manav-1309/DSA-Tracker` at `eb4eeef` through the authenticated GitHub connector. The CLI credential belonged to another account. Verified the published history contains no `.env*` files or matches for the scanned private-key, GitHub, Google, Supabase, and JWT credential patterns. The setup template is `env.example` with blank values.
- Rebuilt the dashboard around a lazy WebGL galaxy with 17 topic clusters and 333 instanced problem stars. Added spiral dust, a gold core, difficulty-colored glow, orbit and zoom, cluster counts, fly-in rings, star details, keyboard topic navigation, and a picker that focuses the chosen star. Shared progress saving between views. Kept the solved wheel and heatmap below the stats, topic, and streak panels.
- Compared the 1600 × 1000 browser screenshots with `concept_A2_galaxy.jpg` and `preview_galaxy.mp4`. The overview follows the reference's dark palette, glowing core, and three-card row. The close-up follows the video’s rings and problem tooltip. Kept the existing profile navigation and added the keyboard topic selector. Screenshots in `.playwright/galaxy-overview.png` and `.playwright/galaxy-star.png` use 86 simulated solves.
- Playwright verified topic and star hover and click, Escape, keyboard topic selection, the picker, progress controls and links, the narrow-screen gate, reduced motion, and three round trips with a single document load and the sheet’s search and note draft intact. The temporary fixture was removed. This browser pass used sample progress without writing to Supabase.
- Phase 5 is pending the user's OK. Use `tracker_2_constellation_bar.jpg` for the tracker page. The user superseded the earlier Tracker 1 reference and excluded Tracker 3.
- Final verification passed: lint, all nine tests, and the production build. Phase 4 is a local checkpoint and is pending review.

## Revised Phase 5 — tracker constellation bar

- The user verified the revised dashboard locally and approved Phase 5 using `tracker_2_constellation_bar.jpg`.
- Replaced the sidebar with a static 2D constellation strip for all 17 topics. Added a slim solved summary and kept Pick for me on the tracker. Matched the dashboard's dark palette across the topic navigation, controls, rows, and notes.
- Kept one practice destination and the existing solution links per problem. The compact rows align difficulty, resources, solved and revision controls, and notes. Topic selection can open the matching cluster in the galaxy.
- Playwright reached all 333 problem IDs and verified topic selection, all filters, the tracker picker, note draft and search persistence through navigation, the NeetCode practice label, and the desktop-only screen. The browser preview used sample progress and did not save to Supabase. Screenshot: `.playwright/tracker-constellation-local.png`.
- Phase 5 is ready for local review. Push and deployment are pending separate authorization.
- Final checks passed: production build, lint, all nine tests, and Hallmark static checks. Playwright supplied the rendered browser check.

## Phase 5 publication and brand update

- The user verified Phase 5 locally and authorized publication to `Manav-1309/DSA-Tracker`.
- Replaced the old terminal mark with the supplied constellation logo and wordmark on the tracker, dashboard, sign-in page, and browser icon.
- Publication covers the verified dashboard and tracker changes. Deployment remains pending the user's approval.
