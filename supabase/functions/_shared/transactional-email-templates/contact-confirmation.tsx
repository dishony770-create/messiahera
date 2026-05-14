import * as React from 'npm:react@18.3.1'
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'MOSHIACHLIFE'

interface ContactConfirmationProps {
  name?: string
  subject?: string
  message?: string
  reference?: string
}

const ContactConfirmationEmail = ({
  name,
  subject,
  message,
  reference,
}: ContactConfirmationProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Thank you for reaching out to {SITE_NAME}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={crown}>
          <Text style={crownText}>{SITE_NAME}</Text>
          <div style={goldRule} />
        </Section>

        <Heading style={h1}>
          {name ? `Thank you, ${name}` : 'Thank you for reaching out'}
        </Heading>

        <Text style={lead}>
          Your message has reached us. We read every note with care and will
          respond by email as soon as we are able.
        </Text>

        {(subject || message) && (
          <Section style={quoteBox}>
            {subject && (
              <Text style={quoteLabel}>
                Subject
                <br />
                <span style={quoteValue}>{subject}</span>
              </Text>
            )}
            {message && (
              <Text style={quoteLabel}>
                Your message
                <br />
                <span style={quoteBody}>{message}</span>
              </Text>
            )}
          </Section>
        )}

        {reference && (
          <Text style={refText}>
            Reference: <span style={refCode}>{reference}</span>
          </Text>
        )}

        <Hr style={hr} />

        <Text style={footer}>
          With blessings for the imminent Geulah,
          <br />
          The {SITE_NAME} Team
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: ContactConfirmationEmail,
  subject: 'We received your message — MOSHIACHLIFE',
  displayName: 'Contact form confirmation',
  previewData: {
    name: 'David',
    subject: 'A question about the Rebbe',
    message: 'I would love to learn more about the teachings on Moshiach.',
    reference: 'MSG-A1B2C3D4',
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
  fontSize: '14px',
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
  fontSize: '30px',
  fontWeight: 400,
  color: '#1a1a1a',
  textAlign: 'center',
  margin: '0 0 20px',
}

const lead: React.CSSProperties = {
  fontFamily: 'Georgia, serif',
  fontSize: '16px',
  fontStyle: 'italic',
  lineHeight: 1.7,
  color: '#3a3a3a',
  textAlign: 'center',
  margin: '0 0 28px',
}

const quoteBox: React.CSSProperties = {
  borderLeft: '3px solid #c69a3d',
  background: '#faf6ec',
  padding: '18px 22px',
  margin: '0 0 24px',
  borderRadius: '2px',
}

const quoteLabel: React.CSSProperties = {
  fontFamily: 'Inter, Arial, sans-serif',
  fontSize: '11px',
  letterSpacing: '0.2em',
  textTransform: 'uppercase',
  color: '#8a6a2a',
  margin: '0 0 14px',
}

const quoteValue: React.CSSProperties = {
  display: 'inline-block',
  marginTop: '6px',
  fontFamily: 'Georgia, serif',
  fontSize: '15px',
  fontStyle: 'normal',
  letterSpacing: 'normal',
  textTransform: 'none',
  color: '#1a1a1a',
}

const quoteBody: React.CSSProperties = {
  ...quoteValue,
  whiteSpace: 'pre-wrap',
  lineHeight: 1.6,
}

const refText: React.CSSProperties = {
  fontFamily: 'Inter, Arial, sans-serif',
  fontSize: '12px',
  color: '#888888',
  textAlign: 'center',
  margin: '0 0 20px',
}

const refCode: React.CSSProperties = {
  fontFamily: 'Menlo, Consolas, monospace',
  letterSpacing: '0.15em',
  color: '#7a3a45',
}

const hr: React.CSSProperties = {
  border: 'none',
  borderTop: '1px solid #ecdfc4',
  margin: '28px 0 20px',
}

const footer: React.CSSProperties = {
  fontFamily: 'Georgia, serif',
  fontSize: '14px',
  fontStyle: 'italic',
  color: '#666666',
  textAlign: 'center',
  margin: 0,
}
