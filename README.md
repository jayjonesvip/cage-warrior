# Cage Grind

Cage Grind is a mobile-first MMA career game built with static HTML, CSS, and vanilla JavaScript. Open `index.html` in a modern browser; there is no build step or application server.

## Core loop

Daily Heat continues after the five-win bonus: ten consecutive qualifying wins in one local day award a flat +5 Aura (capped at 100) and one randomized CEO acknowledgement. The Aura reward flag survives same-day reloads and resets at local midnight. Public announcements use the authenticated, per-fighter/day idempotent RPC in `20260906120000_daily_heat_ceo.sql`; failed posts remain in the private career's pending queue for retry. As with the existing career backup model, eligibility data is client-simulated, not a server-authoritative fight audit.

Locker-room music is opt-in through the fight-plan music toggle, with volume and preference saved locally. A synthesized 92 BPM theme gains layers at effective Aura thresholds 40, 60, 80, and 99. Enabled music builds into a three-second walkout on plan confirmation and fades before live action. It stops on fight cleanup and pauses while the page is hidden; unavailable Web Audio never prevents a fight. The soundtrack has no effect on combat or rewards.

The career is intentionally centered on one repeatable loop:

1. Choose an opponent and fight.
2. Win to earn permanent Attribute Points: zero below your tier, one within your tier, and two above it (Circuit rewards remain level-based).
3. Assign points to Power, Speed, Chin, or Cardio—or save them.
4. Energy and Health recover automatically.
5. Fight again, build a following, attract sponsors, collect gear, and climb toward the championship.

Traditional training, manual resting, recovery-room treatments, side jobs, gambling, and the money economy are not part of the current game. Open Gym sparring is a reward-free scouting tool and does not alter career resources or results.

Open Gym's Scout a Fighter picker lists the shared roster, ordered by descending level, win percentage, wins, and head-to-head, excluding your own fighter. Selecting a fighter copies the same opponent attributes and style used by ranked bouts into a sparring clone; the copy stays fixed while you plan and spar. Returning to the gym refreshes the selected matchup. This is not an official bout and never changes either fighter's record. The timed one-round spar and latest coaching report remain available, with the last report saved until another session completes. If ranked fighters are unavailable, sparring stays disabled instead of substituting a generated opponent.

## Navigation

The five-item navigation is Home, Fight, Train, Gear, and Feed. The five primary pages are:

- **Home** — the top bar shows your identity, nickname and record. The portrait and goals come first. Expand the kit, fighter details, fight history or career progress for more. Home also includes a dismissible CEO modal summarizing the past 24 hours in broad terms with a pro tip. It waits until other popups are closed. Dismissal hides the note for 24 hours across reloads; its next appearance fetches a fresh roundup.
- **Fight** — search names across the roster or filter to My tier, Available or Circuit. Search runs before pagination and keeps level positions intact. Open a row to inspect an opponent and expand Win rewards & rematches for scoring rules. In the locker room, choose Fight live or Quick Sim.
- **Train** — With points available, Improve shows permanent stats, style and gear bonuses, and Coach Vega’s recommendation. At zero points, Fight prep offers a plan based on recent results and current stats. Try it in sparring without changing your saved fight plan. Sparring lets you choose a fighter, plan one round and get a scouting report. Sessions cost no Energy and never affect the official record.
- **Gear** — Daily and installation Drops, Victory Packs, and collectible cards that equip Fight Gear or career perks directly.
- **Feed** — follower/following totals, CageReporter coverage, mentions, rivals, sponsors, and player interactions. Following includes known social accounts and ranked fighters.

The compact Energy, Health, Power, Speed, Chin, and Cardio dashboard remains sticky while the larger identity row scrolls away.

## Fighter creation and progression

Eligible victories can earn gold personal-best stamps for fastest finish, biggest upset, and a new best streak. Finish and upset records start with results observed after this update; existing best streaks are preserved. Lower-level wins and forfeits cannot earn stamps. Open Gym recognizes improved grades on comparable tests and calls out a changed plan choice. Sponsors have five brand-specific reactions each, rotating in the player's saved local Cage Feed after notable finishes, upsets, or five-win streak milestones, at most once per sponsor per local day and at least three fights apart. These reactions do not publish to the global feed.

A new career permanently locks the fighter avatar, twenty-point starting attribute allocation, archetype, hometown, and unique Cage Feed handle.

