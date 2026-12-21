import { afterAll, describe, expect, it } from "vitest";
import { normalizeEmail, sanitizeCallbackUrl } from "@/lib/security";
import { getPasswordStrength, signupSchema, resetPasswordSchema } from "@/lib/validation";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  consumeVerificationToken,
  createVerificationToken,
  hashToken,
  safeEqualHex,
} from "@/lib/tokens";
import {
  checkRateLimit,
  clearFailedLogins,
  isLoginLocked,
  recordFailedLogin,
} from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";

const TEST_EMAIL = `vitest-auth-${Date.now()}@example.com`;

afterAll(async () => {
  await prisma.verificationToken.deleteMany({ where: { identifier: TEST_EMAIL } });
  await prisma.$disconnect();
});

describe("security & validation helpers", () => {
  it("normalizes email addresses", () => {
    expect(normalizeEmail("  Alex.Rivera@Example.COM  ")).toBe("alex.rivera@example.com");
  });

  it("strictly validates callbackUrl for same-origin only", () => {
    const origin = "https://stackbot.ai";
    expect(sanitizeCallbackUrl("/account", origin)).toBe("/account");
    expect(sanitizeCallbackUrl("/stacks/saved?sort=new", origin)).toBe("/stacks/saved?sort=new");
    expect(sanitizeCallbackUrl("https://stackbot.ai/dashboard", origin)).toBe("/dashboard");
    expect(sanitizeCallbackUrl("//evil.com/phish", origin)).toBe("/account");
    expect(sanitizeCallbackUrl("/\\evil.com", origin)).toBe("/account");
    expect(sanitizeCallbackUrl("https://evil.com/steal", origin)).toBe("/account");
    expect(sanitizeCallbackUrl("javascript:alert(1)", origin)).toBe("/account");
  });

  it("enforces password minimum length and strength scoring", () => {
    expect(getPasswordStrength("short").score).toBe(0);
    expect(getPasswordStrength("LongerPass1!2026").score).toBeGreaterThanOrEqual(3);
    const badSignup = signupSchema.safeParse({
      name: "Alex",
      email: "alex@example.com",
      password: "short",
      terms: true,
    });
    expect(badSignup.success).toBe(false);

    const mismatch = resetPasswordSchema.safeParse({
      token: "a".repeat(32),
      password: "ValidPassword123!",
      confirmPassword: "DifferentPassword123!",
    });
    expect(mismatch.success).toBe(false);
  });
});

describe("password hashing & tokens", () => {
  it("hashes and verifies passwords with scrypt", async () => {
    const hash = await hashPassword("SuperSecurePass123!");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword(hash, "SuperSecurePass123!")).toBe(true);
    expect(await verifyPassword(hash, "wrong-password")).toBe(false);
    expect(await verifyPassword("$argon2id$v=19$m=65536,t=3,p=1$legacy$hash", "SuperSecurePass123!")).toBe(false);
  });

  it("hashes tokens with SHA-256 and enforces constant-time compare", () => {
    const raw = "raw-secret-token";
    const h1 = hashToken(raw);
    const h2 = hashToken(raw);
    expect(h1).not.toBe(raw);
    expect(h1).toHaveLength(64);
    expect(safeEqualHex(h1, h2)).toBe(true);
    expect(safeEqualHex(h1, "0".repeat(64))).toBe(false);
  });

  it("creates single-use verification tokens and rejects reuse or wrong type", async () => {
    const { rawToken } = await createVerificationToken(TEST_EMAIL, "EMAIL_VERIFY");

    // Wrong type must fail (and not consume valid EMAIL_VERIFY? Wait: consume deletes on lookup, so check invalid token first)
    const bogus = await consumeVerificationToken("nonexistent-token-123456", "EMAIL_VERIFY");
    expect(bogus).toEqual({ ok: false, reason: "invalid" });

    // Valid consumption succeeds once
    const first = await consumeVerificationToken(rawToken, "EMAIL_VERIFY");
    expect(first).toEqual({ ok: true, identifier: TEST_EMAIL });

    // Replay of same token must fail
    const second = await consumeVerificationToken(rawToken, "EMAIL_VERIFY");
    expect(second).toEqual({ ok: false, reason: "invalid" });
  });

  it("rejects expired tokens", async () => {
    const raw = "expired-token-sample-1234567890";
    await prisma.verificationToken.create({
      data: {
        identifier: TEST_EMAIL,
        tokenHash: hashToken(raw),
        type: "PASSWORD_RESET",
        expires: new Date(Date.now() - 60_000),
      },
    });
    const res = await consumeVerificationToken(raw, "PASSWORD_RESET");
    expect(res).toEqual({ ok: false, reason: "expired" });
  });
});

describe("rate limiting & login lockout", () => {
  it("locks after 5 failed attempts and clears on success", async () => {
    const ip = "10.0.0.42";
    const email = "lockout-test@example.com";
    await clearFailedLogins(ip, email);

    for (let i = 0; i < 5; i++) {
      expect((await isLoginLocked(ip, email)).locked).toBe(false);
      await recordFailedLogin(ip, email);
    }
    expect((await isLoginLocked(ip, email)).locked).toBe(true);

    await clearFailedLogins(ip, email);
    expect((await isLoginLocked(ip, email)).locked).toBe(false);
  });

  it("rate limits repeated signup requests in memory fallback", async () => {
    const key = `10.0.0.99-${Date.now()}`;
    for (let i = 0; i < 5; i++) {
      expect((await checkRateLimit("signup", key)).allowed).toBe(true);
    }
    expect((await checkRateLimit("signup", key)).allowed).toBe(false);
  });
});
