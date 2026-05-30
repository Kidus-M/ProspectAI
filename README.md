# ProspectAI

ProspectAI is a private outreach workspace for researching prospects, collecting useful source material, synthesizing context, generating personalized outreach, and managing replies in one place.

The product flow is:

1. Add an offering that describes what you sell.
2. Add or choose a reusable outreach prompt.
3. Create a prospect profile with notes, public URLs, GitHub profiles, website sources, or profile screenshots.
4. Synthesize the prospect context.
5. Generate an outreach message and continue the conversation with follow-ups.

## Features

- Email and password authentication with Better Auth.
- Offering, prompt, prospect, conversation, and message CRUD.
- Public website extraction with Readability, Cheerio, JSDOM, Turndown, and a Jina Reader fallback.
- GitHub profile extraction through the GitHub public API.
- LinkedIn/profile screenshot extraction through an OpenRouter vision model.
- AI-generated outreach and follow-ups with configurable OpenRouter text models and fallbacks.
- Dashboard metrics for messages, prospects, conversations, replies, average rating, activity, and offering usage.
- Markdown rendering for generated messages, prospect context, cards, and conversation views.
- Client-side cached reads with skeleton loading states for the main workspace screens.
- Monochrome UI built around black, white, and gray surfaces.

## Tech Stack

- Next.js 15 App Router
- React
- TypeScript
- Better Auth
- Drizzle ORM
- PostgreSQL, using the Neon serverless driver
- OpenRouter chat completions
- React Markdown and remark-gfm
- Lucide React icons

## How To Run Locally

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Fill in the environment values listed below, then push the database schema:

```bash
npm run db:push
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`, create an account, and start by adding an offering, a prompt, and a prospect.

If Next starts returning an error such as missing `.next/routes-manifest.json`, stop the dev server, delete the generated `.next` folder, and run `npm run dev` again. That folder is build output and can be safely regenerated.

## Environment Variables

```env
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
BETTER_AUTH_SECRET="replace-with-a-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
OPENROUTER_API_KEY=""
OPENROUTER_TEXT_MODEL="deepseek/deepseek-v4-flash:free"
OPENROUTER_FALLBACK_TEXT_MODELS="moonshotai/kimi-k2.6:free,nvidia/nemotron-nano-9b-v2:free"
OPENROUTER_VISION_MODEL="google/gemma-4-26b-a4b-it:free"
```

- `DATABASE_URL`: PostgreSQL connection string for auth and app data.
- `BETTER_AUTH_SECRET`: Secret used by Better Auth. Use a long random value outside local development.
- `BETTER_AUTH_URL`: Base URL of the app, usually `http://localhost:3000` locally.
- `OPENROUTER_API_KEY`: Required for context synthesis, screenshot extraction, message generation, and follow-ups.
- `OPENROUTER_TEXT_MODEL`: Primary text generation model.
- `OPENROUTER_FALLBACK_TEXT_MODELS`: Comma-separated fallback text models. The app retries these when the primary model is rate-limited or has no available endpoint.
- `OPENROUTER_VISION_MODEL`: Vision model used for screenshot extraction.

## Project Structure

```text
src/
  app/
    (auth)/              Sign-in and sign-up pages
    (dashboard)/         Authenticated workspace pages
    api/                 Route handlers for auth, CRUD, scraping, AI, and analytics
    globals.css          Global monochrome styles, markdown styles, and skeleton styles
  components/
    compose/             Message generation UI
    conversations/       Conversation list, thread, reply input, and follow-up flow
    layout/              Sidebar, topbar, and page header
    offerings/           Offering cards, editor, and scrape workflow
    prompts/             Prompt cards and editor
    prospects/           Prospect cards, editor, source input, and synthesis flow
    ui/                  Shared primitives such as button, card, markdown, skeleton, rating, toast
  hooks/
    use-cached-fetch.ts  Client-side stale-while-refresh cache
    use-debounce.ts      Search debounce helper
    use-toast.ts         Toast helper
  lib/
    ai.ts                OpenRouter integration and model fallback behavior
    auth.ts              Better Auth server setup
    auth-client.ts       Better Auth client setup
    db/                  Drizzle database client and schema
    scraper.ts           GitHub, website, LinkedIn guidance, and Jina fallback extraction
    utils.ts             Shared utilities and default prompt
drizzle/                 Generated migration files and metadata
```

