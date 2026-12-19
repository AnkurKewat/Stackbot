import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { authConfig } from "./auth.config";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { loginSchema } from "@/lib/validation";
import { getClientIp } from "@/lib/security";
import {
  checkRateLimit,
  clearFailedLogins,
  isLoginLocked,
  recordFailedLogin,
} from "@/lib/rate-limit";

class EmailUnverifiedError extends CredentialsSignin {
  code = "email_unverified";
}

class RateLimitError extends CredentialsSignin {
  code = "rate_limited";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  providers: [
    ...authConfig.providers,
    Credentials({
      name: "Email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        rememberMe: { label: "Remember me", type: "text" },
      },
      async authorize(rawCredentials, req) {
        const parsed = loginSchema.safeParse({
          email: rawCredentials?.email,
          password: rawCredentials?.password,
          rememberMe: rawCredentials?.rememberMe !== "false" && rawCredentials?.rememberMe !== false,
        });
        if (!parsed.success) return null;

        const { email, password, rememberMe } = parsed.data;
        const ip = req ? getClientIp(req) : "127.0.0.1";

        const rate = await checkRateLimit("login", ip);
        const lock = await isLoginLocked(ip, email);
        if (!rate.allowed || lock.locked) {
          throw new RateLimitError();
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || !user.passwordHash) {
          await recordFailedLogin(ip, email);
          return null;
        }

        const passwordOk = await verifyPassword(user.passwordHash, password);
        if (!passwordOk) {
          await recordFailedLogin(ip, email);
          return null;
        }

        // Only reveal unverified state after confirming the password matches (prevents enumeration)
        if (!user.emailVerified) {
          throw new EmailUnverifiedError();
        }

        await clearFailedLogins(ip, email);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          sessionVersion: user.sessionVersion,
          rememberMe,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.sessionVersion = user.sessionVersion ?? 1;
        if (user.rememberMe === false) {
          token.shortExp = Date.now() + 8 * 60 * 60 * 1000;
        } else {
          delete token.shortExp;
        }
        // Ensure Google OAuth users have sessionVersion synced
        if (account?.provider === "google" && user.id) {
          const dbUser = await prisma.user.findUnique({
            where: { id: user.id },
            select: { sessionVersion: true, emailVerified: true },
          });
          if (dbUser) {
            token.sessionVersion = dbUser.sessionVersion;
            if (!dbUser.emailVerified) {
              await prisma.user.update({
                where: { id: user.id },
                data: { emailVerified: new Date() },
              });
            }
          }
        }
        return token;
      }

      if (token.shortExp && Date.now() > Number(token.shortExp)) {
        return null;
      }

      if (process.env.NEXT_RUNTIME !== "edge" && token.id) {
        const dbUser = await prisma.user.findUnique({
          where: { id: String(token.id) },
          select: { sessionVersion: true },
        });
        if (!dbUser || dbUser.sessionVersion !== token.sessionVersion) {
          return null;
        }
      }

      return token;
    },
    session({ session, token }) {
      if (!token?.id) return session;
      session.user.id = String(token.id);
      return session;
    },
  },
});