Fighter creation offers 100 portraits. Shuffle shows unseen faces until you have browsed the full set in that session. Every starting build has a twenty-point budget. Apply `supabase/migrations/20261216233000_expand_fighter_avatars_to_100.sql` before publishing the picker. This enables claiming and syncing portraits 71–100 and gives each of the 43 built-in ranked fighters a distinct face. Existing player choices and records are preserved. Generated Circuit opponents rotate through a shuffled deck of the other 99 faces and keep their assignment for rematches. Real players can choose the same portrait.

Level and XP still come from fights. The balanced XP curve keeps Levels 1–5 approachable, then adds a quadratic late-career requirement so higher levels take progressively more victories. Level 15 requires 1,280 XP instead of 680. Attributes always display as whole numbers.

Roster victories award whole Attribute Points based on opponent tier: zero below the fighter's tier, one in the same tier, and two above it. Circuit victories retain level-based points. The tier boundaries and both fighter levels are captured when the fight is booked and used for its displayed and awarded points. Losses and forfeitures never award points. Train displays a green count of unspent points. A win with points available offers Spend Attribute Points or Find next fight. Train opens with Coach Vega’s pick selected. Tap any row to preview its current and upgraded ratings, including style and gear. Only the Upgrade button spends a point and saves the permanent increase. Leaving Train keeps all unspent points, including the first one. Coach Vega uses the last three saved knockouts, submissions or decisions to spot repeated losses, then looks at the latest result. Without those results, he recommends an upgrade based on current stats. He never spends a point automatically.

New careers receive the tryout reward after signing. A saved career on the original first-win path keeps its upgrade guide and reward screen.

## Passive recovery

Recovery is timestamp-based, so it continues accurately after reloads, device sleep, or time in the background.

### Energy

- Maximum: 100
- Base recovery: `+1 Energy` every 5 seconds
- Offline recovery cap: 8 hours
- HUD status: `CHARGING · FULL IN MM:SS`
- A cyan `+1` pop appears when displayed Energy increases.
- If multiple points accumulate while backgrounded, the HUD reports the total once.

The four-cell battery remains a visual aid, but Energy is continuous from 0–100 and is never rounded to 25-point segments.

Selected equipped Fight Gear can improve the Energy tick from 5 seconds to 4 seconds. Only the best equipped recovery perk applies, and the interval never drops below 4 seconds.

Equipping the Dill Pickle collectible improves the Health tick from 60 seconds to 55 seconds.

### Health

- Recovers `+1 Health` every 60 seconds
- Never exceeds maximum Health
- HUD status: `RECOVERING · FULL IN HH:MM:SS`
- Uses the same timestamp and offline-cap safeguards as Energy

Fight damage and minimum medical clearance remain active. Persistent Health damage is increased by 25% and rounded up after each fight. Wins cost at least 5 Health. Losses enforce minimum damage of 10 Health by decision, 15 by submission, and 20 by knockout or technical knockout; damage already taken during the fight counts toward those totals.

Significant strikes can temporarily rock either fighter. A rocked fighter loses initiative and accuracy for up to two exchanges, becomes more vulnerable to knockdowns, stoppages, and submissions, and may recover early according to Chin and Cardio. Rocked moments and every knockout, technical knockout, or submission receive dedicated live-fight toasts for either outcome.

## Fight rewards

Fight results focus on career progress instead of currency:

- Zero, one, or two Attribute Points based on roster tier (Circuit uses level)
- XP
- Followers
- Aura changes and cosmetic status titles
- Victory Pack progress or a gear reveal
- Rivalry and championship outcomes

The same opponent cannot be fought again for 24 hours after a win, loss, or forfeit. This rolling cooldown uses saved fight history, follows immutable opponent IDs (with a name fallback for older entries), survives reloads, and does not reset at midnight. The roster and profile show the remaining time, and booking is blocked before Energy is spent. Fresh opponents remain available. Existing same-day XP scaling stays as a legacy safeguard. Lower-level opponents award no XP. Roster opponents in your tier can still award an Attribute Point. Lower-level wins outside your roster tier cost five percent of current followers, rounded up; same-tier wins receive the normal follower payout. The matchup preview and result screen disclose backlash only when it applies.

Aura replaces the former Hype meter without replacing Followers. It starts at 0, runs from 0–100, and multiplies follower momentum without changing fight odds. Home presents popularity tiers `OBSCURE` (0–39), `MAINSTREAM` (40–59), `ELITE` (60–79), `ICONIC` (80–98), and `LEGEND` (99–100). Positive Aura growth slows as status rises: Obscure receives 100% of a base gain, Mainstream 80%, Elite 60%, Iconic 40%, and Legend 25%, with a minimum gain of one Aura. This scaling applies to positive fight, callout, social, and CEO awards; Aura penalties remain at full strength.

