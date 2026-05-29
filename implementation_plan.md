# ProspectAI — AI-Powered Outreach Platform

Build a full-stack dashboard that generates hyper-personalized outreach messages for prospects, manages conversations, and handles replies — all powered by AI via OpenRouter.

## User Review Required

> [!IMPORTANT]
> **OpenRouter API Key**: The app requires an `OPENROUTER_API_KEY`. Free models will be used by default (e.g., `google/gemma-4-26b-a4b-it:free` for vision, `deepseek/deepseek-v4-flash:free` for text generation). No credit card required — just sign up at openrouter.ai/keys.

> [!IMPORTANT]
> **Database**: Using Neon PostgreSQL (free tier) for serverless compatibility with Vercel deployment. This means no headless browser scraping (Vercel's 250MB limit). We'll use Cheerio + Readability for general sites, GitHub REST API for GitHub profiles, and OpenRouter Vision AI for LinkedIn screenshots.

> [!WARNING]
> **LinkedIn Scraping**: LinkedIn actively blocks scraping. For LinkedIn URLs, we can only extract basic public info. The primary LinkedIn integration is via **screenshot upload** → Vision AI extraction, which works reliably.

## Open Questions

> [!IMPORTANT]
> **Jina Reader API**: Should we use Jina Reader (`r.jina.ai`) as a fallback for JS-heavy websites? It's free (20 req/min) and handles JS rendering. The alternative is to rely solely on Cheerio + Readability (which can't handle SPAs). **Recommendation: Yes, use Jina as a fallback.**

> [!IMPORTANT]
> **Project Name**: I'm using "ProspectAI" as the working name. If you prefer a different name, let me know.

---

## Tech Stack

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Framework** | Next.js 15 (App Router) | Best deployment story on Vercel, mature RSC support |
| **Language** | TypeScript | Type safety across the stack |
| **Auth** | Better Auth + Drizzle adapter | Per requirements, lightweight, good Next.js integration |
| **Database** | PostgreSQL (Neon serverless) | Free tier, serverless driver for Vercel Edge |
| **ORM** | Drizzle ORM | Type-safe, lightweight, great migration tooling |
| **AI** | OpenRouter API (direct fetch) | Unified API, free models available, vision support |
| **Scraping** | Cheerio + Readability + Turndown + Jina fallback | Lightweight, serverless-friendly |
| **GitHub Data** | GitHub REST API (native fetch) | Official API, reliable, structured data |
| **Screenshot OCR** | OpenRouter Vision AI | Use free vision models for LinkedIn screenshot extraction |
| **Styling** | Vanilla CSS (custom design system) | Full control, premium aesthetic |
| **Deployment** | Vercel (app) + Neon (database) | Free tiers, zero-config deployment |

---

## Database Schema

```mermaid
erDiagram
    USER ||--o{ OFFERING : creates
    USER ||--o{ PROMPT : creates
    USER ||--o{ PROSPECT : saves
    USER ||--o{ CONVERSATION : owns
    PROSPECT ||--o{ PROSPECT_SOURCE : has
    PROSPECT ||--o{ CONVERSATION : participates
    CONVERSATION ||--o{ MESSAGE : contains
    CONVERSATION }o--|| OFFERING : uses
    CONVERSATION }o--|| PROMPT : uses

    USER {
        text id PK
        text name
        text email
        boolean emailVerified
        text image
        timestamp createdAt
        timestamp updatedAt
    }

    OFFERING {
        text id PK
        text userId FK
        text name
        text description
        text sourceUrl
        text extractedContent
        timestamp createdAt
        timestamp updatedAt
    }

    PROMPT {
        text id PK
        text userId FK
        text name
        text content
        boolean isDefault
        timestamp createdAt
        timestamp updatedAt
    }

    PROSPECT {
        text id PK
        text userId FK
        text name
        text title
        text company
        text notes
        text synthesizedContext
        timestamp createdAt
        timestamp updatedAt
    }

    PROSPECT_SOURCE {
        text id PK
        text prospectId FK
        text sourceType
        text url
        text screenshotPath
        text extractedContent
        timestamp createdAt
    }

    CONVERSATION {
        text id PK
        text userId FK
        text prospectId FK
        text offeringId FK
        text promptId FK
        text status
        timestamp createdAt
        timestamp updatedAt
    }

    MESSAGE {
        text id PK
        text conversationId FK
        text content
        text role
        integer rating
        boolean isFavorite
        timestamp createdAt
    }
```

