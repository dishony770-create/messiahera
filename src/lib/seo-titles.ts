export type TitleMetadata = { seo_title?: string | null; short_title?: string | null; meta_description?: string | null; og_image?: string | null };
export const SEO_FIELDS = ['seo_title', 'short_title', 'meta_description', 'og_image'] as const;
export const MAIN_SEO_PAGES = [ ['/', 'Home'], ['/the-rebbe', 'The Rebbe'], ['/seven-laws', '7 Noahide Laws'], ['/join', 'Join'], ['/community/join', 'Community join'], ['/about', 'About'], ['/contact', 'Contact'], ['/articles', 'Articles'], ['/qa', 'Q&A'], ['/moshiach', 'Moshiach'], ['/770', '770'], ['/igrot-kodesh', 'Igrot Kodesh'] ] as const;
export function brandedTitle(title: string) {
  return `${title.trim().replace(/(?:\s*\|\s*MESSIAHERA)+\s*$/i, '').trim()} | MESSIAHERA`;
}
export function plainIntro(text: string) { return text.replace(/<[^>]*>/g, ' ').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[#*_`>]/g, '').replace(/\s+/g, ' ').trim(); }
export function resolveTitles(title: string, intro: string, data: TitleMetadata = {}) {
  return { title, shortTitle: data.short_title?.trim() || title, seoTitle: brandedTitle(data.seo_title?.trim() || title), description: data.meta_description?.trim() || plainIntro(intro).slice(0,150) };
}
export function metadataFields(data: TitleMetadata) { return Object.fromEntries(SEO_FIELDS.map(key => [key, data[key]?.trim() || null])) as TitleMetadata; }
export function titleWarnings(title: string, intro: string, data: TitleMetadata) {
  const warnings: string[] = [];
  if(brandedTitle(data.seo_title || title).length > 60) warnings.push('Google title is longer than the recommended 60 characters (including brand).');
  if((data.short_title || title).length > 40) warnings.push('Short title is longer than the recommended 40 characters.');
  if(!data.meta_description?.trim()) warnings.push(intro.trim() ? 'Description uses the introduction fallback.' : 'Description missing.');
  if((data.meta_description || '').length > 155) warnings.push('Description is longer than the recommended 155 characters.');
  const words = (s:string): string[] => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  if(data.seo_title?.trim() && title.trim() && !words(data.seo_title).some(w => words(title).includes(w))) warnings.push('Headline and Google title share no words. Check that they describe the same topic.');
  return warnings;
}
export function socialImage(value?: string | null, origin = 'https://messiahera.com') {
  if (!value) return undefined;
  try { const u = new URL(value,origin); return ['http:','https:'].includes(u.protocol) ? u.href : undefined; } catch { return undefined; }
}