Before tier scaling, ordinary on-level wins grant +2 Aura, same-level ratings upsets +5, title wins +10, title defenses +6, ordinary losses −7, and forfeits −10. Higher-level wins earn `ceil((fighter level × opponent level) × 0.25)` Aura. Lower-level wins lose 3 Aura for a one-level gap plus 2 for each additional level, capped at a maximum loss of 10. Roster wins within the same booked tier are exempt from lower-level and exhausted-matchup Aura penalties. They receive the usual positive win, upset, higher-level, or title Aura reward, and no follower backlash. Loss and forfeit Aura penalties still apply. Outside that exemption, lower-level opponents trigger the bounded penalty even during a title win or defense. Accepted Feed callouts are the exception and use a fixed base stake instead: +5 Aura for a win at any level and −10 for a loss or forfeit; callout wins are exempt from lower-level follower backlash while retaining normal XP and Attribute Point rules.

Aura also drives passive follower growth at `1 + floor(Aura / 10)` followers for every completed hour. The saved accrual snapshot preserves the Aura rate active during an elapsed hour, retains partial-hour progress, and safely caps offline awards at 48 hours. Standard positive fight follower rewards use the current Aura and equipped follower perks, then apply a 0.75 payout multiplier. Completed losses grant 15% of the opponent's base followers before the same 0.75 reduction. Social-post and passive follower rewards are not reduced; forfeits still grant zero followers, and lower-level victory backlash outside your roster tier remains five percent.

## Gear and Victory Packs

Eligible wins against opponents at the fighter's level or higher advance the four-step Victory Pack meter. Upsets, rivalries, and finishes can accelerate progress. A first career win guarantees a Victory Pack.

XP and Victory Pack progress are shown as full-width Home progression rows above sponsorship, keeping the fighter portrait focused on identity, record, and the current sponsor.

Collectibles are permanent, and every drop reveals an undiscovered, level-eligible item until the 32-item collection is complete. Each Gear category shows collection progress as owned collectibles out of the total available. Every owned card equips inline, with two active slots in each category. Fight Gear controls combat attributes and, on selected items, faster Energy charging. Bling, Lifestyle, and Property & Rides provide Aura and recovery bonuses.

A collectible shows its active perk and flips to reveal details. For a sponsored item, set `sponsored: true`, an HTTPS `shopUrl` and a visible `sponsorDisclosure` in `js/definitions.js`. Keep an optional QR code pointed at the same offer. Opening a card records `collectible_details_viewed`. Activating Shop Now records `collectible_shop_clicked` with the gear ID and placement (Gear or drop reveal). This measures outbound clicks only. Shopping never changes a fighter’s stats or collection.

The Gear page keeps the Daily Drop, its next-drop countdown, and the installation Drop together above the collection. When a Daily Drop is ready, the Gear navigation item receives a gold action indicator. The Daily Drop grants a guaranteed collectible; it does not grant currency or manually refill resources.

Home also offers each registered fighter a shareable invite. An invite is attached when a new fighter creates their permanent identity and qualifies after that fighter completes their first bout. The inviter then receives one server-validated, guaranteed nonduplicate collectible, which auto-equips when its category has an open slot.

## Follower-based sponsors

Sponsors are a sequential status track. Reaching the next follower milestone automatically advances the fighter, records the sponsor in career history, and shows a sponsor announcement. Sponsorships do not pay bonuses.

| Order | Sponsor | Followers required |
|---:|---|---:|
| 1 | Bob's Auto Shop | 0 |
| 2 | Gary's Bar & Grill | 500 |
| 3 | Surge Core | 2,500 |
| 4 | Ironhide Athletics | 10,000 |
| 5 | Apex Wireless | 30,000 |
| 6 | Northline Auto | 80,000 |
| 7 | Titan Global | 200,000 |

The current sponsor is shown on the fighter profile with progress toward the next milestone. Titan Global displays `TOP-TIER SPONSOR`.

Sponsor status follows the current audience. If a fighter falls below the active milestone, the deal ends and the fighter drops to the highest sponsor tier their current follower total still qualifies for. The dropped sponsor announces the split in the Cage Feed. Previously earned sponsors remain in career history, and crossing their milestone again restores the partnership with a return Feed post and sponsor announcement.

