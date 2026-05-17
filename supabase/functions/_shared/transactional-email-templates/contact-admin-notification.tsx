import * as React from 'npm:react@18.3.1'
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'MESSIAHERA'

interface ContactAdminNotificationProps {
  name?: string
  email?: string
  subject?: string
  message?: string
  reference?: string
  submittedAt?: string
}

const ContactAdminNotificationEmail = ({
  name,
  email,
  subject,
  message,
  reference,
  submittedAt,
}: ContactAdminNotificationProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>
      New contact form submission{name ? ` from ${name}` : ''}
    </Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={crown}>
          <Text style={crownText}>{SITE_NAME} · INBOX</Text>
          <div style={goldRule} />
        </Section>

        <Heading style={h1}>New contact submission</Heading>

        {submittedAt && <Text style={timestamp}>{submittedAt}</Text>}

        <Section style={metaBox}>
          {name && (
            <Text style={metaRow}>
              <span style={metaLabel}>Name</span>
              <span style={metaValue}>{name}</span>
            </Text>
          )}
          {email && (
            <Text style={metaRow}>
              <span style={metaLabel}>Email</span>
              <Link href={`mailto:${email}`} style={metaLink}>
                {email}
              </Link>
            </Text>
          )}
          {subject && (
            <Text style={metaRow}>
              <span style={metaLabel}>Subject</span>
              <span style={metaValue}>{subject}</span>
            </Text>
          )}
        </Section>

        {message && (
          <Section style={messageBox}>
            <Text style={messageLabel}>Message</Text>
            <Text style={messageBody}>{message}</Text>
          </Section>
        )}

        {reference && (
          <Text style={refText}>
            Reference: <span style={refCode}>{reference}</span>
          </Text>
        )}

        <Hr style={hr} />

        <Text style={footer}>
          Reply directly to this email to respond
          {name ? ` to ${name}` : ''}.
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: ContactAdminNotificationEmail,
  subject: (data: Record<string, any>) => {
    const ref = data?.reference ? `[${data.reference}] ` : ''
    const subj = data?.subject || 'New contact submission'
    return `${ref}${subj}`
  },
  displayName: 'Contact form — admin notification',
  previewData: {
    name: 'David Cohen',
    email: 'david@example.com',
    subject: 'A question about the Rebbe',
    message:
      'Shalom, I would love to learn more about the upcoming events.\n\nThank you!',
    reference: 'MSG-A1B2C3D4',
    submittedAt: new Date().toUTCString(),
  },
} satisfies TemplateEntry

const main: React.CSSProperties = {
  backgroundColor: '#ffffff',
  fontFamily: 'Georgia, "Cormorant Garamond", serif',
  color: '#1a1a1a',
  margin: 0,
  padding: 0,
}

const container: React.CSSProperties = {
  maxWidth: '600px',
  margin: '0 auto',
  padding: '40px 32px',
  backgroundColor: '#ffffff',
}

const crown: React.CSSProperties = {
  textAlign: 'center',
  marginBottom: '32px',
}

const crownText: React.CSSProperties = {
  fontFamily: 'Georgia, serif',
  fontSize: '12px',
  letterSpacing: '0.4em',
  color: '#7a3a45',
  textTransform: 'uppercase',
  margin: 0,
  fontWeight: 600,
}

const goldRule: React.CSSProperties = {
  width: '64px',
  height: '2px',
  background: 'linear-gradient(90deg, transparent, #c69a3d, transparent)',
  margin: '12px auto 0',
}

const h1: React.CSSProperties = {
  fontFamily: 'Georgia, "Cormorant Garamond", serif',
  fontSize: '26px',
  fontWeight: 400,
  color: '#1a1a1a',
  textAlign: 'center',
  margin: '0 0 8px',
}

const timestamp: React.CSSProperties = {
  fontFamily: 'Inter, Arial, sans-serif',
  fontSize: '12px',
  color: '#888888',
  textAlign: 'center',
  margin: '0 0 28px',
}

const metaBox: React.CSSProperties = {
  background: '#faf6ec',
  borderLeft: '3px solid #c69a3d',
  padding: '16px 20px',
  margin: '0 0 18px',
  borderRadius: '2px',
}

const metaRow: React.CSSProperties = {
  fontFamily: 'Inter, Arial, sans-serif',
  fontSize: '14px',
  margin: '6px 0',
  lineHeight: 1.5,
}

const metaLabel: React.CSSProperties = {
  display: 'inline-block',
  width: '70px',
  color: '#8a6a2a',
  fontSize: '11px',
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  fontWeight: 600,
}

const metaValue: React.CSSProperties = {
  color: '#1a1a1a',
  fontFamily: 'Georgia, serif',
  fontSize: '15px',
}

const metaLink: React.CSSProperties = {
  ...metaValue,
  color: '#7a3a45',
  textDecoration: 'underline',
}

const messageBox: React.CSSProperties = {
  border: '1px solid #ecdfc4',
  padding: '18px 22px',
  margin: '0 0 20px',
  borderRadius: '2px',
}

const messageLabel: React.CSSProperties = {
  fontFamily: 'Inter, Arial, sans-serif',
  fontSize: '11px',
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: '#8a6a2a',
  margin: '0 0 10px',
  fontWeight: 600,
}

const messageBody: React.CSSProperties = {
  fontFamily: 'Georgia, serif',
  fontSize: '15px',
  lineHeight: 1.65,
  color: '#1a1a1a',
  whiteSpace: 'pre-wrap',
  margin: 0,
}

const refText: React.CSSProperties = {
  fontFamily: 'Inter, Arial, sans-serif',
  fontSize: '12px',
  color: '#888888',
  textAlign: 'center',
  margin: '0 0 12px',
}

const refCode: React.CSSProperties = {
  fontFamily: 'Menlo, Consolas, monospace',
  letterSpacing: '0.15em',
  color: '#7a3a45',
}

const hr: React.CSSProperties = {
  border: 'none',
  borderTop: '1px solid #ecdfc4',
  margin: '24px 0 16px',
}

const footer: React.CSSProperties = {
  fontFamily: 'Georgia, serif',
  fontSize: '13px',
  fontStyle: 'italic',
  color: '#666666',
  textAlign: 'center',
  margin: 0,
}
