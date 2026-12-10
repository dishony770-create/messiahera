# Stage 3 — Content insights

## Schema and access plan
- Add nullable analytics topic, format and tone fields plus computed word count/length to existing CMS articles and Q&A; preserve category/topic_slug/content_type and public routing. Existing articles/inbox permissions remain authoritative.
- Catalogue bundled content and lessons privately for analytics without copying their bodies or images. Explicitly unknown metadata stays unclassified.
- Store weights in a dedicated analytics-permission-protected settings row, not public or generic site settings.
- Read nightly summaries only for topic rankings and breakdowns. Capture verified new signups separately without names, emails or IP addresses; never count duplicate subscriptions as conversions.
- Keep the rolling-session qualified view rules and exclusion rules unchanged.

## Test plan
- Score normalization, zero signals/weights, presets, reading-length boundaries, weighted averages, previous-period comparison and sparse-data summary safeguards.
- Verify database fields, grants/RLS, forbidden anonymous access and settings validation; nightly aggregation remains idempotent.
- Exercise English Insights date filters, sliders/presets, save/reload, empty/error states, existing editor classification saving, desktop/tablet/mobile layouts.

## Honest limitations
- Session identifiers reset with the browser tab; cross-visit new/returning identification is not available and must not be fabricated.
- read_90 is scroll depth, not proof of comprehension or video playback.
- Rankings are relative within the selected period, not an absolute measure of reader satisfaction. Fresh measurement needs real published-site traffic.

## Implementation decisions
- Insights extends `/admin/analytics?tab=insights`; existing traffic/legacy view is retained. Navigation regrouping waits for stage 4.
- The reading estimate is continuous at 200 words/minute: short <600 words, medium 600–1599, long 1600+.
- Initial classifications derive from existing categories/topic pages or unmistakable titles; uncertain topics and tones remain unclassified and can be reviewed.
- Quality exclusions are displayed as request counts, not misleading percentages of people.
- Automatic explanations are deterministic and evidence-based; no AI spending or invented advice.
- Editing article metadata preserves the original author; publication review remains unchanged.

## Verification results
- Live database: metadata columns, private grants/RLS, zero-weight rejection, real question totals and anonymous access denial verified.
- Temporary qualified view/read_90/60s engagement produced exactly one view, one completion, 60 seconds and the correct topic/format/length/hour. Repeated aggregation preserved those totals. Temporary rows and their derived summary were removed.
- Authenticated browser: presets/save/reload, date ranges, keyboard sliders, article draft classification, Q&A draft classification and subsequent question edits passed; anonymous reads/RPCs failed. Load-error and empty states were explicitly tested.
- Desktop 1280px, tablet 768px and mobile 375px: no horizontal overflow; no page errors in normal flows.
- Server-signed signup proof, invalid/expired/preview tickets, missing qualified views and stable deduplication tested automatically. Live invalid newsletter and unauthenticated Q&A requests were rejected.
- No actual member or newsletter signup was made during testing, to avoid emails to test recipients. The first genuine attributed signup and scheduled Insights refresh still need published traffic.
- Existing historical questions are included by their actual dates; page-reading measurement still starts at its visible counting-since date.
- Existing legacy counters, public content and routes remain unchanged; original author is preserved when editing article metadata.
