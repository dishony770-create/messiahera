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

interface Props {
  fullName?: string
  fatherName?: string
  email?: string
  country?: string
  city?: string
  phone?: string
  certificateNumber?: string
  submittedAt?: string
}

const CommunityAdminNotificationEmail = ({
  fullName,
  fatherName,
  email,
  country,
  city,
  phone,
  certificateNumber,
  submittedAt,
}: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>
      New Noahide community member{fullName ? `: ${fullName}` : ''}
    </Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={crown}>
          <Text style={crownText}>{SITE_NAME} · NEW MEMBER</Text>
          <div style={goldRule} />
        </Section>

        <Heading style={h1}>New Noahide community member</Heading>

        {submittedAt && <Text style={timestamp}>{submittedAt}</Text>}

        <Section style={metaBox}>
          {fullName && (
            <Text style={metaRow}>
              <span style={metaLabel}>Name</span>
              <span style={metaValue}>{fullName}</span>
            </Text>
          )}
          {fatherName && (
            <Text style={metaRow}>
              <span style={metaLabel}>Father</span>
              <span style={metaValue}>{fatherName}</span>
            </Text>
          )}
          {email && (
            <Text style={metaRow}>
              <span style={metaLabel}>Email</span>
              <Link href={`mailto:${email}`} style={metaLink}>{email}</Link>
            </Text>
          )}
          {phone && (
            <Text style={metaRow}>
              <span style={metaLabel}>Phone</span>
              <span style={metaValue}>{phone}</span>
            </Text>
          )}
          {(city || country) && (
            <Text style={metaRow}>
              <span style={metaLabel}>Location</span>
              <span style={metaValue}>{[city, country].filter(Boolean).join(', ')}</span>
            </Text>
          )}
          {certificateNumber && (
            <Text style={metaRow}>
              <span style={metaLabel}>Cert #</span>
              <span style={metaValue}>{certificateNumber}</span>
            </Text>
          )}
        </Section>

        <Hr style={hr} />
        <Text style={footer}>This is an automated notification from {SITE_NAME}.</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: CommunityAdminNotificationEmail,
  subject: (data: Record<string, any>) =>
    `New Noahide community member${data?.fullName ? `: ${data.fullName}` : ''}`,
  displayName: 'Community membership — admin notification',
  previewData: {
    fullName: 'David Cohen',
    fatherName: 'Avraham',
    email: 'david@example.com',
    country: 'United States',
    city: 'Brooklyn',
    phone: '+1 555 123 4567',
    certificateNumber: 'BN-000123',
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
const crown: React.CSSProperties = { textAlign: 'center', marginBottom: '32px' }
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
  width: '80px',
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
const metaLink: React.CSSProperties = { ...metaValue, color: '#7a3a45', textDecoration: 'underline' }
const hr: React.CSSProperties = { border: 'none', borderTop: '1px solid #ecdfc4', margin: '24px 0 16px' }
const footer: React.CSSProperties = {
  fontFamily: 'Georgia, serif',
  fontSize: '13px',
  fontStyle: 'italic',
  color: '#666666',
  textAlign: 'center',
  margin: 0,
}
