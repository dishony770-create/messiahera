import * as React from 'npm:react@18.3.1'
import {
  Body, Button, Container, Head, Heading, Html, Preview, Section, Text,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'MoshiachLife — Bnei Noach Community'

interface Props {
  fullName?: string
  certificateNumber?: string
  certificateUrl?: string
}

const CommunityMembershipCertificate = ({ fullName, certificateNumber, certificateUrl }: Props) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Welcome to the Bnei Noach Community — your certificate is ready</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Welcome to the Bnei Noach Community</Heading>
        <Text style={text}>
          {fullName ? `Dear ${fullName},` : 'Dear new member,'}
        </Text>
        <Text style={text}>
          Thank you for accepting the Seven Universal Commandments and joining our growing community of righteous gentiles around the world.
        </Text>
        {certificateNumber && (
          <Section style={certBox}>
            <Text style={certLabel}>Your Certificate Number</Text>
            <Text style={certNumber}>{certificateNumber}</Text>
          </Section>
        )}
        {certificateUrl && (
          <Section style={{ textAlign: 'center', margin: '32px 0' }}>
            <Button href={certificateUrl} style={button}>Download your certificate</Button>
          </Section>
        )}
        <Text style={text}>
          Keep this certificate as a personal token of your commitment. May Hashem bless you and your family.
        </Text>
        <Text style={footer}>With blessings,<br />The {SITE_NAME} Team</Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: CommunityMembershipCertificate,
  subject: 'Your Bnei Noach Community Certificate',
  displayName: 'Community membership certificate',
  previewData: { fullName: 'John Doe', certificateNumber: 'BN-000123', certificateUrl: 'https://example.com/cert' },
} satisfies TemplateEntry

const main = { backgroundColor: '#ffffff', fontFamily: 'Georgia, serif' }
const container = { padding: '32px 28px', maxWidth: '560px' }
const h1 = { fontSize: '24px', fontWeight: 'bold', color: '#5b1a1a', margin: '0 0 24px' }
const text = { fontSize: '15px', color: '#333', lineHeight: '1.6', margin: '0 0 16px' }
const certBox = { background: '#fdf8ee', border: '1px solid #c9a84c', borderRadius: '6px', padding: '20px', textAlign: 'center' as const, margin: '24px 0' }
const certLabel = { fontSize: '12px', color: '#8b6f3a', textTransform: 'uppercase' as const, letterSpacing: '2px', margin: '0 0 8px' }
const certNumber = { fontSize: '22px', fontWeight: 'bold', color: '#5b1a1a', margin: 0, letterSpacing: '1px' }
const button = { backgroundColor: '#5b1a1a', color: '#ffffff', padding: '14px 32px', borderRadius: '4px', textDecoration: 'none', fontSize: '14px', fontWeight: 'bold', letterSpacing: '1px', textTransform: 'uppercase' as const }
const footer = { fontSize: '13px', color: '#888', margin: '32px 0 0', fontStyle: 'italic' as const }