### Key Schema Decisions

- **UUIDs for all IDs** — Better Auth uses text IDs by default, so we stay consistent.
- **`prospect_sources`** — Separate table for flexible multi-source input (GitHub URLs, website URLs, LinkedIn screenshots, etc.). Each source stores its extracted content independently.
- **`prospects.synthesizedContext`** — Combined, AI-synthesized context from all sources. This is what gets sent to the AI during message generation.
- **`messages.role`** — Enum: `'outreach'` (AI-generated first message), `'prospect_reply'` (pasted reply from prospect), `'follow_up'` (AI-generated follow-up).
- **`conversations.status`** — Enum: `'active'`, `'archived'`.

---

## Project Structure

```
prospect-ai/
├── src/
│   ├── app/
│   │   ├── (auth)/                    # Auth layout (no sidebar)
│   │   │   ├── sign-in/page.tsx
│   │   │   ├── sign-up/page.tsx
│   │   │   └── layout.tsx
│   │   ├── (dashboard)/               # Dashboard layout (with sidebar)
│   │   │   ├── layout.tsx             # Sidebar + top bar
│   │   │   ├── page.tsx               # Analytics dashboard (home)
│   │   │   ├── offerings/
│   │   │   │   ├── page.tsx           # List offerings
│   │   │   │   ├── new/page.tsx       # Create offering
│   │   │   │   └── [id]/page.tsx      # Edit offering
│   │   │   ├── prompts/
│   │   │   │   ├── page.tsx           # List prompts
│   │   │   │   └── [id]/page.tsx      # Edit prompt
│   │   │   ├── prospects/
│   │   │   │   ├── page.tsx           # List prospects
│   │   │   │   ├── new/page.tsx       # Create prospect
│   │   │   │   └── [id]/page.tsx      # View/edit prospect
│   │   │   ├── compose/
│   │   │   │   └── page.tsx           # Message generation
│   │   │   └── conversations/
│   │   │       ├── page.tsx           # List conversations
│   │   │       └── [id]/page.tsx      # View conversation thread
│   │   ├── api/
│   │   │   ├── auth/[...all]/route.ts
│   │   │   ├── offerings/route.ts
│   │   │   ├── prompts/route.ts
│   │   │   ├── prospects/route.ts
│   │   │   ├── scrape/route.ts
│   │   │   ├── generate/route.ts
│   │   │   ├── screenshot/route.ts
│   │   │   ├── conversations/route.ts
│   │   │   └── analytics/route.ts
│   │   ├── layout.tsx                 # Root layout
│   │   └── globals.css                # Design system
│   ├── components/
│   │   ├── ui/                        # Reusable UI primitives
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── card.tsx
│   │   │   ├── modal.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── skeleton.tsx
│   │   │   └── rating.tsx
│   │   ├── layout/
│   │   │   ├── sidebar.tsx
│   │   │   ├── topbar.tsx
│   │   │   └── page-header.tsx
│   │   ├── offerings/
│   │   │   ├── offering-form.tsx
│   │   │   └── offering-card.tsx
│   │   ├── prompts/
│   │   │   ├── prompt-editor.tsx
│   │   │   └── prompt-card.tsx
│   │   ├── prospects/
│   │   │   ├── prospect-form.tsx
│   │   │   ├── prospect-card.tsx
│   │   │   └── source-input.tsx
│   │   ├── compose/
│   │   │   ├── compose-form.tsx
│   │   │   └── message-output.tsx
│   │   └── conversations/
│   │       ├── conversation-list.tsx
│   │       ├── conversation-thread.tsx
│   │       └── reply-input.tsx
│   ├── lib/
│   │   ├── auth.ts                    # Better Auth server config
│   │   ├── auth-client.ts            # Better Auth client
│   │   ├── db/
│   │   │   ├── index.ts              # DB connection
│   │   │   └── schema.ts             # All Drizzle schemas
│   │   ├── ai.ts                     # OpenRouter API wrapper
│   │   ├── scraper.ts                # URL scraping logic
│   │   └── utils.ts                  # Shared utilities
│   └── hooks/
│       ├── use-toast.ts
│       └── use-debounce.ts
├── public/
│   └── fonts/
├── drizzle/                           # Generated migrations
├── drizzle.config.ts
├── middleware.ts                      # Route protection
├── next.config.ts
├── package.json
├── tsconfig.json
└── .env.local
```

