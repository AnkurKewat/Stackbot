import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { createVerificationToken } from "@/lib/tokens";
import { dispatchEmailAsync, sendExistingAccountEmail, sendVerificationEmail } from "@/lib/email";
import { checkRateLimit } from "@/lib/rate-limit";
import { getClientIp, isSameOriginRequest } from "@/lib/security";
import { signupSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rate = await checkRateLimit("signup", ip);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many sign-up attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      { error: firstIssue?.message || "Invalid sign-up input", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { name, email, password } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    // Prevent user enumeration: return the exact same success response and notify the account owner
    dispatchEmailAsync(() => sendExistingAccountEmail(email));
    return NextResponse.json(
      { ok: true, message: "Check your email to verify your account." },
      { status: 200 }
    );
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
  });

  const { rawToken } = await createVerificationToken(user.email, "EMAIL_VERIFY");
  dispatchEmailAsync(() => sendVerificationEmail(user.email, user.name, rawToken));

  return NextResponse.json(
    { ok: true, message: "Check your email to verify your account." },
    { status: 201 }
  );
}
