import { Link, Section, Text } from "@react-email/components";
import { EmailLayout, headingStyle, mutedLinkStyle, paragraphStyle } from "./EmailLayout";

interface WelcomeEmailProps {
  name?: string | null;
  appUrl: string;
}

export function WelcomeEmail({ name, appUrl }: WelcomeEmailProps) {
  const base = appUrl.replace(/\/+$/, "");
  return (
    <EmailLayout preview="Your StackBot AI account is verified and ready">
      <Text style={headingStyle}>Welcome to StackBot AI{name ? `, ${name}` : ""}</Text>
      <Text style={paragraphStyle}>
        StackBot tracks newly launched AI tools, verifies real free-tier limits, and builds workflows tailored to your
        goals.
      </Text>
      <Section style={{ margin: "16px 0" }}>
        <Text style={{ ...paragraphStyle, margin: "0 0 8px" }}>
          1.{" "}
          <Link href={`${base}/#stack-builder`} style={mutedLinkStyle}>
            Build a stack
          </Link>{" "}
          — compose a workflow with verified free alternatives.
        </Text>
        <Text style={{ ...paragraphStyle, margin: "0 0 8px" }}>
          2.{" "}
          <Link href={`${base}/#launches`} style={mutedLinkStyle}>
            See new launches
          </Link>{" "}
          — inspect newly indexed tools and tier updates.
        </Text>
        <Text style={{ ...paragraphStyle, margin: "0" }}>
          3.{" "}
          <Link href={`${base}/#verification`} style={mutedLinkStyle}>
            Free-tier tracker
          </Link>{" "}
          — review audited limits and reset schedules.
        </Text>
      </Section>
    </EmailLayout>
  );
}
