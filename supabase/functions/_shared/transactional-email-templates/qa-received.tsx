import * as React from "npm:react@18.3.1";
import { Html, Head, Preview, Body, Container, Heading, Text, Hr } from "npm:@react-email/components@0.0.22";
import type { TemplateEntry } from "./registry.ts";
const Email = ({ name = "", question = "" }: { name?: string; question?: string }) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>We received your question for the rabbi.</Preview>
    <Body style={{ backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" }}>
      <Container style={{ padding: "32px 24px", maxWidth: "600px", color: "#0f172a" }}>
        <Text style={{ color: "#b45309" }}>MESSIAHERA</Text>
        <Heading>Your question was received</Heading>
        <Text>Hello {name || "there"},</Text>
        <Text>Thank you for writing. Your question has been sent to the rabbi:</Text>
        <Text style={{ borderLeft: "3px solid #b45309", paddingLeft: "12px", whiteSpace: "pre-wrap", lineHeight: "1.7" }}>{question}</Text>
        <Hr />
        <Text>We will email you as soon as the answer is ready.</Text>
      </Container>
    </Body>
  </Html>
);
export const template = {
  component: Email,
  subject: "We received your question — MessiahEra",
  displayName: "Q&A question received",
  previewData: { name: "Alex", question: "How can I begin learning?" },
} satisfies TemplateEntry;
