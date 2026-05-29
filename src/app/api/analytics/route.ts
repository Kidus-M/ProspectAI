import { and, avg, count, desc, eq, gte, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { conversations, messages, offerings, prospects } from "@/lib/db/schema";
import { jsonError } from "@/lib/utils";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const [prospectCount] = await db.select({ value: count() }).from(prospects).where(eq(prospects.userId, user.id));
  const [conversationCount] = await db.select({ value: count() }).from(conversations).where(eq(conversations.userId, user.id));
  const [messageCount] = await db
    .select({ value: count() })
    .from(messages)
    .innerJoin(conversations, eq(messages.conversationId, conversations.id))
    .where(eq(conversations.userId, user.id));
  const [replyCount] = await db
    .select({ value: count() })
    .from(messages)
    .innerJoin(conversations, eq(messages.conversationId, conversations.id))
    .where(and(eq(conversations.userId, user.id), eq(messages.role, "prospect_reply")));
  const [rating] = await db
    .select({ value: avg(messages.rating) })
    .from(messages)
    .innerJoin(conversations, eq(messages.conversationId, conversations.id))
    .where(eq(conversations.userId, user.id));

  const perDay = await db
    .select({ day: sql<string>`to_char(${messages.createdAt}, 'YYYY-MM-DD')`, total: count() })
    .from(messages)
    .innerJoin(conversations, eq(messages.conversationId, conversations.id))
    .where(and(eq(conversations.userId, user.id), gte(messages.createdAt, since)))
    .groupBy(sql`to_char(${messages.createdAt}, 'YYYY-MM-DD')`)
    .orderBy(sql`to_char(${messages.createdAt}, 'YYYY-MM-DD')`);

  const byOffering = await db
    .select({ name: offerings.name, total: count() })
    .from(conversations)
    .innerJoin(offerings, eq(conversations.offeringId, offerings.id))
    .where(eq(conversations.userId, user.id))
    .groupBy(offerings.name)
    .orderBy(desc(count()));

  const recent = await db.query.conversations.findMany({
    where: eq(conversations.userId, user.id),
    with: { prospect: true, messages: true },
    orderBy: [desc(conversations.updatedAt)],
    limit: 6
  });

  return Response.json({
    stats: {
      messages: messageCount.value,
      prospects: prospectCount.value,
      conversations: conversationCount.value,
      replies: replyCount.value,
      averageRating: Number(rating.value ?? 0)
    },
    perDay,
    byOffering,
    recent
  });
}
