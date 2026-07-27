## Problem

Two issues on the Bnei Noach registration flow (`/community/join`):

1. After successful registration, the UI text still promises redirection to the donations page — that page has been removed. Only the visible copy under the form remains (`communityJoin.afterRegistration`) in EN/HE/FR, all still mentioning "donations page".
2. Many users cannot complete registration. Likely causes visible in the current code:
   - **Duplicate email hard-block**: `community_members.email` is `UNIQUE`. Any user who already registered (or accidentally submitted twice) gets `409 "This email is already registered"` with no recovery path — they can't get their certificate again.
   - **Silent signature failures on mobile**: `signature_data_url` is validated server-side as `length BETWEEN 100 AND 500000`. High‑DPR phones can produce a PNG data URL larger than 500KB from the SignaturePad canvas, causing a generic `400 "Invalid signature"` with no explanation. The pad also has no minimum-stroke check on the client.
   - **Generic error messages**: the client shows a single fallback toast ("Failed to register"), so users don't know what to fix.
   - **No server-side logging** of the actual failure branch, so we're blind to which case is hitting users.

## Fix plan

### 1. Remove donations redirect copy

Update `communityJoin.afterRegistration` in `src/i18n/locales/{en,he,fr}/pages.json` to describe what actually happens now: a certificate is emailed and the user is returned to the home page.

### 2. Allow re-registration / recover certificate for existing emails

In `supabase/functions/submit-community-membership/index.ts`:
- When insert fails with unique violation (`23505`) OR when the email already exists, look up the existing row, regenerate its certificate URL, re-enqueue the certificate email (idempotency key based on member id), and return `success: true` with a friendly note ("we resent your certificate"). No new row is created, no duplicate admin notification.
- Return a clear `code` field on all error responses so the client can localize.

### 3. Make signature payload robust

- **Client** (`src/components/SignaturePad.tsx` + `src/pages/CommunityJoin.tsx`):
  - Downscale/compress the signature before submit: render to an off-screen 600×220 canvas at DPR=1 and export as `image/png`; this reliably stays well under 200KB.
  - Reject signatures with fewer than N points (very short scribbles) client-side with a translated message.
- **Server**: raise the length ceiling to 800000 as a safety net and return a specific `code: "signature_too_large"` / `code: "signature_missing"` instead of one generic message.

### 4. Surface real error reasons to the user

- In `CommunityJoin.tsx`, map response `code` values to translated toasts:
  - `email_already_registered` → "אימייל זה כבר רשום — שלחנו שוב את התעודה למייל שלך" (and localized EN/FR)
  - `invalid_email`, `invalid_name`, `signature_too_large`, `signature_missing`, `server_error`
- Add these keys to `pages.json` under `communityJoin.errors` in all three languages.

### 5. Minimal observability

Add `console.info` lines in the edge function for each rejection branch (name too short, email invalid, signature invalid, duplicate handled, insert error) so future failures show up in function logs. No PII beyond hashed email prefix.

### Out of scope

- No changes to the certificate PDF generator, the admin panel, or the community members table schema.
- No visual redesign of the join page.

## Files touched

- `src/i18n/locales/en/pages.json`, `src/i18n/locales/he/pages.json`, `src/i18n/locales/fr/pages.json` — update `afterRegistration`, add new `errors.*` keys.
- `src/pages/CommunityJoin.tsx` — richer error handling, signature-size downscale before submit.
- `src/components/SignaturePad.tsx` — expose a compressed `toDataURL` variant (or accept size args) used by the join page.
- `supabase/functions/submit-community-membership/index.ts` — duplicate-email recovery, structured `code` responses, logging, raised size limit.
