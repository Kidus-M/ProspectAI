import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { conversations, messages } from "@/lib/db/schema";
import { jsonError } from "@/lib/utils";

const schema = z.object({
  rating: z.number().min(1).max(5).nullable().optional(),
  isFavorite: z.boolean().optional()
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  const body = schema.parse(await request.json());
  const [row] = await db
    .update(messages)
    .set(body)
    .from(conversations)
    .where(and(eq(messages.id, id), eq(messages.conversationId, conversations.id), eq(conversations.userId, user.id)))
    .returning();
  return row ? Response.json(row) : jsonError("Message not found", 404);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  const owned = await db
    .select({ id: messages.id })
    .from(messages)
    .innerJoin(conversations, eq(messages.conversationId, conversations.id))
    .where(and(eq(messages.id, id), eq(conversations.userId, user.id)));
  if (!owned.length) return jsonError("Message not found", 404);
  await db.delete(messages).where(eq(messages.id, id));
  return Response.json({ ok: true });
}
