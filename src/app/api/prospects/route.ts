import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { prospects, prospectSources } from "@/lib/db/schema";
import { synthesizeProspectContextSafe } from "@/lib/ai";
import { jsonError } from "@/lib/utils";

const sourceSchema = z.object({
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

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const rows = await db.query.prospects.findMany({
    where: eq(prospects.userId, user.id),
    with: { sources: true },
    orderBy: [desc(prospects.updatedAt)]
  });
  return Response.json(rows);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();

  const body = schema.parse(await request.json());
  const synthesis =
    body.synthesize && body.sources.length
      ? await synthesizeProspectContextSafe(body.sources)
      : { synthesizedContext: body.synthesizedContext ?? null, warning: null };

  const [prospect] = await db
    .insert(prospects)
    .values({
      userId: user.id,
      name: body.name,
      title: body.title,
      company: body.company,
      notes: body.notes,
      synthesizedContext: synthesis.synthesizedContext
    })
    .returning();

  if (body.sources.length) {
    await db.insert(prospectSources).values(body.sources.map((source) => ({ ...source, prospectId: prospect.id })));
  }

  const row = await db.query.prospects.findFirst({
    where: eq(prospects.id, prospect.id),
    with: { sources: true }
  });
  return Response.json({ ...row, warning: synthesis.warning }, { status: 201 });
}
