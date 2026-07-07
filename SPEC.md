# Spec: RSVP Reader

## Objective

A personal web app for speed-reading newsletters. Paste a newsletter URL, the app extracts clean article text (stripping ads, nav, footers), and presents it word-by-word in RSVP (Rapid Serial Visual Presentation) style — one word at a time in a fixed position, at a configurable speed.

**User:** The developer, for personal use.

**Why now:** Reading newsletters in-browser is slow and cluttered. RSVP lets you consume them faster and with more focus.

**Success looks like:** Paste a link, hit play, read at a comfortable WPM, and the experience feels faster and more pleasant than scrolling the original newsletter — because the extracted text is clean, with no leftover junk.

## Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Backend:** Vercel Serverless Function (Node.js runtime) — single `/api/extract` endpoint
- **Extraction:** `@mozilla/readability` + `jsdom` (same engine as Firefox Reader View)
- **Styling:** Plain CSS (no UI framework) — dark mode is the default and only theme for v1
- **Persistence:** `localStorage` only — no database, no accounts
- **Deployment:** Vercel (frontend + serverless function ship together via `vercel deploy`)

## Commands

```
Dev:     npm run dev          # Vite dev server + Vercel functions locally (via `vercel dev`)
Build:   npm run build
Lint:    npm run lint
Test:    npm test
Deploy:  vercel deploy --prod
```

## Project Structure

```
api/
  extract.ts        → Serverless function: fetch URL, run Readability, return clean text + title
src/
  main.tsx           → App entry
  App.tsx            → Top-level layout (URL input + reader view)
  components/
    UrlInput.tsx      → Paste-URL form, triggers extraction
    RsvpPlayer.tsx    → Word-by-word display + play/pause/rewind/speed controls
  lib/
    storage.ts        → localStorage read/write for saved reading position
    types.ts          → Shared types (ExtractedArticle, ReaderState, etc.)
tests/
  extract.test.ts     → Tests for the extraction function (mocked HTML fixtures)
  rsvp.test.ts        → Tests for word-splitting / playback logic
```

## Code Style

TypeScript, functional React components, hooks for state. Example:

```tsx
interface RsvpPlayerProps {
  words: string[];
  initialIndex?: number;
  onPositionChange: (index: number) => void;
}

export function RsvpPlayer({ words, initialIndex = 0, onPositionChange }: RsvpPlayerProps) {
  const [index, setIndex] = useState(initialIndex);
  const [wpm, setWpm] = useState(300);
  const [isPlaying, setIsPlaying] = useState(false);

  // ...playback effect goes here

  return (
    <div className="rsvp-player">
      <div className="rsvp-word">{words[index]}</div>
      {/* controls */}
    </div>
  );
}
```

- Components: PascalCase, one per file, named exports
- Hooks/utilities: camelCase
- No default exports (except the Vercel API handler, which requires one)
- Prefer explicit types over inference for function boundaries; let inference handle local variables

## Testing Strategy

- **Framework:** Vitest (pairs natively with Vite)
- **Unit tests:** `lib/` functions (word splitting, storage read/write) and the extraction handler logic (with mocked HTML fixtures — no live network calls in tests)
- **Component tests:** RsvpPlayer playback logic (play/pause/rewind produce correct index) via `@testing-library/react`
- **No e2e tests for v1** — manual verification against a few real newsletter URLs before each deploy
- **Coverage expectation:** Not enforced numerically for v1; every new `lib/` function and the extraction handler should have at least one test

## Boundaries

- **Always do:** Run `npm run build` and `npm test` before considering a task done; keep the API route stateless (no writes to disk/DB); keep dark mode as the default theme
- **Ask first:** Adding any new npm dependency beyond what's in this spec; changing the deploy target away from Vercel; adding a real backend/database/auth
- **Never do:** Commit API keys or secrets; make the extraction endpoint proxy arbitrary non-newsletter traffic (it should just fetch-and-parse, not become an open proxy); silently drop the "clean extraction" bar to ship faster

## Success Criteria

- [ ] Pasting a real newsletter URL returns clean article text (headline + body), free of nav/ads/footer junk, for at least 3 different newsletter sources tested manually
- [ ] RSVP player displays one word at a time at a user-selected WPM
- [ ] Play, pause, and rewind (back to start, or step back) all work correctly
- [ ] Dark mode is the default and only theme
- [ ] If the reader pauses or closes mid-article, reopening the same URL resumes from the last position (via localStorage)
- [ ] `vercel deploy --prod` successfully deploys both frontend and the `/api/extract` function
- [ ] `npm test` passes for extraction logic and playback logic

## Resolved Decisions

1. **Position tracking key:** Reading position is saved in `localStorage` keyed by URL.
2. **Word chunking:** Single word at a time for v1 (no configurable grouping).
3. **Extraction failure UX:** If Readability fails to parse a URL (paywalled, JS-rendered, etc.), show a clear inline error message. No fallback/retry strategy for v1.
