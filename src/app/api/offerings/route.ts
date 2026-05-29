import { desc, eq } from "drizzle-orm";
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

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();

  const rows = await db.select().from(offerings).where(eq(offerings.userId, user.id)).orderBy(desc(offerings.updatedAt));
  return Response.json(rows);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();

  const body = schema.parse(await request.json());
  const [row] = await db
    .insert(offerings)
    .values({ ...body, userId: user.id })
    .returning();
  return Response.json(row, { status: 201 });
}
