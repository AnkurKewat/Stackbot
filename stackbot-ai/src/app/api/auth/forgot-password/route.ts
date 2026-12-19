import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createVerificationToken } from "@/lib/tokens";
import { dispatchEmailAsync, sendPasswordResetEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, isSameOriginRequest } from "@/lib/security";
import { forgotPasswordSchema } from "@/lib/validation";

const GENERIC_RESPONSE =
  "If an account exists for that email address, we sent a password reset link.";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rate = await checkRateLimit("forgot", ip);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many reset requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user) {
    const { rawToken } = await createVerificationToken(user.email, "PASSWORD_RESET");
    dispatchEmailAsync(() => sendPasswordResetEmail(user.email, rawToken));
  }

  return NextResponse.json({ ok: true, message: GENERIC_RESPONSE });
}
