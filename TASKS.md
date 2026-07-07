# Tasks: RSVP Reader

Implements PLAN.md. Tasks are ordered by dependency — do them in order.

- [x] Task: Scaffold Vite + React + TypeScript project with Vercel config
  - Acceptance: `npm run dev` serves a blank page; `vercel dev` runs locally without error; project structure matches SPEC.md's Project Structure section
  - Verify: `npm run build` succeeds; `vercel dev` starts and serves the app on localhost
  - Files: `package.json`, `vite.config.ts`, `tsconfig.json`, `vercel.json`, `src/main.tsx`, `src/App.tsx`, `index.html`

- [x] Task: Add Vitest + Testing Library setup
  - Acceptance: `npm test` runs and passes with zero tests (empty baseline)
  - Verify: `npm test` exits 0
  - Files: `package.json`, `vitest.config.ts`, `tests/setup.ts`

- [x] Task: Build `api/extract.ts` — fetch URL, run Readability, return clean text
  - Acceptance: Given a real newsletter URL, returns `{ title: string, text: string }` with no nav/ad/footer content; given an unparseable URL, returns a clear error response (e.g. `{ error: string }` with appropriate status code)
  - Verify: Manually hit the endpoint via `vercel dev` with curl/browser against 3+ real newsletter URLs (e.g. Substack, a marketing newsletter, a blog-style newsletter); confirm output is clean article text
  - Files: `api/extract.ts`, `package.json` (add `@mozilla/readability`, `jsdom` deps)

- [x] Task: Write tests for `api/extract.ts` using mocked HTML fixtures
  - Acceptance: Tests cover a successful extraction case and a failure case (malformed/unparseable HTML), using local fixture files — no live network calls
  - Verify: `npm test` passes `tests/extract.test.ts`
  - Files: `tests/extract.test.ts`, `tests/fixtures/*.html`

- [x] Task: Build `lib/rsvp.ts` — split article text into words for playback
  - Acceptance: Given article text, returns a `string[]` of words in reading order; handles punctuation and whitespace sensibly (no empty-string entries, no words with stray whitespace)
  - Verify: `npm test` passes `tests/rsvp.test.ts` covering typical text, punctuation edge cases, and empty input
  - Files: `src/lib/rsvp.ts`, `tests/rsvp.test.ts`

- [x] Task: Build `lib/storage.ts` — save/load reading position by URL in localStorage
  - Acceptance: `savePosition(url, index)` and `getPosition(url)` round-trip correctly; `getPosition` on an unseen URL returns a sensible default (e.g. `0` or `undefined`)
  - Verify: `npm test` passes `tests/storage.test.ts` (mock `localStorage` in test environment)
  - Files: `src/lib/storage.ts`, `src/lib/types.ts`, `tests/storage.test.ts`

- [x] Task: Build `RsvpPlayer` component with hardcoded sample text
  - Acceptance: Renders one word at a time; play/pause toggles playback; rewind resets to start (or steps back one word); WPM control changes playback speed; calls `onPositionChange` as it advances
  - Verify: Component test using Testing Library confirms play advances the displayed word over time, pause halts it, rewind resets index; manual check in browser with sample text confirms visually
  - Files: `src/components/RsvpPlayer.tsx`, `tests/RsvpPlayer.test.tsx`

- [x] Task: Build `UrlInput` component wired to `/api/extract`
  - Acceptance: Submitting a URL calls the API, shows a loading state while pending, surfaces the extracted article on success, shows a clear error message on failure
  - Verify: Manual check in browser — paste a real newsletter URL, confirm loading → success flow; paste an invalid/unparseable URL, confirm error message appears
  - Files: `src/components/UrlInput.tsx`

- [x] Task: Assemble `App.tsx` — wire UrlInput → extraction result → RsvpPlayer, apply dark-mode styling
  - Acceptance: Full flow works: paste URL → extract → read via RSVP player → position saved on pause/close → reopening same URL resumes from saved position; app is dark-mode by default with no light-mode toggle
  - Verify: Manual end-to-end test — paste a newsletter URL, read partway, refresh the page, paste the same URL again, confirm playback resumes near the last position
  - Files: `src/App.tsx`, `src/index.css` (or equivalent global stylesheet)

- [x] Task: Manual validation pass against real newsletters (spec success criteria)
  - Acceptance: At least 3 distinct real-world newsletter sources produce clean extracted text and a working read-through experience
  - Verify: Manually test and note any sources that fail extraction; decide if any need special-casing or are accepted as known limitations
  - Files: none (validation only); may produce follow-up bug-fix tasks if issues are found

- [x] Task: Deploy to Vercel and verify production
  - Acceptance: `vercel deploy --prod` succeeds; the deployed app's `/api/extract` endpoint works against a real newsletter URL (not just `vercel dev`)
  - Verify: Hit the production URL in a browser, run the full paste → read → resume flow against the live deployment
  - Files: none (deployment config already handled in scaffold task)
