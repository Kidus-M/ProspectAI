import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { jsonError } from "@/lib/utils";
import { scrapeUrl } from "@/lib/scraper";

const schema = z.object({ url: z.string().url().or(z.string().min(3)) });

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Unauthorized", 401);

  try {
    const body = schema.parse(await request.json());
    return Response.json(await scrapeUrl(body.url));
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Scrape failed", 400);
  }
}
