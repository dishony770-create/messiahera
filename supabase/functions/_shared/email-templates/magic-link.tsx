/// <reference types="npm:@types/react@18.3.1" />

import * as React from 'npm:react@18.3.1'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from 'npm:@react-email/components@0.0.22'

import { styles } from './_styles.ts'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
}

export const MagicLinkEmail = ({
  siteName,
  confirmationUrl,
}: MagicLinkEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Your sign-in link for {siteName}</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.crown}>
          <Text style={styles.crownText}>{siteName}</Text>
          <div style={styles.goldRule} />
        </Section>

        <Heading style={styles.h1}>Your sign-in link</Heading>

        <Text style={styles.lead}>
          Click the button below to sign in to {siteName}. This link will
          expire shortly for your security.
        </Text>

        <Section style={styles.buttonWrap}>
          <Button style={styles.button} href={confirmationUrl}>
            Sign In
          </Button>
        </Section>

        <Hr style={styles.hr} />

        <Text style={styles.footer}>
          If you didn't request this link, you can safely ignore this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default MagicLinkEmail
