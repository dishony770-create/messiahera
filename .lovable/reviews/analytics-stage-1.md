# Analytics stage 1 audit and verification

## Confirmed current behavior
- Article counters use a browser-invoked atomic RPC with per-tab deduplication. They are not read-modify-write counters, but the RPC was executable by anonymous callers and did not validate bots, administrators or visible time.
- Page loads are inserted directly from the browser. Module-local last-path deduplication does not persist across refreshes, and there is no visible-time requirement or server bot filtering.
- Old tables contain 16,893 page loads across 12,285 session IDs and 2,483 article views at audit time. These totals use different definitions and do not identify people.
- SiteTrafficSection approximated visitors from sessions and duration from differences between page loads; this is not measured foreground reading time.
- Bots' actual historical contribution cannot be reconstructed from the old rows. Do not claim a measured percentage.
- qa_searches already stores searches: the earlier claim that all Geula searches disappeared was incorrect.

## Schema and access
- analytics_config: counting_since and disabled public counts flag.
- analytics_events: qualified view/read-depth/foreground time, path, random tab session, device, language, referrer hostname only. No IP/name/email; query strings are not collected.
- analytics_quality_daily: daily filtered-request reason counts, no visitor identity.
- daily_stats: UTC daily path aggregates and aggregate device/language/referrer breakdowns. Topic and format remain unclassified until stage 3.
- New tables enable RLS. Authenticated analytics-permission administrators may read; only service role writes. Public callers cannot read events, summaries or mutate counters directly.
- Old records stay intact; browser increments and page_views inserts are revoked. Legacy ranking stays intact. Built-in Lovable visitor analytics remains untouched.
- Nightly job at 02:31 UTC recomputes the last three UTC dates idempotently for delayed engagement.

## Test plan
- Test 5-second foreground eligibility, hidden-tab pause, refresh deduplication, rolling 30-minute server decision, retries and concurrent views.
- Test signed tickets against immediate, tampered, mismatched-path, invalid-session, bot, preview and authenticated-admin requests.
- Test public read/write denial and analytics-reader access; test daily counts, depth, cumulative time and repeat aggregation.
- Exercise public cards and detail pages without view numbers; exercise authorized English analytics screens, empty/error states, date ranges and legacy labels.
- No bot heuristic proves every reader human; stealth scrapers can pass. A client cannot prove foreground attention cryptographically. Server tickets enforce elapsed time and cumulative caps.
- Session IDs cannot identify returning people. Quality counts are observed collector requests, not percentages of all traffic; client-suppressed preview requests are not in the denominator.
- Independent comparison requires 1–2 weeks of published traffic and matched counting definitions. A 5-second-qualified metric is intentionally smaller than ordinary page loads.

## Verified outcomes
- Live collector tests passed: early/tampered/path-mismatched tickets denied; concurrent views produce one accepted view; retries and cumulative seconds are idempotent; another view after 31 minutes is accepted.
- Bot and preview requests are rejected; a real authenticated admin is excluded; anonymous table reads and old browser writes are denied. The authenticated analytics reader can read config.
- Aggregation ran twice with unchanged results: two qualified views across two dates, one completion and five cumulative seconds. Test rows are removed after checks.
- Signed-in browser checks passed for real aggregate display, English labels, date filter, 375px layout, legacy-only editor and public detail/card count removal.
- Automated tests cover five visible seconds, hidden pauses, session fallback, cancellation, repeat rejection, depth thresholds and cumulative engagement.
- Waiting: first scheduled overnight execution and 1–2 weeks of published-site comparison; stage 2–4 are not part of this turn. Country remains unavailable rather than inferred from client input.

- Empty-state and forced-request-failure browser checks passed after test cleanup; failed traffic reads show an alert rather than fabricated zero. First cron execution awaits its scheduled UTC time.
