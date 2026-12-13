export { acceptsAllCommandments } from '../../supabase/functions/_shared/community-acceptance';

/** Suggest only known domain typos; never silently replace the visitor’s email. */
export function suggestedEmail(email: string): string | null {
  const [name, domain, extra] = email.trim().split('@');
  const corrections: Record<string, string> = {
    'gmail.cpom': 'gmail.com', 'gmail.con': 'gmail.com', 'gmial.com': 'gmail.com',
    'gmal.com': 'gmail.com', 'hotmail.con': 'hotmail.com', 'outlook.con': 'outlook.com',
    'yahoo.con': 'yahoo.com',
  };
  return name && !extra && corrections[domain?.toLowerCase()] ? `${name}@${corrections[domain.toLowerCase()]}` : null;
}

export function typedSignatureMatches(signature: string, fullName: string): boolean {
  const normalize = (value: string) => value.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
  return normalize(fullName).length >= 2 && normalize(signature) === normalize(fullName);
}

export function typedSignatureImage(name: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 600; canvas.height = 220;
  const context = canvas.getContext('2d');
  if (!context) return '';
  context.fillStyle = getComputedStyle(document.documentElement).color;
  const heading = document.querySelector('h1') || document.documentElement;
  context.font = `italic 36px ${getComputedStyle(heading).fontFamily}`;
  context.textAlign = 'center';
  context.fillText(name.trim(), 300, 125, 540);
  return canvas.toDataURL('image/png');
}
