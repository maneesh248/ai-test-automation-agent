import { db, users } from "@/db";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  let email = "";
  try {
    const user = await currentUser();
    // Allow client to optionally send name/email, otherwise fall back to Clerk data
    const body = await req.json().catch(() => ({}));
    const name = (body as any).name ?? user?.firstName ?? "";
    email = (body as any).email ?? user?.primaryEmailAddress?.emailAddress ?? "";

    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Check for existing user by email
    const existing = await db.select().from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      // Return the existing user record
      return new Response(JSON.stringify(existing[0]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const inserted = await db
      .insert(users)
      .values({ name, email })
      .returning();
    return new Response(JSON.stringify(inserted[0]), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error(e);
    // If insert failed due to unique email race, return existing record
    if (email && e && typeof e === 'object' && 'message' in e && String(e.message).includes('duplicate')) {
      try {
        const existing = await db.select().from(users).where(eq(users.email, email));
        if (existing.length > 0) {
          return new Response(JSON.stringify(existing[0]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
          });
        }
      } catch {
        // Fall through to structured error response
      }
    }
    const message = e instanceof Error ? e.message : "Failed to create user";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}