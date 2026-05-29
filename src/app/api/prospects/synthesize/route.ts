import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { synthesizeProspectContextSafe } from "@/lib/ai";
import { jsonError } from "@/lib/utils";

const sourceSchema = z.object({
  sourceType: z.string().min(1),
  extractedContent: z.string().default("")
});

const schema = z.object({
  sources: z.array(sourceSchema).default([])
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);

  const body = schema.parse(await request.json());
  const synthesis = await synthesizeProspectContextSafe(body.sources);

  return Response.json(synthesis);
}
