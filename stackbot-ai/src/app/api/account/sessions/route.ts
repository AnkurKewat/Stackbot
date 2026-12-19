import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { isSameOriginRequest } from "@/lib/security";

export async function POST(req: Request) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: currentUser.id },
      data: { sessionVersion: { increment: 1 } },
    }),
    prisma.session.deleteMany({ where: { userId: currentUser.id } }),
  ]);

  return NextResponse.json({ ok: true });
}
