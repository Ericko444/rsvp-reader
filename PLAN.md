# Plan: RSVP Reader

Implements SPEC.md. Read that first for full context.

## Components

1. **Project scaffold** — Vite + React + TypeScript app, Vercel-ready structure (`/api` + `/src`)
2. **Extraction API** (`api/extract.ts`) — fetch a URL server-side, run it through Readability + jsdom, return `{ title, text }` or an error
3. **Word-splitting logic** (`lib/rsvp.ts`) — turn extracted article text into a `string[]` of words for playback
4. **Position storage** (`lib/storage.ts`) — read/write `{ [url]: wordIndex }` to `localStorage`
5. **RsvpPlayer component** — play/pause/rewind, WPM control, renders current word, calls back on position change
6. **UrlInput component** — paste-URL form, calls the API, handles loading/error states
7. **App shell** — wires input → extraction → player, dark-mode-only styling

## Dependencies Between Components

```
Project scaffold
   │
   ├──→ Extraction API (independent of frontend logic)
   │
   ├──→ lib/rsvp.ts (word splitting)        ─┐
   ├──→ lib/storage.ts (localStorage)        ├──→ RsvpPlayer ──→ App shell
   │                                         ┘
   └──→ UrlInput ────────────────────────────────→ App shell
```

- Extraction API and the two `lib/` modules have no dependency on each other — can be built in any order once scaffold exists.
- `RsvpPlayer` depends on `lib/rsvp.ts` (words) and `lib/storage.ts` (resume position).
- `App shell` is last: it wires `UrlInput` → API call → `RsvpPlayer`.

## Implementation Order

1. Scaffold the Vite+React+TS project, add Vercel config, confirm `vercel dev` runs a static page locally
2. Build `api/extract.ts` in isolation — test with a couple of real newsletter URLs via curl/Postman before touching the frontend
3. Build `lib/rsvp.ts` (word splitting) and `lib/storage.ts` (position save/load) — pure functions, easiest to unit test first
4. Build `RsvpPlayer` using the two lib modules, with hardcoded sample text (no API dependency yet) — verify playback controls work
5. Build `UrlInput`, wire it to the real API
6. Assemble `App.tsx`: input → extraction → player, apply dark-mode CSS
7. Manual pass: test against 3+ real newsletters (the spec's success criterion), fix extraction edge cases
8. Deploy to Vercel, verify `/api/extract` works in production (not just `vercel dev`)

Rationale for this order: the riskiest, most make-or-break piece (extraction quality) is validated early and in isolation (step 2), before any UI work depends on it. Pure logic (step 3) is next since it's cheap to test and unblocks the player. UI is built bottom-up so each piece can be manually verified before wiring the next.

## What Can Be Parallelized

If working with sub-agents or just mentally batching work:
- Steps 2 (extraction API) and 3 (lib/rsvp.ts + lib/storage.ts) are independent — could be done in parallel.
- Step 5 (UrlInput) doesn't strictly need step 4 (RsvpPlayer) to be done first — could also parallelize with step 4.
- Step 6 (App shell) is the sync point — it needs everything else done first. Sequential, not parallelizable.

## Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Readability fails on many real-world newsletters (JS-rendered, non-semantic HTML) | Validate against 3+ *real* newsletters early (step 2), not synthetic test fixtures only. If failure rate is high, revisit extraction approach before building more UI on top of it. |
| Some newsletter sites block server-side fetches (bot detection, user-agent checks) | Set a realistic User-Agent header in the fetch call; document as a known limitation if a given source still blocks it — no elaborate workaround (e.g. headless browser) in v1 scope. |
| `vercel dev` behaves differently from production deploy | Explicit step 8 verifies the deployed `/api/extract` function directly, not just local dev. |
| localStorage grows unbounded if user reads many newsletters | Out of scope for v1 per spec (no persistence beyond position); acceptable risk given personal single-user use. |

## Verification Checkpoints

- **After step 2:** `api/extract.ts` returns clean text for 2-3 manually chosen newsletter URLs (curl or browser hit against `vercel dev`)
- **After step 3:** `npm test` passes for `rsvp.test.ts` and a new `storage.test.ts`
- **After step 4:** Manual check in browser — play/pause/rewind against hardcoded sample text behaves correctly
- **After step 6:** Full manual flow — paste URL, read, close, reopen same URL, confirm resume works
- **After step 8:** Production Vercel URL works end-to-end, matching spec's Success Criteria checklist

## Open Question Before Tasks Phase

None — spec's open questions were resolved (URL-keyed position, single-word chunking, error-message-only failure handling). Ready to break this into a task list unless you want to adjust the order or risk list above.
