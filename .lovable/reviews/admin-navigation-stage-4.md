# Admin navigation — stage 4

Five English groups share navigation metadata with the layout title. Content Insights links to the existing Analytics tab; query-aware matching selects exactly one Analytics entry. Empty permission-filtered groups do not render. Existing permission keys, server access controls and routes are unchanged.

Donations, WhatsApp and Article Views remain accessible by their original routes but no longer appear in daily navigation. Legacy views links in Analytics and Articles require the existing views permission. Collapsed links retain accessible labels and tooltips. Mobile links close the drawer; it has a screen-reader title.

## Verification
- All 74 tests passed, including seven navigation rules covering permission combinations, hidden metadata, nested routes and query matching.
- Authenticated browser checks passed at 1280, 768 and 375px: five groups, direct Insights link, unique active state, both legacy links, collapsed tooltip and navigation, mobile navigation without horizontal page overflow.
- No changes to real content, roles, records or report settings were needed.
- Non-super-admin visibility was exercised by pure permission tests, not by signing in as another real administrator.
- Earlier-stage scheduled refreshes, real attributed signup and published traffic comparison remain separate outstanding validations.