## Architecture Decisions

- **Next.js App Router for full-stack ownership**: The app keeps pages, route handlers, and server-side auth close together. This made it fast to build CRUD screens, authenticated dashboard pages, and API routes without introducing a separate backend service.
- **Better Auth plus Drizzle/Postgres**: Auth and application data share the same database layer. Drizzle gives typed schema definitions while still keeping SQL behavior visible.
- **OpenRouter instead of direct provider SDKs**: OpenRouter lets the app swap models through environment variables and retry fallback models when free providers are rate-limited or temporarily unavailable.
- **Source extraction before generation**: ProspectAI stores extracted source text and synthesized context separately. This makes generated messages explainable and lets users edit the context before using it.
- **Markdown as a first-class display format**: AI outputs and scraped source summaries often contain headings, bullets, links, and code-like snippets. The UI renders that markdown with `react-markdown` and `remark-gfm` instead of showing raw syntax.
- **Small client cache instead of a full data library**: `useCachedFetch` keeps list/detail screens responsive with memory and session storage caching. It is intentionally lightweight for this project size.
- **Skeleton states for perceived speed**: The main workspace pages show skeletons while first-load API calls are in flight, including the long-running compose generation panel.
- **Monochrome visual system**: The styling is centralized in `globals.css` with CSS variables so the product feels consistent and can be changed without chasing one-off colors.

## AI Workflow

The OpenRouter integration lives in `src/lib/ai.ts`.

- `generateMessage` creates outreach messages from the selected offering, prompt, prospect context, and adjustment.
- `synthesizeProspectContext` turns source material into a structured prospect brief.
- `synthesizeProspectContextSafe` falls back to cleaned source text if AI synthesis fails.
- `extractFromScreenshot` sends uploaded screenshots to a vision model and extracts structured public-profile context.
- `explainConcept` provides short helper explanations inside the app.

The text model flow tries `OPENROUTER_TEXT_MODEL` first, then each model in `OPENROUTER_FALLBACK_TEXT_MODELS` when the error is retryable, such as rate limits or missing provider endpoints.

## Source Extraction

The scraper lives in `src/lib/scraper.ts`.

- GitHub profile URLs use the GitHub public API for profile and recent repository signals.
- Public websites use Readability and Turndown to convert page content into clean markdown.
- If direct extraction is too thin, the app tries Jina Reader as a fallback.
- LinkedIn URLs return guidance to use screenshot upload because LinkedIn blocks most automated scraping.

## Real Examples

These examples show the kind of inputs the app is designed around and representative messages it can produce.

### Example 1: Developer Tool Founder

**Offering**

```text
Kayiko helps small B2B teams turn messy prospect research into personalized outreach drafts. It combines website/GitHub/profile context, reusable prompts, and follow-up tracking.
```

**Prompt**

```text
Write a concise, human outreach message. Reference one concrete detail about the prospect, connect it to the offering, and end with a low-friction question. Keep it under 120 words.
```

**Prospect context**

```text
## Prospect
Maya Chen, founder of a developer observability startup.

## Signals
- Recently published a post about reducing manual sales research.
- Hiring founding account executives.
- GitHub profile shows active work on TypeScript and internal tooling.
```

**Generated message**

```markdown
Hi Maya,

I saw your recent note about cutting down manual sales research while you scale the first AE hires. That feels like exactly the stage where outreach quality can get uneven fast.

Kayiko helps small B2B teams turn prospect sources like websites, GitHub profiles, and notes into reusable research briefs and personalized drafts, so reps are not starting from a blank page every time.

Worth a quick look, or is this still too early for your team?
```

### Example 2: Agency Offering To Marketing Lead

**Offering**

```text
A conversion-focused landing page sprint for seed-stage SaaS companies. Includes message audit, positioning rewrite, page design, and implementation support in one week.
```

**Prompt**

```text
Use a warm but direct consultant tone. Lead with business impact, avoid hype, and ask for permission to share one idea.
```

**Prospect context**

