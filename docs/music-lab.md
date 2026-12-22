# Music Lab and The First Song

This English edition is ready for private review. Keep review files and temporary previews outside the website.

## What a guest sees

- The English homepage displays the midnight rehearsal between Venue Time Machine and the company story. The English footer links to `/en/music-lab/` throughout the year.
- `/en/first-song/` is a full HTML document with its own audio controls. Use a regular link. It deliberately omits the main site's chat and analytics. It serves share metadata on the initial request, with a different illustration in each edition.
- The cutoff is 1 January 2027 at midnight in Bangkok, equivalent to 31 December 2026 at 17:00 UTC. See `lib/music-lab.ts`. The homepage checks the browser clock and clears the feature when the deadline passes or the tab returns. The hub and rehearsal check the server clock on each request. An idle countdown rolls over. A host working on a sheet can finish before returning to the start. There is no external scheduler or annual reset.
- The year-round start defaults to a toast. Six event options are available throughout the campaign. For a permanent event link append `?event=` and one of `toast`, `wedding`, `gala`, `chinese-new-year`, `valentines-day`, `songkran`. Choosing an occasion changes the signal, soundcheck and printable sheet. It does not select music by genre, country or religion.

## Asset record

The private First Song production in BMAsia Content at `9f4def0` supplies the artwork, webfonts, logo variant and matched excerpts. The two conceptual stills were created with AI. The transparent mark is the light-lettered CRM variant. Confirm the campaign treatment with Norbert when reviewing. The original BMAsia PNG appears on cue sheets.

See [the original demo record](../public/audio/beat-breeze-demo/README.md) and [excerpt checksums](../components/music-lab/sources.json). A, B and C are 12-second excerpts cut from the existing Beat Breeze web demos. Each is fetched on demand. The count-in uses three locally synthesised tones. No Soundtrack recording, playlist, embed or external audio service is used. The two optional fields go only to an in-browser canvas. No venue or account is controlled.

## Verification

Run `node --experimental-strip-types scripts/check-music-lab.mjs` with the project’s Node 22 release. Run lint, typecheck, check:typography, check:locales and the production build. For the 22 December review, independent localhost processes served the same build with the real clock and a January clock. Four Chrome viewports from 320 to 1440 pixels exercised both editions, the two timing choices, A/B/C, name entry and PNG export. Verify an actual phone and the public link card before any social launch. The public card can be cached by the destination network after the page changes.

Keep deployment and social approval separate. Confirm music attribution and disclosure, final brand use and the public site release before requesting a live Facebook preview. No public release, post, advertising or schedule is part of the private build.
