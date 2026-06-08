
## Goal
Completely remove the Donate page, all Donate buttons/links, and related unused code from the site across all languages (EN/HE/FR) and all devices.

## Changes

### 1. Routing & page removal
- `src/App.tsx`: remove `Donate` lazy import and the routes `/donate`, `/donate/thank-you`, `/donate/manage`.
- Delete `src/pages/Donate.tsx`.

### 2. Header & Footer (desktop + mobile)
- `src/components/layout/Header.tsx`: remove the desktop Donate `<Button>` and the mobile Donate button at the bottom of the collapsible nav.
- `src/components/layout/Footer.tsx`: remove the Donate `<li>` link from the Explore list.

### 3. Other CTAs/links pointing to /donate
- `src/pages/Index.tsx`: remove the "Make a Donation" CTA.
- Search the codebase for any remaining `to="/donate"`, `href="/donate"`, `/donate/`, `tc("donate")`, `tc("makeDonation")` references in pages/components and remove the surrounding CTA/section (text-only, no logic).

### 4. i18n cleanup
- Remove `donate` and `makeDonation` keys from `src/i18n/locales/{en,he,fr}/common.json`.
- Remove the `donate` namespace block from `src/i18n/locales/{en,he,fr}/pages.json` if present.

### 5. SEO / sitemap
- `public/sitemap.xml`: remove the `/donate` entry if present.
- `public/llms.txt`: remove the Donate line under Pages and the Donate management line under Optional.
- `scripts/generate-sitemap.ts` and `scripts/seo-check.ts`: remove `/donate` from any URL lists if present.

### 6. Related unused code to delete
Donate currently has no backend wiring (no Stripe, no payment edge functions). Items to remove because they are exclusive to donations and unused elsewhere:
- `src/pages/Donate.tsx` (only file dedicated to donations).
- Any donate-specific imports left dangling after edits.

Items NOT removed (still used elsewhere or admin-only — out of scope of this request):
- `src/pages/AdminDonations.tsx` + `/admin/donations` route and sidebar entry — admin reporting screen, kept unless you confirm you want admin removed too.
- `donations` database table and related migrations — kept (data preservation); no schema changes.

## Verification
- Grep for `donate`, `/donate`, `Donate` across `src/` and `public/` to confirm no leftover references in user-facing code.
- Load `/`, header, footer, and mobile menu in EN/HE/FR to confirm no Donate button appears and no broken links.
- Visit `/donate` to confirm it now resolves to NotFound.

## Question
Do you also want me to remove the **admin Donations dashboard** (`/admin/donations` page + sidebar link + `AdminDonations.tsx`)? Default plan keeps it; say "yes remove admin too" and I will delete it as well.
