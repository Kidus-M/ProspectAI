import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { extractFromScreenshot } from "@/lib/ai";
import { jsonError } from "@/lib/utils";

const schema = z.object({ image: z.string().min(50) });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const { image } = schema.parse(await request.json());
    return Response.json(await extractFromScreenshot(image));
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Screenshot extraction failed", 400);
  }
}
