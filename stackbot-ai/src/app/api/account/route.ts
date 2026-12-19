import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";

export async function DELETE(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier: currentUser.email } }),
    prisma.user.delete({ where: { id: currentUser.id } }),
  ]);

  return NextResponse.json({ ok: true });
}
