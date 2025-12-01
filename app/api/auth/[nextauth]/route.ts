import NextAuth, { NextAuthOptions } from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import EmailProvider from "next-auth/providers/email"
import { PrismaAdapter } from "@next-auth/prisma-adapter"
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    EmailProvider({
      server: process.env.EMAIL_SERVER,
      from: process.env.EMAIL_FROM,
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user) {
        session.user.id = user.id
        // Check if user is admin
        const isAdmin = user.email === process.env.ADMIN_EMAIL
        session.user.role = isAdmin ? "admin" : "user"
      }
      return session
    },
    async signIn({ user, account }) {
      // For Google OAuth, check if email domain is allowed
      if (account?.provider === "google" && user.email) {
        // You can add domain verification here if needed
        // For now, we'll allow all Google accounts
        return true
      }

      // For email (magic link), check if it's the admin email
      if (account?.provider === "email" && user.email) {
        return user.email === process.env.ADMIN_EMAIL
      }

      return true
    },
  },
  pages: {
    signIn: "/auth/signin",
    verifyRequest: "/auth/verify-request",
  },
  session: {
    strategy: "database",
  },
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
