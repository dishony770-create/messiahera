import fs from 'fs';
import path from 'path';

const replacements = [
  // 3. Moshiach & Era of Redemption -> Messiah & Redemption
  { search: /Moshiach & Era of Redemption/g, replace: "Messiah & Redemption" },
  { search: /MOSHIACH & ERA OF REDEMPTION/g, replace: "MESSIAH & REDEMPTION" },

  // 1. Moshiach -> Messiah
  // (We use word boundaries for the general word, but handle MOSHIACHLIFE specially)
  { search: /MOSHIACHLIFE/g, replace: "MESSIAHERA" },
  { search: /MoshiachLife/g, replace: "MessiahEra" },
  { search: /moshiachlife/g, replace: "messiahera" },
  { search: /\bMoshiach\b/g, replace: "Messiah" },
  { search: /\bMOSHIACH\b/g, replace: "MESSIAH" },

  // 2. life -> era (in brand context or where clearly appropriate)
  // In Header.tsx: <span ...>life</span>
  // We'll also look for cases where "life" is used as a brand tag.
];

// Special case for Header.tsx "life" -> "era"
const headerPath = 'src/components/layout/Header.tsx';
if (fs.existsSync(headerPath)) {
  let content = fs.readFileSync(headerPath, 'utf8');
  content = content.replace(/>\s*life\s*</, '>era<');
  fs.writeFileSync(headerPath, content);
  console.log('Updated Header.tsx "life" -> "era"');
}

const filesToProcess = [
  'index.html',
  'src/components/layout/Header.tsx',
  'src/components/layout/Footer.tsx',
  'src/data/articles.tsx',
  'src/data/topics.ts',
  'src/pages/Moshiach.tsx',
  'src/pages/TheRebbe.tsx',
  'src/pages/Index.tsx',
  'src/pages/Articles.tsx',
  'src/pages/CommunityJoin.tsx',
  'public/llms.txt',
  'public/sitemap.xml',
  'supabase/functions/_shared/transactional-email-templates/community-membership-certificate.tsx',
  'supabase/functions/_shared/transactional-email-templates/contact-confirmation.tsx',
  'supabase/functions/_shared/transactional-email-templates/newsletter-weekly-digest.tsx',
  'supabase/functions/_shared/transactional-email-templates/newsletter-welcome.tsx',
  'supabase/functions/generate-community-certificate/index.ts',
];

for (const file of filesToProcess) {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    for (const r of replacements) {
      content = content.replace(r.search, r.replace);
    }
    if (content !== original) {
      fs.writeFileSync(file, content);
      console.log(`Processed ${file}`);
    }
  }
}
