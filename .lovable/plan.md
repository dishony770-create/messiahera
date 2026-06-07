# Complete Translation Sweep (EN / HE / FR)

The Hebrew issue you're seeing on mobile is leftover hardcoded English in several pages and components. I'll wire them all up to the i18n system so HE and FR render fully.

## What's still untranslated

**Pages**
- `Index.tsx` — "Make a Donation" CTA
- `CommunityJoin.tsx` — page title, "Country", "Phone" form labels
- `CampaignLanding.tsx` — SEO title, hero "Take Your Place. Be Counted."
- `ArticleView.tsx` — "Article not found", "Gallery", "Continue Reading", "More from the Library"
- `Unsubscribe.tsx` — SEO title, "Unsubscribe", "Already unsubscribed", "Link not valid", "Back to Home", "Contact us"
- `NoahideLessonPage.tsx` — "Lesson complete", "Back to course home", "Finished studying?"
- `ResetPassword.tsx` — "New password", "Confirm password"

**Components**
- `CommunityMembersCounter.tsx` — "Community members" label
- `VideoCarousel.tsx` — "Previous video" / "Next video" aria-labels
- `ShareButtons.tsx` — "Copy link" aria-label
- `SignaturePad.tsx` — "Sign here using your mouse or finger"
- `Footer.tsx` / `Header.tsx` — "MessiahEra — home" aria-label

## Approach

1. Add the missing keys to the existing namespaces:
   - `pages.json` (en/he/fr) — articleView, unsubscribe, communityJoin, campaign, noahideLesson, resetPassword, index sections
   - `common.json` (en/he/fr) — generic UI: backHome, contactUs, copyLink, previous, next, communityMembers, signHere, homeAriaLabel
2. Refactor each file above to use `useTranslation()` with proper keys (no logic changes — text only).
3. Verify on mobile in Hebrew that the homepage, article view, community join, and lesson pages render fully in Hebrew with correct RTL.

## Not in scope

- Article body content (user-authored CMS content stays in its original language).
- Email templates (separate system).
- Admin panel (internal tool, English only).

Ready to implement when you approve.
