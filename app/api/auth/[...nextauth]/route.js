/**
 * The code below is only compatible with NextAuth v4.
 * Subtle changes are applied in order to achieve compatibility with v5, which is the version used in the lock file.
 * 
 * import NextAuth from "next-auth";
 * import { authOptions } from "@/auth";
 * 
 * const handler = NextAuth(authOptions); 
 * 
 * export { handler as GET, handler as POST };
 */

// This is the code snippet compatible with v5
import NextAuth from "next-auth";
import { authOptions } from "@/auth";

const { handlers } = NextAuth(authOptions); // Take the "handlers" property out of the object.

// Next.js expects the exports named 'GET' and 'POST' to be callable functions.
// The next two lines give Next.js the individual functions it needs. 
export const GET = handlers.GET;
export const POST = handlers.POST;
