import * as React from "npm:react@18.3.1";
import {
  Html,
  Head,
  Preview,
  Body,
  Container,
  Heading,
  Text,
  Button,
  Hr,
} from "npm:@react-email/components@0.0.22";
import type { TemplateEntry } from "./registry.ts";
const Email = ({
  name = "",
  question = "",
  answer = "",
  link = "https://messiahera.com/qa",
}: {
  name?: string;
  question?: string;
  answer?: string;
  link?: string;
}) => (
  <Html lang="en" dir="ltr">
    <Head />
    <Preview>The rabbi has answered your question.</Preview>
    <Body
      style={{ backgroundColor: "#ffffff", fontFamily: "Arial, sans-serif" }}
    >
      <Container
        style={{ padding: "32px 24px", maxWidth: "600px", color: "#0f172a" }}
      >
        <Text style={{ color: "#b45309" }}>MESSIAHERA</Text>
        <Heading>Your question has been answered</Heading>
        <Text>Hello {name},</Text>
        <Text>The rabbi has answered the question you submitted.</Text>
        <Heading as="h2" style={{ fontSize: "20px" }}>
          {question}
        </Heading>
        <Text style={{ whiteSpace: "pre-wrap", lineHeight: "1.7" }}>
          {answer}
        </Text>
        <Hr />
        <Button
          href={link}
          style={{
            backgroundColor: "#0f172a",
            color: "#ffffff",
            padding: "14px 22px",
            borderRadius: "4px",
          }}
        >
          Read the answer
        </Button>
      </Container>
    </Body>
  </Html>
);
export const template = {
  component: Email,
  subject: "The rabbi has answered your question — MessiahEra",
  displayName: "Q&A answer notification",
  previewData: {
    name: "Alex",
    question: "How can I begin learning?",
    answer: "Thank you for your question.",
    link: "https://messiahera.com/qa",
  },
} satisfies TemplateEntry;
