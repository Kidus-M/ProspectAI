import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { conversations, messages } from "@/lib/db/schema";
import { generateMessage } from "@/lib/ai";
import { jsonError } from "@/lib/utils";

const messageSchema = z.object({
  content: z.string().min(1),
  role: z.enum(["prospect_reply", "outreach", "follow_up"]),
  generateFollowUp: z.boolean().default(false)
});

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  const row = await db.query.conversations.findFirst({
    where: and(eq(conversations.id, id), eq(conversations.userId, user.id)),
    with: { prospect: { with: { sources: true } }, offering: true, prompt: true, messages: true }
  });
  return row ? Response.json(row) : jsonError("Conversation not found", 404);
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const { id } = await context.params;
  const body = messageSchema.parse(await request.json());
  const conversation = await db.query.conversations.findFirst({
    where: and(eq(conversations.id, id), eq(conversations.userId, user.id)),
    with: { prospect: true, offering: true, prompt: true, messages: true }
  });
  if (!conversation) return jsonError("Conversation not found", 404);

  const [saved] = await db.insert(messages).values({ conversationId: id, content: body.content, role: body.role }).returning();
  await db.update(conversations).set({ updatedAt: new Date() }).where(eq(conversations.id, id));

  if (!body.generateFollowUp) return Response.json(saved, { status: 201 });

  const contextText = `Offering:\n${conversation.offering.description}\n\nProspect:\n${conversation.prospect.synthesizedContext ?? conversation.prospect.notes ?? conversation.prospect.name}`;
  const history = [...conversation.messages.map((message) => `${message.role}: ${message.content}`), `${body.role}: ${body.content}`];
  const followUp = await generateMessage(conversation.prompt.content, contextText, history);
  const [generated] = await db
    .insert(messages)
    .values({ conversationId: id, content: followUp, role: "follow_up" })
    .returning();
  return Response.json({ saved, generated }, { status: 201 });
}
