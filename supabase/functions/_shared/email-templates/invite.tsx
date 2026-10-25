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

interface InviteEmailProps {
  siteName: string
  siteUrl: string
  confirmationUrl: string
}

export const InviteEmail = ({
  siteName,
  confirmationUrl,
}: InviteEmailProps) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>You've been invited to join {siteName}</Preview>
    <Body style={styles.main}>
      <Container style={styles.container}>
        <Section style={styles.crown}>
          <Text style={styles.crownText}>{siteName}</Text>
          <div style={styles.goldRule} />
        </Section>

        <Heading style={styles.h1}>You're invited</Heading>

        <Text style={styles.lead}>
          You've been invited to join {siteName} — a community awaiting the
          imminent revelation of the King Messiah. Accept the invitation
          below to create your account.
        </Text>

        <Section style={styles.buttonWrap}>
          <Button style={styles.button} href={confirmationUrl}>
            Accept Invitation
          </Button>
        </Section>

        <Hr style={styles.hr} />

        <Text style={styles.footer}>
          If you weren't expecting this invitation, you can safely ignore
          this email.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default InviteEmail
