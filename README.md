# ProspectAI

ProspectAI is a private outreach workspace for researching prospects, turning source material into concise context, generating personalized messages, tracking conversations, and reviewing outreach performance.

The app is built with Next.js 15, React, Better Auth, Drizzle ORM, PostgreSQL, and OpenRouter-backed AI models.

## Features

- Email and password authentication with Better Auth.
- Dashboard metrics for generated messages, prospects, conversations, replies, and average ratings.
- Offering management for the product, service, or collaboration angle you want to pitch.
- Prompt management for reusable message style, structure, and guardrails.
- Prospect profiles with notes, source URLs, screenshots, extracted content, and synthesized research context.
- Source extraction from GitHub profiles and public websites.
- LinkedIn-friendly screenshot extraction through a vision model when direct scraping is blocked.
- AI message generation with configurable OpenRouter text models and fallback models.
- Conversation tracking with replies, follow-up generation, ratings, and favorites.
- Monochrome interface built around black, white, and gray tones.

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Better Auth
- Drizzle ORM
- PostgreSQL, with Neon-compatible serverless driver
- OpenRouter chat completions
- Mozilla Readability, Cheerio, JSDOM, and Turndown for page extraction
- Lucide React icons

## Project Structure

```text
src/
  app/
    (auth)/              Sign-in and sign-up routes
    (dashboard)/         Authenticated workspace pages
    api/                 Route handlers for auth, AI, scraping, and CRUD
    globals.css          Global monochrome theme and layout styles
  components/
    compose/             Message composition UI
    conversations/       Conversation list, thread, and reply input
    layout/              Sidebar, topbar, and page header
    offerings/           Offering cards and forms
    prompts/             Prompt cards and editor
    prospects/           Prospect cards, forms, source input, and edit flow
    ui/                  Shared UI primitives
  hooks/                 Toast and debounce hooks
  lib/
    db/                  Drizzle schema and database client
    ai.ts                OpenRouter integration
    auth.ts              Better Auth server setup
    auth-client.ts       Better Auth client
    scraper.ts           URL and profile extraction helpers
    utils.ts             Shared utilities
drizzle/                 Generated SQL migrations and metadata
```

## Requirements

- Node.js 20 or newer.
- npm.
- A PostgreSQL database. Neon works well with the included serverless driver.
- An OpenRouter API key for AI features.

## Environment Variables

Copy the example file and fill in your local values:

```bash
cp .env.example .env.local
```

Required values:

```env
DATABASE_URL="postgresql://user:password@host/database?sslmode=require"
BETTER_AUTH_SECRET="replace-with-a-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
OPENROUTER_API_KEY=""
OPENROUTER_TEXT_MODEL="deepseek/deepseek-v4-flash:free"
OPENROUTER_FALLBACK_TEXT_MODELS="moonshotai/kimi-k2.6:free,nvidia/nemotron-nano-9b-v2:free"
OPENROUTER_VISION_MODEL="google/gemma-4-26b-a4b-it:free"
```

Notes:

- `DATABASE_URL` is required for auth and all workspace data.
- `BETTER_AUTH_SECRET` should be a long random string in production.
- `BETTER_AUTH_URL` must match the URL where the app is served.
- `OPENROUTER_API_KEY` is required for synthesis, screenshot extraction, and message generation.
- The model variables can be changed to any OpenRouter model names your account can access.

## Getting Started

Install dependencies:

```bash
npm install
```

Create or update the database schema:

```bash
npm run db:push
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`, create an account, and start adding offerings, prompts, and prospects.

## Database Workflow

The Drizzle schema lives in `src/lib/db/schema.ts`.

Generate a migration after changing the schema:

```bash
npm run db:generate
```

Push schema changes directly to the configured database:

```bash
npm run db:push
```

The generated migration files are stored in `drizzle/`.

## AI Workflow

ProspectAI uses OpenRouter through `src/lib/ai.ts`.

- `generateMessage` creates outreach and follow-up messages from a system prompt, prospect context, and conversation history.
- `synthesizeProspectContext` turns collected source material into a research brief.
- `synthesizeProspectContextSafe` falls back to cleaned source text if synthesis fails.
- `extractFromScreenshot` uses a vision model to pull structured information from uploaded profile screenshots.
- `explainConcept` provides short in-app explanations for key workflow concepts.

If a text model is rate-limited or has no available endpoint, the app automatically tries the comma-separated fallback models in `OPENROUTER_FALLBACK_TEXT_MODELS`.

## Source Extraction

The scraper in `src/lib/scraper.ts` supports:

- GitHub profile summaries through the GitHub public API.
- Public website extraction through Mozilla Readability and Turndown.
- Jina Reader as a fallback when direct extraction is too thin.
- LinkedIn guidance that asks users to upload screenshots, since LinkedIn blocks most automated scraping.

## Scripts

```bash
npm run dev          # Start the local Next.js dev server
npm run build        # Create a production build
npm run start        # Start the production server
npm run lint         # Run the configured Next lint command
npm run db:generate  # Generate Drizzle migrations
npm run db:push      # Push schema changes to the database
```

## Styling

The visual theme is defined in `src/app/globals.css`. It uses CSS variables for the monochrome palette:

- `--bg` for the black application background.
- `--panel` and `--panel-strong` for dark surfaces.
- `--text`, `--soft`, and `--muted` for white and gray text.
- `--brand` and `--brand-2` for white-to-gray interface accents.

Most components use shared classes such as `.button`, `.card`, `.panel`, `.badge`, `.input`, and `.textarea`, so broad theme changes should usually start in the global stylesheet.

## Production Notes

- Use a strong `BETTER_AUTH_SECRET`.
- Set `BETTER_AUTH_URL` to the deployed origin.
- Ensure your PostgreSQL database allows connections from the deployment environment.
- Keep `.env` and `.env.local` out of version control.
- Review OpenRouter usage and model access before launch.

## Troubleshooting

- Database errors usually mean `DATABASE_URL` is missing, malformed, or points to a database without the expected schema.
- Auth callback or cookie issues usually mean `BETTER_AUTH_URL` does not match the active origin.
- AI feature errors usually mean `OPENROUTER_API_KEY` is missing, the selected model is unavailable, or the provider is rate-limited.
- Sparse website extraction can happen on highly dynamic pages; paste notes manually or use a screenshot where appropriate.
