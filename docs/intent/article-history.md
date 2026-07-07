# Article History

## Outcome
A history list on the home screen showing previously-opened articles by title,
with a progress indicator (e.g. "43% read" / "Finished"), most-recent first —
clicking one re-extracts that URL live and resumes the `RsvpPlayer` at the
saved position.

## User
The returning reader who doesn't want to re-find/re-paste a URL to pick up
where they left off.

## Why now
Position-resuming already works if you paste the same URL again (via
`storage.ts`'s `savePosition`/`getPosition`), but there's no way to
*discover* or *re-select* a past article without remembering its URL.

## Success
From the home screen, the user can see what they've read/started, click one,
and land back exactly at their saved word position — no manual URL re-entry.

## Constraint
Reuse the existing per-URL model rather than persisting full article text —
clicking a history item triggers a fresh extraction, same as pasting the URL.

## Behavior details (confirmed during interview)
- An entry is added as soon as an article is successfully extracted (not
  gated on pressing Play), since extraction and entering the reader view
  happen at the same moment in the current flow.
- Re-opening a URL already in history updates that entry in place (new
  progress, moves to top) rather than creating a duplicate.
- Progress is derived from `index` / `words.length` at the moment
  `RsvpPlayer` reports position changes.

## Out of scope
- No delete/clear UI for history entries.
- No offline replay of cached article text (title/progress are cached,
  full text is not).
- No cap on history list size.
