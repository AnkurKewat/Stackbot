import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { consumeVerificationToken } from "@/lib/tokens";
import { dispatchEmailAsync, sendWelcomeEmail } from "@/lib/email";
import { isSameOriginRequest } from "@/lib/security";

const verifySchema = z.object({
  token: z.string().trim().min(16, "Invalid verification token").max(256),
});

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

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, reason: "invalid", error: "Invalid verification token." }, { status: 400 });
  }

  const consumed = await consumeVerificationToken(parsed.data.token, "EMAIL_VERIFY");
  if (!consumed.ok) {
    return NextResponse.json(
      {
        ok: false,
        reason: consumed.reason,
        error:
          consumed.reason === "expired"
            ? "This verification link has expired. Request a new one below."
            : "This verification link is invalid or has already been used.",
      },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { email: consumed.identifier } });
  if (!user) {
    return NextResponse.json(
      { ok: false, reason: "invalid", error: "Account not found." },
      { status: 400 }
    );
  }

  if (!user.emailVerified) {
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date() },
    });
    dispatchEmailAsync(() => sendWelcomeEmail(user.email, user.name));
  }

  return NextResponse.json({ ok: true });
}
