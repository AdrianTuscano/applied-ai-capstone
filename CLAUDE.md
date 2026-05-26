# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

  I want to create a sort of social media website for now, but possibly an app, which will allow people to talk about their sports debates. This is primarily for people debating topics related to sports, but it could be expanded to other areas like music, internet culture, or maybe politics? I have always liked debate and I think it is beneficial, through experiences like model united nations. I also think it is entertaining to observe and thrilling to participate in. It would also help move some of the animosity away from traditional social media, to a dedicated place which I think would be beneficial. A browser-only social platform for sports (and general) debates. Users create two-sided Pro/Con debates with threaded replies, voting, polls, and evidence citations. No backend — all state is persisted in `localStorage`.

## Commands

After scaffolding with `npm create vite@latest` (React preset):

```bash
npm install          # install dependencies
npm run dev          # start dev server at http://localhost:5173
npm run build        # production build → dist/
npm run preview      # serve the production build locally
npm run lint         # ESLint
```

## Architecture

Single-page React + Vite app. No server, no auth service — user identity is a locally generated profile stored in `localStorage`.

### Folder layout

```
src/
  lib/           # storage helpers, vote logic, date utils
  components/    # shared UI primitives (Button, Avatar, Tag, Modal, …)
  features/
    feed/        # debate list, sorting, category/tag filters
    debate/      # DebateView, ArgumentCard (Pro/Con sides), ThreadedReplies
    create/      # DebateCreate form, topic/category picker
    profile/     # UserProfile page, activity history
    admin/       # AdminPanel, moderation tools
  App.jsx        # route definitions
  main.jsx       # React root mount
```

### Data layer

`src/lib/storage.js` (or `.ts`) is the single point of contact with `localStorage`. It exposes typed CRUD helpers — no feature component should call `localStorage` directly.

**localStorage key namespace:**

| Key | Contents |
|-----|----------|
| `debates` | `Debate[]` — all debate objects |
| `users` | `User[]` — local user profiles |
| `currentUser` | `string` — active user id |
| `votes` | `Record<debateId_argId, userId[]>` — vote ledger |

### Debate shape

```js
{
  id: string,
  title: string,
  description: string,
  category: string,
  tags: string[],
  pro: Argument[],   // { id, author, body, upvotes, replies[] }
  con: Argument[],
  poll: { options: string[], votes: Record<option, userId[]> },
  evidence: { label: string, url: string }[],
  createdAt: number, // Date.now()
  author: string     // user id
}
```

## Conventions

- **Adding a feature**: create a folder under `src/features/<name>/`, export the top-level page component as the default, and register a route in `App.jsx`.
- **Persistence**: read and write through `src/lib/storage.js` helpers only — keeps localStorage coupling out of components.
- **Voting**: votes are deduplicated by `userId`; the vote ledger is stored separately from debate objects to avoid large re-serializations.
- **rules**: don't add new dependencies without asking; don't modify tests to make them pass
- **functions**:prefer small focused functions
- 