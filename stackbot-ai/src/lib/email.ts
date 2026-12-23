import type { ReactElement } from "react";
import { Resend } from "resend";
import { render } from "@react-email/render";
import { VerifyEmail } from "@/emails/VerifyEmail";
import { WelcomeEmail } from "@/emails/WelcomeEmail";
import { ResetPasswordEmail } from "@/emails/ResetPasswordEmail";
import { PasswordChangedEmail } from "@/emails/PasswordChangedEmail";
import { ExistingAccountEmail } from "@/emails/ExistingAccountEmail";
import { getAppOrigin } from "./security";

export interface SendEmailInput {
  to: string;
  subject: string;
  react: ReactElement;
  text: string;
}

let resendClient: Resend | null = null;
function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (!resendClient) resendClient = new Resend(key);
  return resendClient;
}

/**
 * Provider-agnostic email transport. Swap Resend here for SMTP/Nodemailer with zero caller changes.
 * In development without RESEND_API_KEY, logs the plain-text email and action link to the server console.
 */
export async function sendEmail({ to, subject, react, text }: SendEmailInput): Promise<void> {
  const from = process.env.EMAIL_FROM || "StackBot AI <onboarding@resend.dev>";
  const resend = getResend();

  if (!resend) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `\n[DEV EMAIL] To: ${to}\nSubject: ${subject}\nFrom: ${from}\n---\n${text}\n---\n`
      );
      return;
    }
    console.warn(`[EMAIL] RESEND_API_KEY missing in production; skipped email to ${to}`);
    return;
  }

  const html = await render(react);
  const { error } = await resend.emails.send({
    from,
    to,
    subject,
    html,
    text,
  });

  if (error) {
    throw new Error(`Email delivery failed: ${error.message}`);
  }
}

export function dispatchEmailAsync(task: () => Promise<void>) {
  void task().catch((err) => {
    const msg = err instanceof Error ? err.message : "Unknown email error";
    console.error("[EMAIL DISPATCH ERROR]", msg);
  });
}

export async function sendVerificationEmail(to: string, name: string | null, rawToken: string) {
  const appUrl = getAppOrigin();
  const verifyUrl = `${appUrl}/verify-email?token=${encodeURIComponent(rawToken)}`;
  await sendEmail({
    to,
    subject: "Verify your StackBot AI email",
    react: VerifyEmail({ name, verifyUrl }),
    text: `Verify your StackBot AI email address (expires in 24 hours):\n${verifyUrl}`,
  });
}

export async function sendWelcomeEmail(to: string, name: string | null) {
  const appUrl = getAppOrigin();
  await sendEmail({
    to,
    subject: "Welcome to StackBot AI",
    react: WelcomeEmail({ name, appUrl }),
    text: [
      `Welcome to StackBot AI${name ? `, ${name}` : ""}.`,
      `Build a stack: ${appUrl}/#stack-builder`,
      `See new launches: ${appUrl}/#launches`,
      `Free-tier tracker: ${appUrl}/#verification`,
    ].join("\n"),
  });
}

export async function sendPasswordResetEmail(to: string, rawToken: string) {
  const appUrl = getAppOrigin();
  const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
  await sendEmail({
    to,
    subject: "Reset your StackBot AI password",
    react: ResetPasswordEmail({ resetUrl }),
    text: `Reset your StackBot AI password (expires in 30 minutes):\n${resetUrl}\n\nIf you didn't request this, ignore this email.`,
  });
}

export async function sendPasswordChangedEmail(to: string, device: string) {
  const appUrl = getAppOrigin();
  const changedAt = new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC";
  const forgotUrl = `${appUrl}/forgot-password`;
  await sendEmail({
    to,
    subject: "Your StackBot AI password was changed",
    react: PasswordChangedEmail({ changedAt, device, forgotUrl }),
    text: `Your StackBot AI password was changed at ${changedAt} from ${device}.\nWasn't you? Reset your password: ${forgotUrl}`,
  });
}

export async function sendExistingAccountEmail(to: string) {
  const appUrl = getAppOrigin();
  const loginUrl = `${appUrl}/login`;
  const forgotUrl = `${appUrl}/forgot-password`;
  await sendEmail({
    to,
    subject: "Sign-up attempt on your StackBot AI account",
    react: ExistingAccountEmail({ loginUrl, forgotUrl }),
    text: `Someone tried to create a StackBot AI account with your email. Sign in at ${loginUrl} or reset your password at ${forgotUrl}.`,
  });
}