## Sharing fight posters

The poster captures both fighters at booking. A title fight takes priority over a tied third meeting, a Feed callout, a rematch, a debut, an underdog matchup or a streak. Against the Odds requires an opponent with at least 15% more total combat attributes and a gap of at least four points. Unstoppable? begins at five straight wins. The result spotlights the winner, updates the record and shows the finish. Stoppages use the round clock as displayed during the fight. Championship victories can be shared once the title service confirms the result.

**Share Poster** and **Share Win** produce a 1080 × 1350 PNG with the Cage Grind logo and CageGrind.com. The game prepares it locally and opens the device share sheet on request or downloads the file in browsers without file sharing. Cancelling the share sheet does nothing. If image rendering is unavailable, the game retains the original matchup layout and text-based win sharing with clipboard and manual copy fallbacks. Sharing is optional and never spends energy or changes the outcome.

## Championships and the fighter roster

The shared Supabase-backed championship remains server-authoritative and non-fatal when offline. There are no World Rank numbers or performance scores in the fighter list. A synced, visible undisputed champion has a separate section at the top; Circuit matchups retain their own section. Everyone else is grouped into five named tiers, highest tier first: Elite, Contenders, Challengers, Prospects, and New Blood. The entire player tier is highlighted green and labeled YOUR TIER. Levels remain visible and fighters sort highest level first within each tier. Equal levels sort by exact win percentage (wins divided by wins + losses + draws), then total wins, then head-to-head wins minus losses against the other fighters still tied. Three-way ties use that mini-table rather than pairwise comparisons, so circular results stay deterministic. Unplayed or unresolved ties use immutable fighter ID. Total effective Power, Speed, Chin, and Cardio (including Fight Gear) remain visible but do not affect order. Unsynced fighters remain hidden until usable attributes arrive. Open Gym and the Feed picker use the same order.

The highest active roster fighter (including seeded fighters and the champion) sets the tier ranges. The profile query loads highest levels first so pagination cannot omit that ceiling. For ceiling H, each tier's upper boundary is floor(tier number × H / 5); extra levels are distributed across bands and the highest fighter reaches Elite. A level-15 ceiling gives 1–3 New Blood, 4–6 Prospects, 7–9 Challengers, 10–12 Contenders, and 13–15 Elite. A level-16 ceiling gives 1–3, 4–6, 7–9, 10–12, and 13–16. Before five levels exist, one-level bands reserve space for all five tiers. Retired/inactive fighters and generated Circuit opponents do not set the ceiling. While offline, the available cached roster supplies it. No database migration is needed for tier grouping. XP, Daily Heat, and Victory Packs retain their existing level rules. Aura and follower backlash exempt wins within the same tier, using the tier context captured when the fight was booked.

Each full-width row shows portrait, name, record, level, total attributes, win percentage, and exact win rewards. Tap a row to open the existing opponent profile and book a fight. The list loads more tier groups as you scroll and keeps your own fighter visible. Home shows total attributes in place of World Rank; rank movement popups are retired.

Apply `supabase/migrations/20260908180000_level_grouped_fighter_roster.sql`, then `supabase/migrations/20260908190000_fighter_record_tiebreakers.sql`, before publishing this update. The latter aligns automatic championship challenger selection and vacant-title succession with level and record tie-breakers, preserving eligibility rules and the reigning champion. It backfills identifiable historical human bouts, records immutable opponent IDs on new results, and supplies shared head-to-head totals for human and seeded fighters. If those totals cannot load, the client keeps its last shared results and falls back to stable identity for unresolved ties. Existing ranking history and scoring functions remain for save/database compatibility; they do not order the active fighter list or grant rank-based rewards. Verify the migration with `scripts/verify-fighter-order-sql.cjs` using an external `PGLITE_MODULE_PATH` installation.

Two generated on-level Cage Circuit fighters always appear above the tier groups. They appear in their own section without a ranking, show their country flag, provide reliable full-XP progression matchups, and never count as championship defenses. Circuit wins and losses count toward the fighter's professional record, win streak, and best streak, alongside shared roster bouts. Beating either Circuit fighter removes that opponent and immediately generates a fresh on-level replacement. A Circuit fighter who wins becomes the single available `CAGE CIRCUIT REMATCH`; losing to a different Circuit fighter replaces the older rematch, so one slot always remains fresh. Circuit opponents can distribute their ratings differently, but their four-attribute total is capped at one point above the player's total. After two consecutive Circuit losses, fresh opponents are instead capped one point below the player until a Circuit win resets the loss streak. Ranked opponents below the player's level correctly award `0 XP`; the ladder labels those rows `LOWER LEVEL`, and it labels opponents whose same-day XP has already been exhausted as `XP USED TODAY`.

