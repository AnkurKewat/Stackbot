import { expect, test } from "@playwright/test";
import { createVerificationToken } from "../../src/lib/tokens";
import { prisma } from "../../src/lib/prisma";

test.describe("StackBot authentication flows", () => {
  const email = `e2e-${Date.now()}@example.com`;
  const password = "StrongPassword2026!";
  const nextPassword = "UpdatedPassword2026!";

  test.afterAll(async () => {
    await prisma.verificationToken.deleteMany({ where: { identifier: email } });
    await prisma.user.deleteMany({ where: { email } });
    await prisma.$disconnect();
  });

  test("redirects unauthenticated users from protected routes", async ({ page }) => {
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login\?callbackUrl=%2Faccount/);

    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fdashboard/);

    await page.goto("/stacks/saved");
    await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fstacks%2Fsaved/);
  });

  test("signup, blocks unverified login, verifies email, logs in, resets password", async ({ page }) => {
    // 1. Signup
    await page.goto("/signup");
    await page.getByLabel("Full name").fill("Test Builder");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page).toHaveURL(/\/verify-email\?sent=1/);

    // 2. Unverified login must be blocked
    await page.goto("/login");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByText(/verify your email/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /resend verification email/i })).toBeVisible();

    // 3. Verify token via link
    const { rawToken } = await createVerificationToken(email, "EMAIL_VERIFY");
    await page.goto(`/verify-email?token=${rawToken}`);
    await expect(page.getByText("Email verified")).toBeVisible();

    // Reused token must fail
    await page.goto(`/verify-email?token=${rawToken}`);
    await expect(page.getByText(/invalid or has already been used/i)).toBeVisible();

    // 4. Wrong password shows generic error
    await page.goto("/login");
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("WrongPassword123!");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Invalid email or password.")).toBeVisible();

    // 5. Successful login redirects to /account
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/account/);
    await expect(page.getByText(email)).toBeVisible();

    // Authenticated user redirected away from /login
    await page.goto("/login");
    await expect(page).toHaveURL(/\/account/);

    // 6. Sign out redirects to /?signedOut=1 with toast
    await page.goto("/account");
    await page.getByRole("button", { name: "Sign out", exact: true }).click();
    await expect(page).toHaveURL(/\/\?signedOut=1/);
    await expect(page.getByText("You've been signed out.")).toBeVisible();

    // 7. Forgot & Reset password
    await page.goto("/forgot-password");
    await page.getByLabel("Email address").fill(email);
    await page.getByRole("button", { name: "Send reset link" }).click();
    await expect(page.getByText(/if an account exists/i)).toBeVisible();

    const resetTok = await createVerificationToken(email, "PASSWORD_RESET");
    await page.goto(`/reset-password?token=${resetTok.rawToken}`);
    await page.getByLabel("New password", { exact: true }).fill(nextPassword);
    await page.getByLabel("Confirm new password").fill(nextPassword);
    await page.getByRole("button", { name: "Update password" }).click();
    await expect(page).toHaveURL(/\/login\?reset=1/);

    // 8. Login with new password succeeds
    await page.getByLabel("Email address").fill(email);
    await page.getByLabel("Password", { exact: true }).fill(nextPassword);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/account/);
  });
});
