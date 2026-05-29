import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { conversations } from "@/lib/db/schema";
import { jsonError } from "@/lib/utils";

const schema = z.object({
  prospectId: z.string().min(1),
  offeringId: z.string().min(1),
  promptId: z.string().min(1)
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const rows = await db.query.conversations.findMany({
    where: eq(conversations.userId, user.id),
    with: { prospect: true, offering: true, prompt: true, messages: true },
    orderBy: [desc(conversations.updatedAt)]
  });
  return Response.json(rows);
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const body = schema.parse(await request.json());
  const [row] = await db.insert(conversations).values({ ...body, userId: user.id }).returning();
  return Response.json(row, { status: 201 });
}
