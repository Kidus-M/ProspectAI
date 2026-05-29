import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { generateMessage, OpenRouterError } from "@/lib/ai";
import { db, assertDatabaseConfigured } from "@/lib/db";
import { conversations, messages, offerings, prompts, prospects } from "@/lib/db/schema";
import { jsonError } from "@/lib/utils";

const schema = z.object({
  offeringId: z.string().min(1),
  promptId: z.string().min(1),
  prospectId: z.string().min(1),
  conversationId: z.string().optional(),
  adjustment: z.string().optional()
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);
  assertDatabaseConfigured();
  const body = schema.parse(await request.json());

  const [offering] = await db.select().from(offerings).where(and(eq(offerings.id, body.offeringId), eq(offerings.userId, user.id)));
  const [prompt] = await db.select().from(prompts).where(and(eq(prompts.id, body.promptId), eq(prompts.userId, user.id)));
  const [prospect] = await db.select().from(prospects).where(and(eq(prospects.id, body.prospectId), eq(prospects.userId, user.id)));
  if (!offering || !prompt || !prospect) return jsonError("Missing offering, prompt, or prospect", 404);

  const context = `Offering name: ${offering.name}
Offering description:
${offering.description}

Prospect:
${prospect.name}${prospect.title ? `, ${prospect.title}` : ""}${prospect.company ? ` at ${prospect.company}` : ""}

Prospect context:
${prospect.synthesizedContext ?? prospect.notes ?? "No synthesized context yet."}

Adjustment:
${body.adjustment ?? "Default tone and angle."}`;

  let content: string;
  try {
    content = await generateMessage(prompt.content, context);
  } catch (error) {
    if (error instanceof OpenRouterError) {
      const status = error.status === 429 ? 429 : 502;
      return jsonError(
        status === 429
          ? "OpenRouter is temporarily rate-limited for the configured free text model. Try again shortly, set OPENROUTER_TEXT_MODEL to another model, or add provider integrations in OpenRouter."
          : error.message,
        status
      );
    }
    return jsonError(error instanceof Error ? error.message : "Message generation failed", 500);
  }
  let conversationId = body.conversationId;

  if (!conversationId) {
    const [conversation] = await db
      .insert(conversations)
      .values({ userId: user.id, prospectId: prospect.id, offeringId: offering.id, promptId: prompt.id })
      .returning();
    conversationId = conversation.id;
  }

  const [message] = await db.insert(messages).values({ conversationId, content, role: "outreach" }).returning();
  await db.update(conversations).set({ updatedAt: new Date() }).where(eq(conversations.id, conversationId));
  return Response.json({ conversationId, message, content });
}
