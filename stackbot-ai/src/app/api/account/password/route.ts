import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/password";
import { dispatchEmailAsync, sendPasswordChangedEmail } from "@/lib/email";
import { isSameOriginRequest } from "@/lib/security";
import { changePasswordSchema, passwordSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const dbUser = await prisma.user.findUnique({ where: { id: currentUser.id } });
  if (!dbUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let nextPassword: string;

  if (dbUser.passwordHash) {
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }
    const matches = await verifyPassword(dbUser.passwordHash, parsed.data.currentPassword);
    if (!matches) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }
    nextPassword = parsed.data.newPassword;
  } else {
    // OAuth-only account setting a password for the first time
    const raw = (body as { newPassword?: string; confirmPassword?: string }) ?? {};
    const pw = passwordSchema.safeParse(raw.newPassword);
    if (!pw.success) {
      return NextResponse.json({ error: pw.error.issues[0]?.message || "Invalid password" }, { status: 400 });
    }
    if (pw.data !== raw.confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match" }, { status: 400 });
    }
    nextPassword = pw.data;
  }

  const passwordHash = await hashPassword(nextPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: dbUser.id },
      data: {
        passwordHash,
        sessionVersion: { increment: 1 },
      },
    }),
    prisma.session.deleteMany({ where: { userId: dbUser.id } }),
  ]);

  const ua = req.headers.get("user-agent")?.slice(0, 120) || "Unknown browser";
  dispatchEmailAsync(() => sendPasswordChangedEmail(dbUser.email, ua));

  return NextResponse.json({ ok: true });
}
