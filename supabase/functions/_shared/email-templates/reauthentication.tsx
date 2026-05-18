/// <reference types="npm:@types/react@18.3.1" />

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

import { styles, BRAND } from './_styles.ts'

interface ReauthenticationEmailProps {
  siteName?: string
  token: string
}

export const ReauthenticationEmail = ({
  siteName = 'MESSIAHERA',
  token,
}: ReauthenticationEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your verification code</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.crown}>
          <Text style={styles.crownText}>{siteName}</Text>
          <div style={styles.goldRule} />
        </Section>

        <Heading style={styles.h1}>Confirm your identity</Heading>

        <Text style={styles.lead}>
          Use the code below to confirm it's really you.
        </Text>

        <Section style={styles.otpWrap}>
          <Text style={styles.otp}>{token}</Text>
        </Section>

        <Hr style={styles.hr} />

        <Text style={styles.footer}>
          This code expires shortly. If you didn't request it, you can
          safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default ReauthenticationEmail