---

## Proposed Changes

### 1. Project Setup & Configuration

#### [NEW] Project initialization
- Initialize Next.js 15 with App Router, TypeScript, ESLint
- Install all dependencies: `better-auth`, `drizzle-orm`, `drizzle-kit`, `postgres`, `cheerio`, `@mozilla/readability`, `jsdom`, `turndown`, `zod`, `nanoid`
- Configure environment variables

#### [NEW] [drizzle.config.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/drizzle.config.ts)
- Drizzle Kit configuration pointing to schema and migrations folder

#### [NEW] [middleware.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/middleware.ts)
- Optimistic cookie check for route protection
- Redirect unauthenticated users from `/dashboard/*` to `/sign-in`

---

### 2. Design System & Styling

#### [NEW] [globals.css](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/globals.css)
- Premium dark-mode-first design system
- CSS custom properties for colors, spacing, typography, shadows, animations
- Google Fonts: Inter (body) + JetBrains Mono (code/metrics)
- Glassmorphism cards, gradient accents, smooth transitions
- Responsive grid system
- Component-level styles for buttons, inputs, cards, badges, modals, toasts

---

### 3. Authentication

#### [NEW] [src/lib/auth.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/lib/auth.ts)
- Better Auth instance with Drizzle adapter, email/password enabled, `nextCookies()` plugin

#### [NEW] [src/lib/auth-client.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/lib/auth-client.ts)
- Client-side auth client with `createAuthClient()`

#### [NEW] [app/api/auth/[...all]/route.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/api/auth/%5B...all%5D/route.ts)
- Catch-all route handler for Better Auth

#### [NEW] [app/(auth)/sign-in/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(auth)/sign-in/page.tsx)
- Sign in form with email/password
- Link to sign up
- Premium glassmorphism card design

#### [NEW] [app/(auth)/sign-up/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(auth)/sign-up/page.tsx)
- Sign up form with name, email, password
- Link to sign in

---

### 4. Database & Schema

#### [NEW] [src/lib/db/index.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/lib/db/index.ts)
- Singleton Drizzle client with `@neondatabase/serverless` driver
- `server-only` import guard

#### [NEW] [src/lib/db/schema.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/lib/db/schema.ts)
- All table definitions: `user`, `session`, `account`, `verification` (Better Auth), `offerings`, `prompts`, `prospects`, `prospectSources`, `conversations`, `messages`
- All relations defined
- All foreign key indexes
- Type exports via `$inferSelect` / `$inferInsert`

---

### 5. Offering Management

#### [NEW] [app/(dashboard)/offerings/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/offerings/page.tsx)
- Grid of offering cards with name, description preview, source URL
- "Create Offering" CTA button
- Empty state with AI-generated explanation of what an offering is

#### [NEW] [app/(dashboard)/offerings/new/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/offerings/new/page.tsx)
- Form with: name, URL input (optional), description textarea
- "Scrape URL" button that fetches and extracts content from the URL
- Scraped content populates the description field, user can edit freely
- AI inline tooltip explaining what an offering is

#### [NEW] [app/(dashboard)/offerings/[id]/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/offerings/%5Bid%5D/page.tsx)
- Edit existing offering (same form as new, pre-populated)
- Re-scrape URL option
- Delete offering

#### [NEW] [app/api/offerings/route.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/api/offerings/route.ts)
- `GET` — List user's offerings
- `POST` — Create new offering

