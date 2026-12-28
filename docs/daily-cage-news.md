# The Daily Cage

Danny Cutman writes one shared Cage Grind column for each active day. The landing page offers a collapsed story, and the same edition replaces the in-game CEO roundup on Home. Opening the public story before entering the game skips the popup for that edition. Dismissal lasts 24 hours per career in the current browser. First-day fighters are exempt. The old rolling totals and tip remain available if the daily file is missing, expired or offline. The service worker uses the network first for daily-cage.json.

The GitHub Actions workflow in .github/workflows/column.yml checks for an active 24-hour period ending at 13:00 UTC each day. A manual run drafts an unpublished artifact for an outstanding issue only. Scheduled runs validate and publish once per cutoff. Edit prompts/danny-cutman.md to adjust the voice. The prompt receives numbered aliases for public fighter handles. A separate step restores handles, checks basic numeric and text constraints and generates the scorecard.

The single-purpose Supabase function in migration 20261217154500_daily_cage_press.sql reads only the most recently closed window. Its random access key is held in the CAGE_PRESS_KEY Actions secret. Store only its SHA-256 digest in the function. The regular game uses the public daily-cage.json file and never needs the press key. The existing authenticated news RPC and its career requirements are unchanged.

Fight counts start with this deployment; old totals cannot be reconstructed.
These are recorded client-reported results, like existing career record sync, not
server-verified fight simulation. Offline results retry after successful profile
sync for up to seven days (at most 100 pending results per browser/career). Unique
career/bout keys prevent retries from increasing the count. No private cloud saves
are queried. Only authenticated aggregate RPCs are exposed; direct result-table
access is disabled. Clearing browser storage can reset seen state or lose unsynced
results. Cross-device dismissal is not currently synchronized.

## Facebook distribution

Add a Page access token for facebook.com/CageGrind with pages_read_engagement
and pages_manage_posts as the repository Actions secret CAGEGRIND_PAGE_TOKEN.
Removing the secret disables sharing. Never put this token in game files.
To check identity and read access without posting, run
`node scripts/facebook.mjs check` with the token in the process environment.

Scheduled releases on main share automatically. The Daily Cage Facebook access workflow checks access without posting by default. Select share_current on main to recover a missed live edition. After Pages serves
the exact published JSON, the job shares the dated column, public fighter
handles, scorecard and game link. Manual drafts and inactive days stay off
Facebook. A Facebook failure leaves the website release intact. If a request
times out, inspect the Page before rerunning the failed Facebook job. The job
checks recent published messages for the dated byline and rejects editions
older than the current cutoff.

The Facebook job renders a 1200 × 1000 JPEG from the published JSON, Danny's
portrait and the game logo. The column and game URL go in the photo caption.
To preview without Facebook access, run these commands from the repo root.

```
npm ci --prefix scripts/social --ignore-scripts
node scripts/social/render.mjs daily-cage.jpg
```
