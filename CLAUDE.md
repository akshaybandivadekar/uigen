# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Initial setup (install deps, generate Prisma client, run migrations)
npm run setup

# Development server (Next.js with Turbopack)
npm run dev

# Build for production
npm run build

# Run tests (Vitest)
npm test

# Lint
npm run lint

# Reset database
npm run db:reset

# Prisma migrations (after schema changes)
npx prisma migrate dev
```

## Architecture Overview

**UIGen** is an AI-powered React component generator with live preview. Users describe components in a chat interface; Claude generates the code, which is rendered live in an iframe.

### Key Data Flow

1. User sends message → `POST /api/chat` with messages + virtual file system state
2. API uses Vercel AI SDK `streamText()` with Claude (`claude-haiku-4-5`) and two tools:
   - `str_replace_editor` — edit file content (defined in `src/lib/tools/`)
   - `file_manager` — create/delete files
3. Streamed response updates the virtual file system in-memory
4. Preview iframe re-renders via Babel transpilation in the browser
5. If authenticated, project state (messages + files as JSON) is persisted to SQLite via Prisma

### State Management

- **FileSystemProvider** (`src/lib/contexts/`) — holds the virtual in-memory file system; no disk I/O
- **ChatProvider** — manages conversation history
- State is serialized as JSON strings in the `Project.messages` and `Project.data` columns

### Three-Panel Layout

`src/app/main-content.tsx` and `src/app/[projectId]/` use `react-resizable-panels`:
- Left (35%): Chat interface (`src/components/chat/`)
- Right (65%): Toggle between live Preview (`src/components/preview/`) and Monaco code editor (`src/components/editor/`)

### Authentication

JWT sessions in HTTP-only cookies (`auth-token`). Server actions in `src/actions/` handle sign-up/sign-in/sign-out. Middleware (`src/middleware.ts`) guards API routes using JOSE for JWT verification. Anonymous users can generate components without signing in; projects persist only for authenticated users.

### AI Provider

`src/lib/provider.ts` initializes the Anthropic client. When `ANTHROPIC_API_KEY` is absent, it falls back to a mock provider (useful for local dev without an API key). Max tokens: 10,000; max steps: 40.

### Database

Prisma with SQLite (`prisma/dev.db`). Two models: `User` and `Project`. Projects have an optional `userId` to support anonymous sessions. Schema is in `prisma/schema.prisma`. Always reference this file when you need to understand the structure of data stored in the database.

### Path Aliases

`@/*` maps to `./src/*` (configured in `tsconfig.json` and respected by Vitest via `vite-tsconfig-paths`).

### Code Style

Use comments sparingly. Only comment complex or non-obvious code.
