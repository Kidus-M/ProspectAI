import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { prompts } from "@/lib/db/schema";
import { defaultPrompt, jsonError } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(1),
  content: z.string().min(1),
  isDefault: z.boolean().default(false)
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  let rows = await db.select().from(prompts).where(eq(prompts.userId, user.id)).orderBy(desc(prompts.isDefault), desc(prompts.updatedAt));
  if (!rows.length) {
    const [created] = await db
      .insert(prompts)
      .values({ userId: user.id, name: "Default concise outreach", content: defaultPrompt, isDefault: true })
      .returning();
    rows = [created];
  }
  return Response.json(rows);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const body = schema.parse(await request.json());
  if (body.isDefault) await db.update(prompts).set({ isDefault: false }).where(eq(prompts.userId, user.id));
  const [row] = await db.insert(prompts).values({ ...body, userId: user.id }).returning();
  return Response.json(row, { status: 201 });
}
