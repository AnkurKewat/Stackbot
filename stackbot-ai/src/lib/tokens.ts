import crypto from "node:crypto";
import { prisma } from "./prisma";

export type VerificationTokenType = "EMAIL_VERIFY" | "PASSWORD_RESET";

const EXPIRY_MS: Record<VerificationTokenType, number> = {
  EMAIL_VERIFY: 24 * 60 * 60 * 1000,   // 24 hours
  PASSWORD_RESET: 30 * 60 * 1000,      // 30 minutes
};

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function safeEqualHex(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length || a.length === 0) {
    return false;
  }
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function createVerificationToken(identifier: string, type: VerificationTokenType) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expires = new Date(Date.now() + EXPIRY_MS[type]);

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({
      where: { identifier, type },
    }),
    prisma.verificationToken.create({
      data: {
        identifier,
        tokenHash,
        type,
        expires,
      },
    }),
  ]);

  return { rawToken, expires };
}

export type ConsumeTokenResult =
  | { ok: true; identifier: string }
  | { ok: false; reason: "invalid" | "expired" };

export async function consumeVerificationToken(
  rawToken: string,
  expectedType: VerificationTokenType
): Promise<ConsumeTokenResult> {
  const trimmed = rawToken.trim();
  if (!trimmed) return { ok: false, reason: "invalid" };

  const computedHash = hashToken(trimmed);

  return prisma.$transaction(async (tx) => {
    const record = await tx.verificationToken.findUnique({
      where: { tokenHash: computedHash },
    });

    if (!record || !safeEqualHex(record.tokenHash, computedHash) || record.type !== expectedType) {
      return { ok: false, reason: "invalid" };
    }

    // Single-use: consume immediately regardless of expiration
    await tx.verificationToken.delete({ where: { id: record.id } });

    if (record.expires.getTime() <= Date.now()) {
      return { ok: false, reason: "expired" };
    }

    return { ok: true, identifier: record.identifier };
  });
}
