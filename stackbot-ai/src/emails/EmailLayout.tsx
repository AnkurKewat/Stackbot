import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import type { ReactNode } from "react";

interface EmailLayoutProps {
  preview: string;
  children: ReactNode;
}

export function EmailLayout({ preview, children }: EmailLayoutProps) {
  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="light dark" />
        <meta name="supported-color-schemes" content="light dark" />
      </Head>
      <Preview>{preview}</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          {/* Stacked-bars brand mark (pure HTML/CSS, no heavy images) */}
          <Section style={{ marginBottom: "24px" }}>
            <table cellPadding="0" cellSpacing="0" role="presentation">
              <tbody>
                <tr>
                  <td style={{ verticalAlign: "middle", paddingRight: "10px" }}>
                    <div style={{ width: "20px" }}>
                      <div style={{ height: "4px", width: "20px", borderRadius: "2px", backgroundColor: "#111113", marginBottom: "2px" }} />
                      <div style={{ height: "4px", width: "15px", borderRadius: "2px", backgroundColor: "#52525B", marginBottom: "2px" }} />
                      <div style={{ height: "4px", width: "11px", borderRadius: "2px", backgroundColor: "#0E7C4A" }} />
                    </div>
                  </td>
                  <td style={{ verticalAlign: "middle" }}>
                    <Text style={brandTextStyle}>StackBot AI</Text>
                  </td>
                </tr>
              </tbody>
            </table>
          </Section>

          {children}

          <Hr style={hrStyle} />
          <Text style={footerStyle}>
            StackBot AI · Verified AI tool discovery &amp; free-tier workflow builder.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const bodyStyle: React.CSSProperties = {
  backgroundColor: "#FAFAF8",
  color: "#111113",
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif',
  margin: "0",
  padding: "32px 16px",
};

const containerStyle: React.CSSProperties = {
  backgroundColor: "#FFFFFF",
  border: "1px solid #E7E5E0",
  borderRadius: "12px",
  margin: "0 auto",
  maxWidth: "480px",
  padding: "32px",
};

const brandTextStyle: React.CSSProperties = {
  color: "#111113",
  fontSize: "15px",
  fontWeight: 600,
  letterSpacing: "-0.02em",
  margin: "0",
};

const hrStyle: React.CSSProperties = {
  borderColor: "#E7E5E0",
  margin: "28px 0 16px",
};

const footerStyle: React.CSSProperties = {
  color: "#6B6B72",
  fontSize: "12px",
  lineHeight: "18px",
  margin: "0",
};

export const headingStyle: React.CSSProperties = {
  color: "#111113",
  fontSize: "20px",
  fontWeight: 600,
  letterSpacing: "-0.02em",
  lineHeight: "28px",
  margin: "0 0 12px",
};

export const paragraphStyle: React.CSSProperties = {
  color: "#3F3F46",
  fontSize: "15px",
  lineHeight: "24px",
  margin: "0 0 18px",
};

export const buttonStyle: React.CSSProperties = {
  backgroundColor: "#111113",
  borderRadius: "8px",
  color: "#FFFFFF",
  display: "inline-block",
  fontSize: "14px",
  fontWeight: 600,
  padding: "12px 20px",
  textDecoration: "none",
};

export const mutedLinkStyle: React.CSSProperties = {
  color: "#0E7C4A",
  fontSize: "12px",
  lineHeight: "18px",
  wordBreak: "break-all",
};

export const noteStyle: React.CSSProperties = {
  color: "#6B6B72",
  fontSize: "13px",
  lineHeight: "20px",
  margin: "16px 0 0",
};
