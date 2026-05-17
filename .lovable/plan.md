## Update root domain to messiahera.com

Replace `moshiachlife.com` with `messiahera.com` across the codebase so SEO, sitemap, share links, and email templates point at the new root domain.

### Files to update

**SEO / metadata**
- `index.html` — `<link rel="canonical">`, `og:url`, JSON-LD `@id`/`url` (currently relative, fine), and any `moshiachlife.com` strings.
- `public/sitemap.xml` — replace every `<loc>` host with `https://messiahera.com`.
- `scripts/generate-sitemap.ts` — update `BASE_URL`.
- `scripts/seo-check.ts` — update hardcoded base URL.

**Frontend**
- `src/components/layout/Footer.tsx` — copyright line `moshiachlife.com` → `messiahera.com`.
- `src/pages/CommunityJoin.tsx` — any references (likely certificate/share URL).

**Edge functions / emails**
- `supabase/functions/_shared/transactional-email-templates/newsletter-weekly-digest.tsx`
- `supabase/functions/generate-community-certificate/index.ts`
- `supabase/functions/send-contact-email/index.ts`
- `supabase/functions/send-transactional-email/index.ts`
- `supabase/functions/send-weekly-newsletter/index.ts`

Replace every `moshiachlife.com` URL with `messiahera.com`. **Email "from" addresses** (e.g. `noreply@moshiachlife.com`) will only be changed if the user confirms the email sending domain is also being switched — otherwise leaving the verified sender domain as-is.

### Things outside the code that you must do manually

1. **Lovable → Project Settings → Domains** — connect `messiahera.com` (and `www.messiahera.com`) and set it as Primary. DNS A records → `185.158.133.1`, plus the `_lovable` TXT record.
2. **Republish** the project so the frontend changes go live.
3. **Google Search Console** — add `messiahera.com` as a new property and resubmit `https://messiahera.com/sitemap.xml`. Keep the old property until traffic migrates.
4. **301 redirect** from `moshiachlife.com` → `messiahera.com` at the DNS/registrar side if you want to preserve SEO from the old domain (keep the old domain connected in Lovable too, or set up a redirect at your registrar).
5. **Email sending domain** — if you also want emails to be sent `from @messiahera.com`, verify the new domain in Lovable Cloud → Emails (DNS DKIM/SPF/DMARC records). Tell me and I'll switch the `from` addresses in the edge functions after the domain is verified.

### Questions before I run it

- Should email `from` addresses also switch to `@messiahera.com`, or keep `@moshiachlife.com` for now?
- Keep the old `moshiachlife.com` connected (for 301 redirect) or fully drop it?
