import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { conversations, prospects, prospectSources } from "@/lib/db/schema";
import { synthesizeProspectContextSafe } from "@/lib/ai";
import { jsonError } from "@/lib/utils";

const sourceSchema = z.object({
  id: z.string().optional(),
  sourceType: z.string().min(1),
  url: z.string().optional().nullable(),
  screenshotPath: z.string().optional().nullable(),
  extractedContent: z.string().default("")
});

const schema = z.object({
  name: z.string().min(1),
  title: z.string().optional().nullable(),
  company: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  synthesizedContext: z.string().optional().nullable(),
  sources: z.array(sourceSchema).default([]),
  synthesize: z.boolean().default(false)
});

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  const row = await db.query.prospects.findFirst({
    where: and(eq(prospects.id, id), eq(prospects.userId, user.id)),
    with: { sources: true, conversations: true }
  });
  return row ? Response.json(row) : jsonError("Prospect not found", 404);
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  const body = schema.parse(await request.json());
  const synthesis =
    body.synthesize && body.sources.length
      ? await synthesizeProspectContextSafe(body.sources)
      : { synthesizedContext: body.synthesizedContext ?? null, warning: null };

  const [row] = await db
    .update(prospects)
    .set({
      name: body.name,
      title: body.title,
      company: body.company,
      notes: body.notes,
      synthesizedContext: synthesis.synthesizedContext,
      updatedAt: new Date()
    })
    .where(and(eq(prospects.id, id), eq(prospects.userId, user.id)))
    .returning();

  if (!row) return jsonError("Prospect not found", 404);

  await db.delete(prospectSources).where(eq(prospectSources.prospectId, id));
  if (body.sources.length) {
    await db.insert(prospectSources).values(body.sources.map((source) => ({ ...source, id: undefined, prospectId: id })));
  }

  const updated = await db.query.prospects.findFirst({ where: eq(prospects.id, id), with: { sources: true } });
  return Response.json({ ...updated, warning: synthesis.warning });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  await db.delete(conversations).where(and(eq(conversations.prospectId, id), eq(conversations.userId, user.id)));
  await db.delete(prospects).where(and(eq(prospects.id, id), eq(prospects.userId, user.id)));
  return Response.json({ ok: true });
}
