## Add French (FR) as a third site language

Add French alongside the existing English and Hebrew, end-to-end across the i18n system, the language toggle, and HTML metadata — without changing any non-translation behavior.

### 1. Create French translation files
Create `src/i18n/locales/fr/` with French translations mirroring the English files exactly (same keys/structure):
- `common.json`
- `nav.json`
- `footer.json`
- `home.json`
- `startHere.json`
- `noahide.json`
- `newsletter.json`

All user-facing strings translated to French. Hebrew/Torah terms (Rebbe, Moshiach, Noahide, Igrot Kodesh, 770, Yechi) kept in their conventional French-Jewish form (e.g. "le Rabbi", "les 7 lois noachides", "le Messie").

### 2. Register French in the i18n config (`src/i18n/index.ts`)
- Import the 7 new `fr/*.json` files.
- Add `"fr"` to `SUPPORTED_LANGUAGES`.
- Add the `fr` resource bundle to `resources`.
- French stays LTR — no change needed to `RTL_LANGUAGES`.

### 3. Upgrade the language toggle to 3 languages
Currently `LanguageToggle.tsx` is a binary EN ↔ HE switch. Replace it with a small dropdown (using the existing shadcn `dropdown-menu`) that lists EN / עברית / FR, highlights the active one, and calls `i18n.changeLanguage(code)`. Both `header` and `mobile` variants supported, same visual styling (gold accent, uppercase tracking).

Add a `switchToFrench: "FR"` label to `common.json` for EN/HE/FR.

### 4. HTML lang/dir
`HtmlLangSync.tsx` already derives `lang`/`dir` from the active language and uses `RTL_LANGUAGES` — it will Just Work for `fr` (lang="fr", dir="ltr"). No code change required.

### Out of scope
- SEO `Seo.tsx` per-page meta translations, sitemap hreflang tags, and translating page-level content that is currently hardcoded in English inside individual page components (e.g. `TheRebbe.tsx`, `Messiah.tsx`, admin pages, article bodies, email templates). The i18n keys that are already wired up will switch to French; pages with hardcoded English will still show English until separately translated. Happy to do those in a follow-up if you want.

### Technical notes
- No DB / backend / route changes.
- No new dependencies — uses existing `react-i18next`, `i18next-browser-languagedetector`, and shadcn `dropdown-menu`.
- Detector already persists choice to `localStorage` under `i18nextLng`.
