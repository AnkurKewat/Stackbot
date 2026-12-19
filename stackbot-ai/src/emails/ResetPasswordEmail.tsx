import { Button, Link, Section, Text } from "@react-email/components";
import {
  buttonStyle,
  EmailLayout,
  headingStyle,
  mutedLinkStyle,
  noteStyle,
  paragraphStyle,
} from "./EmailLayout";

interface ResetPasswordEmailProps {
  resetUrl: string;
}

export function ResetPasswordEmail({ resetUrl }: ResetPasswordEmailProps) {
  return (
    <EmailLayout preview="Reset your StackBot AI password">
      <Text style={headingStyle}>Reset your password</Text>
      <Text style={paragraphStyle}>
        We received a request to reset the password for your StackBot AI account. Use the button below to choose a new
        password.
      </Text>
      <Section style={{ margin: "20px 0" }}>
        <Button href={resetUrl} style={buttonStyle}>
          Reset password
        </Button>
      </Section>
      <Text style={noteStyle}>
        This link expires in 30 minutes. If you didn&apos;t request this, ignore this email — your password will stay
        unchanged.
      </Text>
      <Link href={resetUrl} style={mutedLinkStyle}>
        {resetUrl}
      </Link>
    </EmailLayout>
  );
}
