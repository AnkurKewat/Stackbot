import { Button, Link, Section, Text } from "@react-email/components";
import {
  buttonStyle,
  EmailLayout,
  headingStyle,
  mutedLinkStyle,
  noteStyle,
  paragraphStyle,
} from "./EmailLayout";

interface VerifyEmailProps {
  name?: string | null;
  verifyUrl: string;
}

export function VerifyEmail({ name, verifyUrl }: VerifyEmailProps) {
  const greeting = name ? `Hi ${name},` : "Hi there,";
  return (
    <EmailLayout preview="Verify your email address to activate your StackBot AI account">
      <Text style={headingStyle}>Verify your email address</Text>
      <Text style={paragraphStyle}>
        {greeting} confirm your email address below to finish setting up your StackBot AI account.
      </Text>
      <Section style={{ margin: "20px 0" }}>
        <Button href={verifyUrl} style={buttonStyle}>
          Verify email
        </Button>
      </Section>
      <Text style={noteStyle}>
        This link expires in 24 hours. If the button does not work, copy and paste this link:
      </Text>
      <Link href={verifyUrl} style={mutedLinkStyle}>
        {verifyUrl}
      </Link>
    </EmailLayout>
  );
}