The shared seeded roster also includes 15 additional CPU fighters across Levels 2–16, using portraits 51–65 and a mix of eight strikers and seven grapplers. Apply `supabase/migrations/20260908160000_add_fifteen_seeded_fighters.sql` after the avatar-65 migration to expand the original 28-fighter roster to 43. It inserts new identities without resetting existing records or changing the two generated Circuit slots. Re-running preserves played results and inactive fighters. Reserved player-name collisions abort the migration. Verify it locally with `scripts/verify-seeded-roster-sql.cjs`, using the same external `PGLITE_MODULE_PATH` as the ranking verifier.

The late-career expansion adds **12 shared opponents** after the 100-portrait update. Apply `supabase/migrations/20261216234500_add_late_career_fighters.sql` once in Supabase. Levels 16–21 each gain one striker and one grappler. The starting roster has 55 distinct fighters, three per level at 2–16 and two per level at 17–21. Each newcomer starts with an established record. Fight history fills in as players face them. A reserved player name aborts the batch. Rerunning preserves existing records and inactive status.

If the highest active level is 21, New Blood covers 1–4, Prospects 5–8, Challengers 9–12, Contenders 13–16, and Elite 17–21. A higher active player level still sets the boundaries. The same tier-based Attribute Point rules apply, including two points for beating a level 17 fighter at level 16 under this ceiling. Circuit rewards, XP and Victory Pack qualification remain level-based.

VasoJoseMX is the only scripted starter fight. After the opening showcase, players choose their next opponent from the Cage Circuit or tier-grouped roster. Previously pending DiegoRamosBR contracts are cleared when a saved career loads.

Roster opponents are not level-locked. Attribute Point rewards depend on opponent tier: higher-tier wins award two, same-tier wins one, and lower-tier wins none. Circuit opponents retain their level-based point rules. Lower-level wins earn no XP and do not qualify for Daily Heat or Victory Pack progress. Follower and Aura backlash applies only outside the same-tier exemption. The 24-hour rematch lock applies to all opponents, including championship and Circuit rematches; existing XP and drop limits remain in place. Old rank metadata cannot override these rules.

The champion appears in a separate section at the top and every fighter gets one title attempt per local day. A reigning champion sees the same ladder and may select any proven ranked fighter for the day's title defense. After that defense is complete, the remaining ranked fighters stay available as normal non-title fights instead of inheriting the defense lock.

On-level opponent attributes follow the expected one-Attribute-Point-per-win career curve. Generated and ranked matchup ratings grow steadily through the early levels, then compound only slightly from Level 7 onward. Existing generated opponents are recalculated when a career loads so older saves do not retain the retired Training-era difficulty curve.

Retiring as champion passes the belt to the eligible active fighter with the highest level followed by win percentage, wins, and head-to-head through the existing database flow.

### Shared CPU careers

Apply `supabase/migrations/20261216235500_cpu_career_progression.sql` after the 100-portrait and late-career migrations. It preserves existing identities and records, starts progression counters at zero and fills existing vacancies. The final query should show 20 covered levels, zero vacancies and one distinct portrait per active CPU.

- Only newly recorded player bouts ending by KO/TKO, submission or decision advance a shared CPU. Each player can advance the same opponent once per 24 hours, measured when the server accepts the result. Retries, forfeits and generated Circuit opponents give no CPU XP.
- A CPU earns 3 XP for a win or 1 for a loss. Every 12 XP improves one attribute. Strikers favor power and grapplers favor cardio. At 60 XP, the CPU moves up one level if there is room. Otherwise XP and attributes stop growing until a qualifying fight finds space. Level 21 is the CPU ceiling.
- A CPU retires after 120 credited fights. Its final record and identity stay in the database. A delayed result can still sync for a fight completed before retirement, without changing the retired fighter or its successor.
- Promotions and retirements refill the old level in the same transaction. Levels 2–16 keep at least three active CPUs each and levels 17–21 keep at least two. Each destination allows one extra CPU, keeping the shared roster between 55 and 74. Recruits start 0–0 with a new identity, an unused active CPU portrait and attributes appropriate to their level. The opening fight and the two generated Circuit slots are unchanged.

