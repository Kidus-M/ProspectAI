import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { offerings } from "@/lib/db/schema";
import { jsonError } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  sourceUrl: z.string().optional().nullable(),
  extractedContent: z.string().optional().nullable()
});

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  const [row] = await db.select().from(offerings).where(and(eq(offerings.id, id), eq(offerings.userId, user.id)));
  return row ? Response.json(row) : jsonError("Offering not found", 404);
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  const body = schema.parse(await request.json());
  const [row] = await db
    .update(offerings)
    .set({ ...body, updatedAt: new Date() })
    .where(and(eq(offerings.id, id), eq(offerings.userId, user.id)))
    .returning();
  return row ? Response.json(row) : jsonError("Offering not found", 404);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  await db.delete(offerings).where(and(eq(offerings.id, id), eq(offerings.userId, user.id)));
  return Response.json({ ok: true });
}
