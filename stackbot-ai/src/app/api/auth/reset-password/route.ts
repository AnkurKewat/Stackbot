import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { consumeVerificationToken } from "@/lib/tokens";
import { dispatchEmailAsync, sendPasswordChangedEmail } from "@/lib/email";
import { isSameOriginRequest } from "@/lib/security";
import { resetPasswordSchema } from "@/lib/validation";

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

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message || "Invalid password reset input" },
      { status: 400 }
    );
  }

  const consumed = await consumeVerificationToken(parsed.data.token, "PASSWORD_RESET");
  if (!consumed.ok) {
    return NextResponse.json(
      {
        error:
          consumed.reason === "expired"
            ? "This reset link has expired. Please request a new one."
            : "This reset link is invalid or has already been used.",
      },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { email: consumed.identifier } });
  if (!user) {
    return NextResponse.json({ error: "Account not found." }, { status: 400 });
  }

  const passwordHash = await hashPassword(parsed.data.password);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        sessionVersion: { increment: 1 },
        // Verifying reset link also proves email ownership if not already verified
        emailVerified: user.emailVerified ?? new Date(),
      },
    }),
    prisma.session.deleteMany({ where: { userId: user.id } }),
    prisma.verificationToken.deleteMany({ where: { identifier: user.email } }),
  ]);

  const ua = req.headers.get("user-agent")?.slice(0, 120) || "Unknown browser";
  dispatchEmailAsync(() => sendPasswordChangedEmail(user.email, ua));

  return NextResponse.json({ ok: true });
}
