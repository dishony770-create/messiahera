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
  Button,
} from 'npm:@react-email/components@0.0.22'
import type { TemplateEntry } from './registry.ts'

const SITE_NAME = 'MESSIAHERA'
const SITE_URL = 'https://messiahera.com'

interface DigestArticle {
  title: string
  excerpt?: string
  url: string
}

interface CustomDigestProps {
  subject?: string
  intro_html?: string
  articles?: DigestArticle[]
}

// Render trusted, pre-sanitized HTML produced server-side from admin markdown.
// Source is restricted to admins via RLS on newsletter_campaigns.
const CustomNewsletterEmail = ({ subject, intro_html, articles = [] }: CustomDigestProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>{subject || `Update from ${SITE_NAME}`}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={crown}>
          <Text style={crownText}>{SITE_NAME}</Text>
          <div style={goldRule} />
        </Section>

        {subject && <Heading style={h1}>{subject}</Heading>}

        {intro_html && (
          <Section
            style={intro}
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: intro_html }}
          />
        )}

        {articles.length > 0 && (
          <>
            {intro_html && <Hr style={hr} />}
            {articles.map((a, i) => (
              <Section key={i} style={card}>
                <Heading as="h2" style={cardTitle}>
                  <Link href={a.url} style={cardLink}>{a.title}</Link>
                </Heading>
                {a.excerpt && <Text style={cardExcerpt}>{a.excerpt}</Text>}
                <Button href={a.url} style={cardButton}>Read article</Button>
              </Section>
            ))}
          </>
        )}

        <Hr style={hr} />

        <Text style={footer}>
          Visit{' '}
          <Link href={SITE_URL} style={footerLink}>
            messiahera.com
          </Link>
          <br />
          With blessings for the imminent Geulah,
          <br />
          The {SITE_NAME} Team
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: CustomNewsletterEmail,
  subject: (data: Record<string, any>) =>
    (typeof data?.subject === 'string' && data.subject.trim()) || `Update from ${SITE_NAME}`,
  displayName: 'Custom newsletter',
  previewData: {
    subject: 'A message from MESSIAHERA',
    intro_html: '<p>Dear friends,</p><p>This week we are pleased to share new reflections with you.</p>',
    articles: [
      {
        title: 'Sample featured article',
        excerpt: 'A brief teaser of the article you are sharing.',
        url: 'https://messiahera.com/articles/sample',
      },
    ],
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
  fontSize: '26px',
  fontWeight: 400,
  color: '#1a1a1a',
  textAlign: 'center',
  margin: '0 0 20px',
}
const intro: React.CSSProperties = {
  fontFamily: 'Georgia, serif',
  fontSize: '15px',
  lineHeight: 1.7,
  color: '#3a3a3a',
  margin: '0 0 16px',
}
const card: React.CSSProperties = {
  borderLeft: '3px solid #c69a3d',
  background: '#faf6ec',
  padding: '20px 22px',
  margin: '0 0 18px',
  borderRadius: '2px',
}
const cardTitle: React.CSSProperties = {
  fontFamily: 'Georgia, serif',
  fontSize: '20px',
  fontWeight: 500,
  color: '#1a1a1a',
  margin: '0 0 8px',
}
const cardLink: React.CSSProperties = {
  color: '#1a1a1a',
  textDecoration: 'none',
}
const cardExcerpt: React.CSSProperties = {
  fontFamily: 'Georgia, serif',
  fontSize: '14px',
  lineHeight: 1.6,
  color: '#3a3a3a',
  margin: '0 0 14px',
}
const cardButton: React.CSSProperties = {
  background: '#7a3a45',
  color: '#ffffff',
  fontFamily: 'Inter, Arial, sans-serif',
  fontSize: '12px',
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  textDecoration: 'none',
  padding: '10px 18px',
  borderRadius: '2px',
  display: 'inline-block',
}
const hr: React.CSSProperties = {
  border: 'none',
  borderTop: '1px solid #ecdfc4',
  margin: '24px 0 20px',
}
const footer: React.CSSProperties = {
  fontFamily: 'Georgia, serif',
  fontSize: '13px',
  fontStyle: 'italic',
  color: '#666666',
  textAlign: 'center',
  margin: 0,
  lineHeight: 1.7,
}
const footerLink: React.CSSProperties = {
  color: '#7a3a45',
  textDecoration: 'underline',
}