No scheduled task is required. Changes appear on the next shared roster refresh. Run `node scripts/verify-cpu-careers-sql.cjs` with an external PGlite install to exercise a full career, roster limits, retirement and replacement at each level, and migration reruns.

## Save migration

Current saves use state version 31. Migration preserves identity, avatar, hometown, archetype, level, XP progress percentage, record, attributes, followers, Aura, gear, equipped gear, active perks, opponents, rivalry, championship, and Feed history. Legacy Hype converts directly to Aura; new careers begin at 0 Aura. Existing careers begin with no Circuit loss streak.

Migration proportionally rescales existing XP into the balanced curve, adds zero unspent Attribute Points to existing careers, adds passive-recovery timestamps and a safe Aura snapshot for follower accrual, assigns the sponsor supported by the current follower total while retaining sponsor history, removes obsolete economy/activity fields, and clears interrupted legacy activities. A valid career is not reset merely because old fields are present.

Completed careers save locally first and then sync an authenticated, private Supabase backup. When the local save is missing or invalid, startup restores that backup before rendering the landing screen. Older fighters without a full backup can recover their permanent public identity, record, level, portrait, hometown, archetype, and ranked attribute total from their owned profile; subsequent progress then uses the full private backup.

## Editable fight rules

`fight-rules.json` contains descriptive, validated fight and resource constants. `js/fight-rules.js` validates the file and falls back safely when a value is missing or unsafe. `js/game-logic.js` contains deterministic progression and migration helpers used by the browser and tests.

Fight live pauses at up to two Fight Moments. One can occur in the first round and one in the final round. A fighter who trails going into round three and is still behind with ten seconds left can risk a last-chance swing. Coach Vega uses the completed round and unofficial score to recommend a plan between rounds. Changes last for the current bout. The locker-room plan remains the saved defending plan and the basis for plan goals. The momentum bar shows the four most recent exchanges in the current round, with knockdowns weighted twice. It has no effect on scoring.

Quick Sim runs all rounds with the opening plan and no prompts. Both modes use the same booking, scoring, health, reward and retirement rules. The tryout retains its scripted result.

Strike stoppages can follow a landed cross, hook, or kick once the defender is below 70% condition, without requiring a previous rocked event. The chance increases with accumulated damage, strike damage above six, and knockdowns, capped at 35% for this additional path. Existing rocked and critically low-condition finishes remain. Submission base chance is 5%, with a 3.5-point signature bonus and 0.08-point increase per condition point lost; skill edges and submission limits still apply. These settings live in `fightFinishes` and match the offline defaults.

Run `npm run test:fight-distribution` for a reproducible 110,000-fight balance report in `output/fight-distribution/`. The script uses the actual three-round simulator and current rules, with a 40,000-fight baseline equally weighting matched fighters at 5, 12, 25, and 50 points per attribute; styles and all eight plans are sampled uniformly. It also tests individual styles, plans, an attribute gap, and reduced starting condition. For the validated tuning seed, run `node scripts/fight-outcome-distribution.cjs 10000 output/fight-distribution-tuned 20260909`: the baseline is 47.70% decisions, 32.81% KO/TKOs and 19.49% submissions. These controlled results are not live player outcome statistics.


## Project structure

- `index.html` — application shell, screens, and dialogs
- `css/styles.css` — primary responsive game presentation
- `css/github-steel.css` — clean steel-blue theme refinements
- `js/definitions.js` — fighters, gear, sponsors, and other data catalogs
- `js/game-logic.js` — deterministic state, recovery, progression, and fight rules
- `js/game.js` — browser interaction and rendering
- `js/cage-social.js` — shared Feed and championship integration
- `js/analytics.js` — non-fatal analytics wrapper
- `tests/*.test.js` — Node built-in test-runner validation

