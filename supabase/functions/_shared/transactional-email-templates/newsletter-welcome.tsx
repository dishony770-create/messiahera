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

const NewsletterWelcomeEmail = () => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Welcome to the {SITE_NAME} weekly inspiration</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={crown}>
          <Text style={crownText}>{SITE_NAME}</Text>
          <div style={goldRule} />
        </Section>

        <Heading style={h1}>Welcome to our weekly inspiration</Heading>

        <Text style={lead}>
          Thank you for joining the {SITE_NAME} community. Each week we will
          send you a curated selection of new articles, teachings of the
          Rebbe, and reflections on the imminent Geulah — straight to your
          inbox.
        </Text>

        <Text style={body}>
          May the King Messiah be revealed speedily in our days.
        </Text>

        <Hr style={hr} />

        <Text style={footer}>
          With blessings,
          <br />
          The {SITE_NAME} Team
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: NewsletterWelcomeEmail,
  subject: 'Welcome to MOSHIACHLIFE — your weekly inspiration awaits',
  displayName: 'Newsletter welcome',
  previewData: {},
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
  fontFamily: 'Georgia, serif',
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
  margin: '0 0 24px',
}
const body: React.CSSProperties = {
  fontFamily: 'Georgia, serif',
  fontSize: '15px',
  lineHeight: 1.6,
  color: '#3a3a3a',
  textAlign: 'center',
  margin: '0 0 24px',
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
