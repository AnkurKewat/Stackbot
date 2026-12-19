import { Link, Text } from "@react-email/components";
import { EmailLayout, headingStyle, mutedLinkStyle, noteStyle, paragraphStyle } from "./EmailLayout";

interface PasswordChangedEmailProps {
  changedAt: string;
  device: string;
  forgotUrl: string;
}

export function PasswordChangedEmail({ changedAt, device, forgotUrl }: PasswordChangedEmailProps) {
  return (
    <EmailLayout preview="Your StackBot AI password was changed">
      <Text style={headingStyle}>Your password was changed</Text>
      <Text style={paragraphStyle}>
        This is a confirmation that your StackBot AI account password was updated and all existing sessions were signed
        out.
      </Text>
      <Text style={{ ...noteStyle, margin: "0 0 14px", color: "#111113" }}>
        Time: {changedAt}
        <br />
        Device: {device}
      </Text>
      <Text style={noteStyle}>
        Wasn&apos;t you?{" "}
        <Link href={forgotUrl} style={mutedLinkStyle}>
          Reset your password immediately
        </Link>
        .
      </Text>
    </EmailLayout>
  );
}