Country flag artwork is derived from [OpenMoji](https://openmoji.org), the open-source emoji and icon project, and is used under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Development and validation

Run the complete test suite:

```bash
npm test
```

When changing cached files, update `app-version.json`, package metadata, the service-worker cache version, and `?v=` asset query strings together.

Tale of the Tape shows KO/TKO and submission percentages among wins with a known recorded finish method. Shared fighters use their own career results; seeded fighters use recorded wins against players. Circuit opponents use their recorded wins against you. Missing history displays a dash, and the recorded-win sample size is shown. Estimated American odds compare squared effective attribute totals adjusted for starting condition, bounded to a 5–95% chance; they are a matchup estimate, not a calibrated simulation prediction. Apply `supabase/migrations/20260908200000_tale_of_tape_stats.sql` to enable shared finish statistics and backfill matching saved fight history.

### First-win progression

After the tryout, signing credits the win through the normal fight rewards code. CageReporter announces the debut. View My Career opens the first Victory Pack on Home. Closing the pack opens Train, where the player can spend the first Attribute Point or proceed to Fight. The second fight is unprotected. Recommendations use available non-title opponents at or above the player’s level and classify them by total attributes. Only available categories appear. All normal roster and rematch rules remain active.

Mom follows up after bout two. The third result introduces Goals, the first rematch introduces Rivals, and reaching level three introduces Legacy. These features are already available from Home. Existing fighters who already accepted a build or reserved a name keep their original path.

The opening showcase walkout lasts 1.5 seconds with one entrance beat. Later walkouts last 3 seconds. Entrance music stops before combat starts.

### Landing and career setup

New visitors see one career entry button with a Victory Pack note. Returning fighters see their own portrait and record. Hall of Fame, championship news and feed updates expand on demand. Analytics records `landing_first_pack_viewed` when the reward note becomes visible, `landing_first_pack_clicked` for taps on that part of the button, and `first_victory_pack_earned` on the first win. Existing `fight_started`, `fight_completed`, and `gear_drop_revealed` events cover the remaining reward funnel.

The landing card introduces a fighter portrait, the current shared champion and defense count, and the latest dated Cage Feed post from the last 24 hours. Older, future-dated, or invalid entries are excluded. Empty and unavailable feeds have explicit fallback copy. Champion and feed reads run independently of Start, refresh once per minute while the landing is visible, and stop refreshing after entry. The displayed feed excerpt is shared post text, not a claim about players currently online.

Choose a portrait by swiping, using the arrows or shuffling. Striker, Grappler and Balanced presets each allocate 20 points. Balanced uses the existing Striker tie rule. Custom builds allow 2–8 per attribute. Locking the build leads to a short-notice tryout against VasoJoseMX. Push the pace leads to a TKO, while Take control leads to a submission. The protected win and result ID stay local until a name and hometown are confirmed. The server registers referrals against the new 0–0 identity before the app syncs the 1–0 record. The signed announcement and pack reveal resume across reloads without granting the win again.

Name reservation failures show an inline Retry signing action and preserve the exact submitted name with the saved build. Requests have a 15-second confirmation deadline; eligible failures retry on the browser's online event, while taken manual names ask for a different name. Successful claims confirm that the handle is on the roster immediately; optional profile stats and cosmetic updates run through normal career sync. These changes use the existing identity, feed, and championship endpoints and require no database migration.

Championship results use the confirmed settlement and the player’s booked role, so a stale champion flag cannot turn a lost defense into a win message. Result notices distinguish wins, losses, and unchanged title outcomes. The title-loss notice waits for other overlays, and View Championship returns to and focuses the champion section of the Fight roster.

The pre-fight profile retains its original portrait-and-chart layout, four-column numeric stats, fight-skin row, and full agent read. A shorter portrait and smaller chart save space, and rewards and clearance appear as one wrapping sentence.

After five official results including the tryout, CageReporter awards a lasting nickname on the profile and retirement card. The [nickname guide](how-to-play.html#nicknames) lists all 12 in priority order. Two upsets or two comebacks take priority over Payback (avenge a loss against the same opponent ID), The Finisher (five stoppages mixing knockouts and submissions), The Closer (two third-round stoppages) and The Blitz (three first-round stoppages). Three wins by the same method take priority over The Phenom (5–0), then The Chameleon (win by all three methods). A sole leading method with two wins still earns its specialist nickname. Iron Will covers the remaining records. Existing careers keep earned names or use their earliest five available saved results without inferring missing IDs, rounds or performance flags.

### Repeat retirement fix

Apply `supabase/migrations/20261216110000_career_retirement_event.sql` to fix repeated retirements under one account. The CEO announcement key now includes the career start time. The existing index and old posts remain intact. The client checks the active identity and retirement response before clearing storage. Run `node scripts/verify-retirement-sql.cjs` with an external PGlite installation via `PGLITE_MODULE_PATH` to reproduce the original error and verify the fix in memory. The onboarding changes use existing profile and private save APIs.

A dethroned champion has one immediate rematch against the fighter who took the current reign. This earned rematch bypasses the UTC daily title-attempt wait and the ordinary 24-hour opponent lock; normal fight limits, health, energy, and active-career checks still apply. Booking consumes the right even if that rematch is abandoned or expires. A subsequent belt transfer or a different opponent does not reuse the old right. Apply `supabase/migrations/20260911130000_immediate_title_loss_rematch.sql` before deploying this client change. The migration keeps ordinary title attempts unique per challenger/day and records special rematches with a unique title-loss history ID. No new public table is created.

Post-fight texts keep the 32% chance for ordinary eligible bouts. Title fights and every fifth consecutive win guarantee a text. Mom checks in after the second fight. Forfeits skip messages. Conversations can react to the finish, a comeback, a rematch or a streak ending. The save remembers up to 50 recent conversation IDs to vary senders and lines across sessions. Texts stay read-only.

### Cage Feed and rivalries

Apply `supabase/migrations/20261216235900_living_cage_feed.sql` after the CPU career migration. The browser falls back to the original Feed read while the new RPC is unavailable. No scheduled task is needed. The first active player refresh creates one roundup of the previous UTC day’s recorded KO/TKO, submission and decision results if any exist.

CageReporter covers first-round knockouts, upsets, streaks of 3, 5 and 10, the end of a run of at least five, payback, third meetings and accepted callouts. Forfeits and routine wins below the player’s tier stay off the desk. The title service already announces championship results. Signing, nickname and sponsorship posts keep their existing paths.

The main timeline aims for eight CPU posts, six player posts, three reports, two official or sponsor posts and one career milestone per 20 entries. The mix adapts to recent activity. Incoming callouts and player posts get priority. Automated authors cannot post twice in a row in this view. Mentions keeps the full matching list from the loaded posts. CPU badges identify generated voices, including retired fighters.

- Each CPU has a consistent personality. Reactions use credited results and are limited to one per player and opponent within three hours. Another CPU can comment on a finish. A CPU can answer a public callout after a six-hour cooldown.
- The server uses each active career’s recorded KO/TKO, submission and decision results against that CPU, including earlier meetings to remember finish methods, series scores and changes in level. After 24 hours a previous stoppage loss, a repeat meeting or a player climbing past the booked level can prompt a callout. A player gets at most one such callout per three days and never twice for one result. A subsequent bout closes it, including a match booked from the roster.
- Respond previews a public message that you can redraft under the existing five-post daily limit. Challenge opens the normal matchup screen. Only an incoming callout gets callout rules. Automatic posts spend no player allowance.
- Fresh signings introduce themselves. Promoted fighters ask for tougher opponents. Retiring CPUs share their final record and, when available, the opponent who beat them most often.

Run `npm test` and `node scripts/verify-cpu-careers-sql.cjs` with PGlite to check selection, permissions, settlement, retries and career events.

## Goals, rivalries and legacy

Home has three career views under the portrait on mobile and alongside it on wider screens.

- **Goals** offers three daily challenges and two weekly challenges. The daily set resets at local midnight. The weekly set resets on Monday. Each day, one unfinished daily task can be swapped once, with its progress reset. Eligible professional bouts require an opponent at or above the booked player level. Forfeits and Open Gym sessions never count. Completion automatically awards 1 Aura per daily goal and 3 per weekly goal, capped at 100. The locker room shows the active plan goal for eligible fights.
- **Rivals** groups the latest 200 saved results by fighter ID, with a name fallback for older results. A loss or repeat meeting opens a story. Fight results and the private Cage Feed carry the latest chapter. An available opponent opens the normal matchup preview with all booking rules intact.
- **Legacy** awards 10 points per pro win, 5 per daily challenge and 25 per weekly challenge. Holding the world title earns 500 points and each confirmed defense recorded from this update earns 150. A 20-win streak, a million followers and a full collection earn 250, 300 and 250 respectively. Retiring undefeated with 25 or more wins adds 1,000. Scores unlock Veteran at 100, Headliner at 500, Legend at 1,000 and Immortal at 2,000. Scores and honors have no combat effects.

The additive `careerGoals` field travels with the version 31 career backup. Existing saves start with fresh goals and derive eligible milestones from saved career data. No database migration is needed. Retired fighter cards live separately in this browser under `cage-grind-hall-v1`. The landing screen and new careers can display those cards. Clearing browser data removes them. A failed card write stops retirement, and a failed retirement request rolls back the new card.
