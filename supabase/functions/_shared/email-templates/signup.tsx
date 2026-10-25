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

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

export const SignupEmail = ({
  siteName,
  confirmationUrl,
}: SignupEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>Confirm your email to join {siteName}</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.crown}>
          <Text style={styles.crownText}>{siteName}</Text>
          <div style={styles.goldRule} />
        </Section>

        <Heading style={styles.h1}>Welcome — please confirm your email</Heading>

        <Text style={styles.lead}>
          Thank you for joining {siteName}. Confirm your email below to
          complete your registration and begin receiving teachings on the
          imminent Geulah.
        </Text>

        <Section style={styles.buttonWrap}>
          <Button style={styles.button} href={confirmationUrl}>
            Confirm Email
          </Button>
        </Section>

        <Hr style={styles.hr} />

        <Text style={styles.footer}>
          If you didn't create an account, you can safely ignore this email.
          <br />
          With blessings, the {siteName} Team
        </Text>
      </Container>
    </Body>
  </Html>
)

export default SignupEmail
