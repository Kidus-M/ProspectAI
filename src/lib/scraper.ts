import { Readability } from "@mozilla/readability";
import * as cheerio from "cheerio";
import { JSDOM } from "jsdom";
import TurndownService from "turndown";
import { cleanMarkdown } from "@/lib/utils";

export type ScrapeResult = {
  sourceType: "github" | "linkedin" | "website";
  title: string;
  content: string;
  warning?: string;
};

function normalizeUrl(url: string) {
  const withProtocol = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  return new URL(withProtocol);
}

async function scrapeGithub(url: URL): Promise<ScrapeResult> {
  const username = url.pathname.split("/").filter(Boolean)[0];
  if (!username) throw new Error("GitHub profile URL is missing a username.");

  const headers = { Accept: "application/vnd.github+json", "User-Agent": "ProspectAI" };
  const [profileRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${username}`, { headers }),
    fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=8`, { headers })
  ]);

  if (!profileRes.ok) throw new Error("GitHub profile could not be fetched.");

  const profile = await profileRes.json();
  const repos = reposRes.ok ? await reposRes.json() : [];
  const repoLines = repos
    .map(
      (repo: { name: string; description?: string; language?: string; stargazers_count?: number }) =>
        `- ${repo.name}${repo.language ? ` (${repo.language})` : ""}: ${repo.description ?? "No description"} - ${repo.stargazers_count ?? 0} stars`
    )
    .join("\n");

  return {
    sourceType: "github",
    title: profile.name || username,
    content: cleanMarkdown(`# ${profile.name || username}\n\n${profile.bio ?? ""}\n\nCompany: ${profile.company ?? "Unknown"}\nLocation: ${profile.location ?? "Unknown"}\nFollowers: ${profile.followers ?? 0}\nPublic repos: ${profile.public_repos ?? 0}\n\n## Recent repositories\n${repoLines}`)
  };
}

async function scrapeWithReadability(url: URL): Promise<ScrapeResult> {
  const response = await fetch(url.toString(), {
    headers: {
      "User-Agent": "ProspectAI research bot; contact through site owner"
    }
  });
  if (!response.ok) throw new Error(`Fetch failed with status ${response.status}`);

  const html = await response.text();
  const dom = new JSDOM(html, { url: url.toString() });
  const article = new Readability(dom.window.document).parse();
  const $ = cheerio.load(html);
  const title = article?.title || $("title").text() || url.hostname;
  const contentHtml = article?.content || $("main").html() || $("body").html() || "";
  const turndown = new TurndownService({ headingStyle: "atx", bulletListMarker: "-" });
  const markdown = cleanMarkdown(turndown.turndown(contentHtml));

  if (markdown.length < 300) {
    throw new Error("Extracted content was too short; trying Jina Reader.");
  }

  return { sourceType: "website", title, content: markdown };
}

async function scrapeWithJina(url: URL): Promise<ScrapeResult> {
  const jinaUrl = `https://r.jina.ai/http://${url.toString().replace(/^https?:\/\//, "")}`;
  const response = await fetch(jinaUrl, { headers: { Accept: "text/plain" } });
  if (!response.ok) throw new Error("Jina Reader fallback failed.");
  const content = cleanMarkdown(await response.text());
  return { sourceType: "website", title: url.hostname, content };
}

export async function scrapeUrl(input: string): Promise<ScrapeResult> {
  const url = normalizeUrl(input);
  const hostname = url.hostname.toLowerCase();

  if (hostname === "github.com" || hostname.endsWith(".github.com")) {
    return scrapeGithub(url);
  }

  if (hostname.includes("linkedin.com")) {
    return {
      sourceType: "linkedin",
      title: "LinkedIn profile",
      content:
        "LinkedIn blocks most automated scraping. Upload a screenshot of the public profile for reliable Vision AI extraction.",
      warning: "Use screenshot upload for LinkedIn."
    };
  }

  try {
    return await scrapeWithReadability(url);
  } catch {
    return scrapeWithJina(url);
  }
}
