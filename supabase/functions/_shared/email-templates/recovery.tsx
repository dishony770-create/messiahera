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

interface RecoveryEmailProps {
  siteName: string
  confirmationUrl: string
}

export const RecoveryEmail = ({
  siteName,
  confirmationUrl,
}: RecoveryEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Reset your password for {siteName}</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.crown}>
          <Text style={styles.crownText}>{siteName}</Text>
          <div style={styles.goldRule} />
        </Section>

        <Heading style={styles.h1}>Reset your password</Heading>

        <Text style={styles.lead}>
          We received a request to reset your password for {siteName}.
          Click the button below to choose a new one.
        </Text>

        <Section style={styles.buttonWrap}>
          <Button style={styles.button} href={confirmationUrl}>
            Reset Password
          </Button>
        </Section>

        <Hr style={styles.hr} />

        <Text style={styles.footer}>
          If you didn't request a password reset, you can safely ignore this
          email — your password will remain unchanged.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default RecoveryEmail
