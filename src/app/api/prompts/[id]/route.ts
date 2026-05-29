import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { prompts } from "@/lib/db/schema";
import { jsonError } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(1),
  content: z.string().min(1),
  isDefault: z.boolean().default(false)
});

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  const [row] = await db.select().from(prompts).where(and(eq(prompts.id, id), eq(prompts.userId, user.id)));
  return row ? Response.json(row) : jsonError("Prompt not found", 404);
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  const body = schema.parse(await request.json());
  if (body.isDefault) await db.update(prompts).set({ isDefault: false }).where(eq(prompts.userId, user.id));
  const [row] = await db
    .update(prompts)
    .set({ ...body, updatedAt: new Date() })
    .where(and(eq(prompts.id, id), eq(prompts.userId, user.id)))
    .returning();
  return row ? Response.json(row) : jsonError("Prompt not found", 404);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  await db.delete(prompts).where(and(eq(prompts.id, id), eq(prompts.userId, user.id)));
  return Response.json({ ok: true });
}
