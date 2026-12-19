import { auth } from "@/auth";
import { prisma } from "./prisma";

export interface AuthUserSummary {
  id: string;
  name: string | null;
  email: string;
  emailVerified: Date | null;
  hasPassword: boolean;
  image: string | null;
}

export async function getCurrentUser(): Promise<AuthUserSummary | null> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      passwordHash: true,
      image: true,
    },
  });

  if (!user) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    hasPassword: Boolean(user.passwordHash),
    image: user.image,
  };
}
