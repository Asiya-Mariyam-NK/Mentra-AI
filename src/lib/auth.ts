import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { db } from "./db";
import { users } from "./db/schema";
import { eq } from "drizzle-orm";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    // Demo provider for testing without Google OAuth
    Credentials({
      name: "Demo",
      credentials: {
        email: { label: "Email", type: "email" },
        name: { label: "Name", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email) return null;
        const email = credentials.email as string;
        const name = (credentials.name as string) || "Demo User";

        // Upsert user
        const existing = db
          .select()
          .from(users)
          .where(eq(users.email, email))
          .get();

        if (existing) {
          return { id: existing.id, email: existing.email, name: existing.name, image: existing.image };
        }

        const id = crypto.randomUUID();
        db.insert(users)
          .values({ id, email, name })
          .run();

        return { id, email, name, image: null };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        const existing = db
          .select()
          .from(users)
          .where(eq(users.email, user.email))
          .get();

        if (!existing) {
          db.insert(users)
            .values({
              id: user.id || crypto.randomUUID(),
              email: user.email,
              name: user.name,
              image: user.image,
            })
            .run();
        }
      }
      return true;
    },
    async session({ session, token }) {
      if (token?.sub && session.user) {
        // Look up user by email to get our DB id
        const dbUser = db
          .select()
          .from(users)
          .where(eq(users.email, session.user.email!))
          .get();
        if (dbUser) {
          session.user.id = dbUser.id;
        }
      }
      return session;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }
      return token;
    },
  },
  pages: {
    signIn: "/",
  },
  session: {
    strategy: "jwt",
  },
});
