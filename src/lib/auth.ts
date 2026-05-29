import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";

export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET || "d2f1b77bbf7a4f7cb1ed57a0f0d7bd61f53ec56b6b6c43c999f5d9c3b8a6f31a",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  database: drizzleAdapter(db, {
    provider: "pg",
    schema
  }),
  emailAndPassword: {
    enabled: true
  },
  user: {
    additionalFields: {}
  },
  plugins: [nextCookies()]
});

export async function getSession() {
  return auth.api.getSession({
    headers: await headers()
  });
}

export async function getCurrentUser() {
  const session = await getSession();
  return session?.user ?? null;
}
