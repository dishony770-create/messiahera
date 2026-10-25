export type MailPart = { mimeType?: string; body?: { data?: string }; parts?: MailPart[]; headers?: { name: string; value: string }[] };
export type GmailMessage = { id: string; threadId: string; snippet?: string; internalDate?: string; payload?: MailPart };
export function decodeBody(data: string) { return new TextDecoder().decode(Uint8Array.from(atob(data.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))); }
export function header(m: GmailMessage, name: string) { return m.payload?.headers?.find(h => h.name.toLowerCase() === name.toLowerCase())?.value ?? ''; }
export function bodyText(part?: MailPart): string {
  if (!part) return '';
  if (part.mimeType === 'text/plain' && part.body?.data) return decodeBody(part.body.data);
  const children = part.parts ?? [];
  const plain = children.filter(p => p.mimeType === 'text/plain').map(bodyText).join('\n');
  if (plain) return plain;
  const nested = children.map(bodyText).join('\n').trim();
  if (nested) return nested;
  return part.body?.data ? decodeBody(part.body.data).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&') : '';
}
export function summary(m: GmailMessage) { return { id: m.id, threadId: m.threadId, from: header(m, 'From'), subject: header(m, 'Subject'), date: header(m, 'Date'), snippet: m.snippet ?? '' }; }
export function mayAccessMailbox(role: string, verified: boolean) { return verified && role === 'super_admin'; }
export function replyRaw(m: GmailMessage, text: string) {
  const target = header(m, 'Reply-To') || header(m, 'From');
  const address = target.match(/<([^<>\s]+@[^<>\s]+)>/)?.[1] ?? target.trim();
  if (!/^[^\s<>@\r\n]+@[^\s<>@\r\n]+$/.test(address)) throw new Error('Invalid reply address');
  const subject = header(m, 'Subject').replace(/[\r\n]/g, ' ');
  const encoded = btoa(Array.from(new TextEncoder().encode(/^re:/i.test(subject) ? subject : `Re: ${subject}`), b => String.fromCharCode(b)).join(''));
  const messageId = header(m, 'Message-ID').replace(/[\r\n]/g, '');
  const refs = header(m, 'References').replace(/[\r\n]/g, '');
  const raw = [`To: ${address}`, `Subject: =?UTF-8?B?${encoded}?=`, ...(messageId ? [`In-Reply-To: ${messageId}`, `References: ${refs} ${messageId}`] : []), 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', '', text].join('\r\n');
  return btoa(Array.from(new TextEncoder().encode(raw), b => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function parseBatch(contentType: string, text: string): GmailMessage[] {
  const boundary = contentType.match(/boundary="?([^";\s]+)/i)?.[1];
  if (!contentType.startsWith('multipart/mixed') || !boundary) throw new Error('Invalid Gmail batch response');
  return text.split(`--${boundary}`).filter(p => p.includes('HTTP/')).map(part => {
    const start = part.indexOf('HTTP/');
    const http = part.slice(start).replace(/\r\n/g, '\n');
    const status = Number(http.match(/^HTTP\/\S+ (\d+)/)?.[1]);
    const body = http.slice(http.indexOf('\n\n') + 2).trim();
    if (status < 200 || status >= 300 || !status) throw new Error(`Gmail batch item failed (${status})`);
    return JSON.parse(body);
  });
}
