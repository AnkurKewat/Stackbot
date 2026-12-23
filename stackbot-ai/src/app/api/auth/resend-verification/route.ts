import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createVerificationToken } from "@/lib/tokens";
import { sendVerificationEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, isSameOriginRequest } from "@/lib/security";
import { resendVerificationSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = resendVerificationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const email = parsed.data.email;
  const ip = getClientIp(req);
  const rate = await checkRateLimit("resend", `${ip}:${email}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many verification emails requested. Please wait a few minutes." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (user && !user.emailVerified) {
    const { rawToken } = await createVerificationToken(user.email, "EMAIL_VERIFY");
    try {
      await sendVerificationEmail(user.email, user.name, rawToken);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[RESEND VERIFY FAILED]", err);
      return NextResponse.json(
        { ok: false, error: `Verification email failed: ${msg}` },
        { status: 502 }
      );
    }
  }

  return NextResponse.json({
    ok: true,
    message: "If an unverified account exists for that email, a new verification link has been sent.",
  });
}