```text
## Prospect
Jordan Lee, Head of Marketing at a seed-stage compliance SaaS company.

## Signals
- The company recently launched a new SOC 2 automation feature.
- Their homepage still leads with broad platform language instead of the new launch.
- Recent LinkedIn posts mention improving demo quality.
```

**Generated message**

```markdown
Hi Jordan,

Congrats on the SOC 2 automation launch. I noticed the homepage still leads with broader platform messaging, while your recent posts are focused on improving demo quality.

That gap is often where a short landing page sprint can help: sharpen the launch narrative, route visitors to the right proof, and give sales a cleaner page to send after conversations.

Open to me sending one concrete rewrite idea for the hero section?
```

### Example 3: Follow-Up After A Reply

**Offering**

```text
ProspectAI centralizes research, AI-assisted outreach drafts, and follow-up generation for founder-led sales teams.
```

**Conversation history**

```text
Prospect reply: "Interesting, but we already use a CRM and I do not want another system for the team."
```

**Generated follow-up**

```markdown
Totally fair. I would not position this as replacing the CRM.

The narrower use case is the messy step before a note gets logged: pulling together context from a site, GitHub, LinkedIn screenshots, notes, and prior replies, then turning that into a draft your team can edit.

If your CRM already handles that research-to-draft step well, this probably is not worth adding. If that part is still manual, I can show you the workflow in 10 minutes.
```

## Tradeoffs

- **Free/OpenRouter model availability**: Free models are useful for local testing, but their endpoints can disappear or rate-limit. The app uses configurable fallbacks, but production should use paid or dedicated models for reliability.
- **Client-side cache instead of TanStack Query/SWR**: A custom hook was enough for this scope and avoided adding a larger data layer. The tradeoff is less built-in support for retries, background refetch policies, pagination, and mutation coordination.
- **Screenshot extraction for LinkedIn**: Direct LinkedIn scraping is unreliable and often blocked. Screenshot upload is more manual, but it is more dependable and avoids brittle scraping behavior.
- **Direct schema push during local setup**: `npm run db:push` is fast for development. A stricter production workflow would rely on reviewed migrations only.
- **Markdown rendering without heavy sanitization customization**: `react-markdown` escapes raw HTML by default, which is a safe baseline. A larger product would add stricter link policies and content security review.
- **Simple monochrome styling**: The global CSS approach keeps the app coherent and easy to change, but a larger team might introduce a formal design system with component-level variants.

## What I Would Do Differently With More Time

- Add automated integration tests for the compose flow, prospect synthesis, and conversation follow-ups.
- Add Playwright coverage for loading states, markdown rendering, auth redirects, and CRUD flows.
- Replace the lightweight cache with TanStack Query or SWR once pagination, optimistic updates, and invalidation rules grow.
- Add streaming responses for message generation so users see output progressively instead of waiting for the whole model response.
- Add model health checks and an admin-visible model status panel.
- Add richer source attribution so generated messages can show which prospect facts supported each personalization point.
- Add background jobs for scraping and synthesis so long-running operations do not depend on a single request lifecycle.
- Add team/workspace support, roles, and shared prompt libraries.
- Improve deployment hardening with rate limits, audit logging, and stricter environment validation.

## Scripts

```bash
npm run dev          # Start the local Next.js dev server
npm run build        # Create a production build
npm run start        # Start the production server
npm run lint         # Run the configured Next lint command
npm run db:generate  # Generate Drizzle migrations
npm run db:push      # Push schema changes to the database
```

## Database Workflow

The Drizzle schema lives in `src/lib/db/schema.ts`.

Generate a migration after changing the schema:

```bash
npm run db:generate
```

Push schema changes to the configured database:

```bash
npm run db:push
```

The generated migration files are stored in `drizzle/`.

## Troubleshooting

- Database errors usually mean `DATABASE_URL` is missing, malformed, or points to a database without the expected schema.
- Auth callback or cookie issues usually mean `BETTER_AUTH_URL` does not match the active origin.
- AI feature errors usually mean `OPENROUTER_API_KEY` is missing, the selected model is unavailable, or the provider is rate-limited.
- Sparse website extraction can happen on highly dynamic pages. Paste notes manually or use a screenshot where appropriate.
- Missing `.next` manifest errors usually mean the generated Next cache was interrupted. Stop the dev server, remove `.next`, and run `npm run dev` again.
