import { Link, Text } from "@react-email/components";
import { EmailLayout, headingStyle, mutedLinkStyle, noteStyle, paragraphStyle } from "./EmailLayout";

interface ExistingAccountEmailProps {
  loginUrl: string;
  forgotUrl: string;
}

export function ExistingAccountEmail({ loginUrl, forgotUrl }: ExistingAccountEmailProps) {
  return (
    <EmailLayout preview="Sign-up attempt for your existing StackBot AI account">
      <Text style={headingStyle}>You already have an account</Text>
      <Text style={paragraphStyle}>
        Someone tried to sign up for StackBot AI using this email address. Your existing account is safe and no changes
        were made.
      </Text>
      <Text style={noteStyle}>
        <Link href={loginUrl} style={mutedLinkStyle}>
          Sign in to your account
        </Link>{" "}
        or{" "}
        <Link href={forgotUrl} style={mutedLinkStyle}>
          reset your password
        </Link>{" "}
        if you forgot it.
      </Text>
    </EmailLayout>
  );
}