#### [NEW] [app/api/offerings/[id]/route.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/api/offerings/%5Bid%5D/route.ts)
- `GET` — Get single offering
- `PUT` — Update offering
- `DELETE` — Delete offering

---

### 6. Scraping Engine

#### [NEW] [src/lib/scraper.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/lib/scraper.ts)
- `scrapeUrl(url: string)` — Main entry point
- URL classification: GitHub → GitHub API, LinkedIn → warn user to use screenshot, General → Readability pipeline
- **General sites**: `fetch` → `JSDOM` → `Readability` → `Turndown` → clean Markdown
- **GitHub profiles**: Extract username → GitHub REST API → profile + top repos + languages
- **Fallback**: Jina Reader API for JS-heavy sites
- All scraped content returned as clean Markdown for AI consumption

#### [NEW] [app/api/scrape/route.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/api/scrape/route.ts)
- `POST { url }` — Scrape URL and return extracted content
- Input validation with Zod
- Auth check

#### [NEW] [app/api/screenshot/route.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/api/screenshot/route.ts)
- `POST { image: base64 }` — Extract info from LinkedIn screenshot via Vision AI
- Sends image to OpenRouter with structured extraction prompt
- Returns extracted profile data as JSON

---

### 7. Prompt Customization

#### [NEW] [app/(dashboard)/prompts/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/prompts/page.tsx)
- List of saved prompts with name and preview
- One prompt marked as default
- "Create Prompt" CTA
- AI inline help explaining what a prompt is and how to write a good one

#### [NEW] [app/(dashboard)/prompts/[id]/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/prompts/%5Bid%5D/page.tsx)
- Full-screen prompt editor with large textarea
- Real-time character count
- "Set as Default" toggle
- Example prompts / templates the user can start from
- AI inline tips on prompt writing

#### [NEW] [app/api/prompts/route.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/api/prompts/route.ts)
- CRUD for prompts

---

### 8. Prospect Management

#### [NEW] [app/(dashboard)/prospects/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/prospects/page.tsx)
- Grid/list of saved prospects with name, title, company, source count
- Search/filter
- "Add Prospect" CTA

#### [NEW] [app/(dashboard)/prospects/new/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/prospects/new/page.tsx)
- Form with: name, title (optional), company (optional), notes (optional)
- **Dynamic source inputs**: Add any number of sources:
  - LinkedIn screenshot upload (drag & drop + file picker)
  - GitHub URL
  - Personal website URL
  - Company website URL
  - Other URL (with label)
- Each URL gets a "Scrape" button that extracts and shows the content
- Screenshots get sent to Vision AI for extraction
- "Synthesize Context" button that combines all extracted sources into a unified prospect context using AI
- The synthesized context is shown and editable

#### [NEW] [app/(dashboard)/prospects/[id]/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/prospects/%5Bid%5D/page.tsx)
- View prospect with all sources and extracted context
- Edit prospect details and sources
- List of conversations with this prospect
- Quick-compose button to generate a new message for this prospect

---

### 9. Message Generation (Compose)

#### [NEW] [app/(dashboard)/compose/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/compose/page.tsx)
- Three-panel layout:
  1. **Left**: Select offering (dropdown) + select prompt (dropdown) + select prospect (dropdown or search)
  2. **Center**: Generated message output with streaming display
  3. **Right**: Prospect context preview (read-only)
- "Generate Message" button triggers AI generation
- Generated message appears with:
  - Copy to clipboard button
  - Rate (1-5 stars)
  - Favorite toggle
  - Regenerate button
  - Delete button
- Message history for the selected prospect shown below
- Option to regenerate with different tone/angle (quick-adjust controls)

#### [NEW] [app/api/generate/route.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/api/generate/route.ts)
- `POST { offeringId, promptId, prospectId }` — Generate a message
- Loads offering, prompt, and prospect context from DB
- Constructs the AI request:
  - **System prompt**: User's custom prompt
  - **User message**: Structured context including offering details + prospect context
- Streams response back via SSE
- Saves generated message to DB (creates conversation if first message)

---

### 10. Reply Handling & Conversations

#### [NEW] [app/(dashboard)/conversations/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/conversations/page.tsx)
- List of all conversations grouped by prospect
- Show: prospect name, last message preview, message count, status
- Click to open conversation thread

