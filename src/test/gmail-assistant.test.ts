import { describe, expect, it } from 'vitest';
import { mayAccessMailbox, replyRaw, bodyText, parseBatch } from '../../supabase/functions/gmail-assistant/mail';
describe('Gmail review rules', () => {
  it('protects the shared mailbox from ordinary admins and unverified users', () => {
    expect(mayAccessMailbox('super_admin', true)).toBe(true);
    expect(mayAccessMailbox('admin', true)).toBe(false);
    expect(mayAccessMailbox('super_admin', false)).toBe(false);
  });
  it('prepares a reply to the original sender in the original thread without header injection', () => {
    const raw = replyRaw({ id: 'abc', threadId: 'abc', payload: { headers: [{ name: 'From', value: 'Person <person@example.com>' }, { name: 'Subject', value: 'שלום\r\nBcc: attacker@example.com' }, { name: 'Message-ID', value: '<original@example.com>' }] } }, 'תודה רבה');
    const decoded = new TextDecoder().decode(Uint8Array.from(atob(raw.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0)));
    expect(decoded).toContain('To: person@example.com\r\n');
    expect(decoded).toContain('In-Reply-To: <original@example.com>');
    expect(decoded).not.toContain('\r\nBcc:');
    expect(decoded).toContain('תודה רבה');
  });
  it('does not discard failed batch items', () => {
    expect(() => parseBatch('multipart/mixed; boundary=x', '--x\r\nContent-Type: application/http\r\n\r\nHTTP/1.1 403 Forbidden\r\n\r\n{}\r\n--x--')).toThrow('403');
    expect(bodyText({ mimeType: 'text/plain', body: { data: btoa('hello') } })).toBe('hello');
  });
});
