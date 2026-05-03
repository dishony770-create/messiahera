## The Vision

A dignified, English-language website written in elevated prose, dedicated to the message of the Geulah (Redemption), the identity of the Rebbe of Lubavitch, King Moshiach, and the Seven Noahide Laws given to all humanity. The tone is welcoming and respectful to people of every faith, gender, and age — with a primary audience of Gentiles in the United States.

## Visual Identity — Elegant & Classical

- **Palette:** deep royal navy, ivory parchment, antique gold accents, soft burgundy
- **Typography:** classical serif for headlines (e.g. Cormorant / Playfair), refined sans-serif for body (Inter)
- **Imagery:** Jerusalem skies at dawn, the Western Wall, candlelight, dignified portraits of the Rebbe
- **Feel:** timeless, scholarly, hopeful — like a fine printed periodical

## Site Structure

**1. Home**
- Hero: "The Redemption Has Begun" — short proclamation, elegant CTA buttons (Learn the 7 Laws / Who is the Rebbe / Donate)
- The Announcement: a concise, beautifully typeset statement on the Geulah and the Rebbe as Moshiach
- "Start Here" cards for newcomers (Noahide intro / Geulah intro / Weekly inspiration)
- Featured articles, story of the week, weekly essay
- Newsletter signup, donation strip, footer with contact

**2. The Rebbe — King Moshiach**
- Biography, photographs, key teachings, prophecies fulfilled, miracles, letters

**3. The 7 Noahide Laws**
- Overview page + one page per law (belief in One G-d; prohibition of blasphemy, idolatry, murder, theft, forbidden relations; establishing courts of justice; the law of the limb of a living creature)
- Practical "How to live as a Noahide" guide, FAQs, blessings/prayers, recommended reading

**4. Articles** (filterable archive + individual article pages)
Categories:
- Geulah & Moshiach
- 7 Noahide Laws
- The Rebbe's Teachings & Life
- Current Events & Prophecy
- Stories
- Weekly Essays (Maamarim)

**5. Donate** — secure page powered by Stripe (cards, Apple Pay, Google Pay), one-time + monthly, suggested amounts, dedication option, automatic email receipt

**6. Contact / Chat**
- Floating chat widget on every page
- On-site AI assistant trained on Geulah & Noahide content (answers questions, cites sources, recommends articles)
- "Continue on WhatsApp" button that hands off to the same AI agent inside WhatsApp; a human can take over at any time

## The AI Chatbot (on-site + WhatsApp)

A single AI "brain" speaks in two channels:

- **On-site widget** — opens from a floating button, streams answers in real time, suggests related articles, supports English (and can reply in the visitor's language if they write in another)
- **WhatsApp** — visitors tap "Chat on WhatsApp" and the same AI replies automatically inside their WhatsApp chat. Conversations are saved so a human admin can review and respond manually when needed

The assistant is given a respectful, scholarly persona, refuses to argue or proselytize aggressively, and always points back to authoritative sources.

## Admin Area (private)

- Login-protected dashboard
- Create / edit / publish articles (rich text editor, cover image, category, author)
- View donation history
- View chat conversations (site + WhatsApp), reply manually, mark resolved
- Manage newsletter subscribers

## Security & Trust

- Donation page uses Stripe's hosted, PCI-compliant checkout — no card data ever touches our servers
- Admin area protected by authenticated login with role-based access (only admins can publish or see donations)
- All visitor data (chat history, subscribers) protected by row-level security

---

## Technical Notes

- **Frontend:** React + Vite + Tailwind, design tokens for the classical palette in `index.css`
- **Backend:** Lovable Cloud (Supabase) — tables for `articles`, `categories`, `conversations`, `messages`, `subscribers`, `donations`, `user_roles` (separate roles table, `has_role` security-definer function)
- **AI:** Lovable AI Gateway (default `google/gemini-3-flash-preview`) via a streaming edge function with a system prompt encoding the site's voice and source material
- **Payments:** Lovable's built-in Stripe payments (no account setup required by you beyond the onboarding form) — edge functions for checkout session + webhook to record donations
- **WhatsApp integration:** requires a WhatsApp Business API provider. Recommended path: **Twilio WhatsApp** connector (already supported). After the plan is approved I'll guide you through:
  1. Approving a Twilio WhatsApp sender number (Twilio handles Meta approval)
  2. Connecting Twilio in Lovable
  3. A webhook edge function that receives WhatsApp messages, runs them through the same AI brain, and replies
  - Until the WhatsApp number is approved by Meta (can take a few days), the on-site chatbot and the "Chat on WhatsApp" deep-link button will work; automated WhatsApp replies activate the moment Twilio approves

## Build Order

1. Design system + layout shell (header, footer, typography)
2. Home page + static content pages (Rebbe, 7 Noahide Laws overview + 7 sub-pages)
3. Articles system (DB + public archive + article page) and seed sample content
4. On-site AI chat widget (streaming edge function)
5. Stripe donation page + receipts
6. Admin login + article editor + conversation inbox
7. Twilio WhatsApp webhook → same AI brain
8. Newsletter signup, polish, SEO, accessibility pass