#### [NEW] [app/(dashboard)/conversations/[id]/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/conversations/%5Bid%5D/page.tsx)
- Full conversation thread (chat-like UI)
- Messages displayed chronologically with role indicators
- **Reply input area**: Textarea to paste prospect's reply + "Generate Follow-up" button
- AI generates contextual follow-up considering:
  - The original outreach message
  - The full conversation history
  - The prospect's context
  - The offering details
  - The user's prompt/tone
- Generated follow-up can be rated, favorited, copied, regenerated

#### [NEW] [app/api/conversations/route.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/api/conversations/route.ts)
- `GET` — List user's conversations with latest message
- `POST { prospectId, offeringId, promptId }` — Create conversation

#### [NEW] [app/api/conversations/[id]/route.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/api/conversations/%5Bid%5D/route.ts)
- `GET` — Get conversation with all messages
- `POST { content, role }` — Add message (prospect reply or generate follow-up)

---

### 11. Analytics Dashboard

#### [NEW] [app/(dashboard)/page.tsx](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/(dashboard)/page.tsx)
- **Stat cards** (with icons and sparkline-style accents):
  - Total messages generated
  - Total prospects saved
  - Total conversations
  - Conversations with replies
- **Charts/visualizations**:
  - Messages generated over time (last 30 days bar chart — CSS-only)
  - Most used offerings (horizontal bar chart)
  - Average message rating
- **Recent activity feed**: Latest messages generated, recent conversations

#### [NEW] [app/api/analytics/route.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/app/api/analytics/route.ts)
- `GET` — Aggregate analytics data from DB
- Queries: COUNT messages, COUNT prospects, COUNT conversations, COUNT conversations with replies, GROUP BY offering, AVG rating, messages per day

---

### 12. AI Integration

#### [NEW] [src/lib/ai.ts](file:///C:/Users/hp/.gemini/antigravity/scratch/prospect-ai/src/lib/ai.ts)
- `generateMessage(systemPrompt, context, conversationHistory?)` — Core generation function
- `extractFromScreenshot(imageBase64)` — Vision AI for LinkedIn screenshots
- `synthesizeProspectContext(sources[])` — Combine multiple source extractions into unified context
- `explainConcept(concept)` — AI inline help for offerings/prompts
- All calls go through OpenRouter API with configurable model selection
- Streaming support via SSE for message generation
- Default models:
  - Text: `deepseek/deepseek-v4-flash:free`
  - Vision: `google/gemma-4-26b-a4b-it:free`

---

## UI Design Philosophy

- **Dark mode first** with rich gradients (deep navy → purple accents)
- **Glassmorphism** cards with backdrop blur and subtle borders
- **Inter font** for body, **JetBrains Mono** for metrics/code
- **Micro-animations**: Hover scale effects, smooth transitions, loading skeletons
- **Color palette**: Deep slate backgrounds (#0f1117, #1a1d2e), purple/blue accent gradient (#7c3aed → #3b82f6), warm amber for ratings (#f59e0b)
- **Responsive**: Works on desktop and tablet (primary use case is desktop)

---

## Verification Plan

### Automated Tests
```bash
# Build check
npm run build

# Type checking
npx tsc --noEmit

# Lint
npm run lint
```

### Manual Verification (Full Flow)
1. Sign up with a new account
2. Create an offering by pasting a URL (e.g., kakiyo.com) → verify scraping works
3. Edit the offering description → verify changes save
4. Create a custom prompt with specific tone instructions
5. Add a prospect with GitHub URL + website URL + LinkedIn screenshot
6. Verify all sources are scraped/extracted correctly
7. Generate an outreach message → verify it uses the offering, prompt, and prospect context
8. Rate and favorite the message
9. Paste a prospect reply → generate a follow-up → verify it continues naturally
10. Check analytics dashboard → verify numbers are accurate
11. Test with different offerings/prompts → verify output actually changes

### Deployment Verification
- Deploy to Vercel
- Verify environment variables are set
- Test full flow on deployed URL
- Verify database connectivity (Neon)
