# Absolute Padam 2.0: implementation audit

## Current application shape

- Static HTML pages served directly from the repository; no frontend framework or package manifest. `server.js` serves files and exposes account and watch-history APIs.
- TMDB is the movie and television metadata source. Anime uses AniList/Jikan. Streaming provider results are regional and come from TMDB watch-provider endpoints.
- Supabase RPCs now provide account, profile, history, and admin operations. Preserve the existing RPC contract and `ap-auth-change` event.
- Existing title detail and playback are in `watch.html` / `js/watch.js`; keep using `getWatchUrl()` and that route rather than making a second detail/player system.
- `discover.html` and `js/discover.js` provide query-string routes for categories, platforms, studios/universes, genres, international cinema, animation, documentaries, classics, upcoming titles, curated collections, people, and timelines. The route is parsed from `?route=` so static hosting can refresh it without server rewrites.
- The home catalog/search and hero live in `index.html` / `js/app.js`. Profile, special Road to Doomsday, and player pages are separate documents.

## Existing journeys to retain

1. Home: browse movie, television, and anime rows; change language; search with suggestions and recent searches; open title details, trailer, or the existing watch route.
2. Discovery: open a category or subcollection; filter/search/sort content; browse provider, franchise, studio, genre, country, collection, person, and timeline routes; return with browser history.
3. Account: sign in or sign up through Supabase RPC, edit profile/avatar, view or clear history, and use admin user listing.
4. Watch: select a movie/episode and source; play, seek, change quality, toggle theater/lights/fullscreen, use keyboard shortcuts, browse episodes/recommendations, rate, and record watch history.
5. Road to Doomsday: follow its custom event timeline and search/hydrate title cards.

## Motion concepts to carry into the new interface

- Featured title reveal: backdrop settles with a restrained zoom while title, metadata, actions, and synopsis enter in a staggered sequence.
- Poster portal: a controlled animated edge trace signals card focus/hover; keep it brief and secondary to the art.
- Thanos snap: target card fragments/disappears after the snap gesture, with the existing content-specific trigger and completion callback retained.
- Doom glitch: short, sharp RGB split and scanline distortion for the Doom-specific card and player states, never a permanent page effect.
- Clapperboard: full cinematic intro and quicker repeat transition between the special Road to Doomsday page and the main experience.
- Road to Doomsday: emblem, lightning burst, and overlay exit sequence.
- Keep reduced-motion behavior; preserve the player's gesture pulse and existing modal, search overlay, and row reveal intent in newly authored transitions.

## New design direction

Reading this as: entertainment discovery product for film and series fans, with an editorial screening-room language, dial ENERGY 3 / RHYTHM 3 / MOTION 2. Use a deep blue-green ink canvas, warm silver typography, and one persimmon accent. Let artwork set each hub's color temperature. The signature motif is a narrow frame-line that borrows the geometry of a film aperture, used sparingly for active navigation and timelines. Build a new responsive shell and content component system; keep data access and business behavior separate from presentation.

## Capture and verification notes

- Baseline screenshots requested before implementation. No browser automation executable or screenshot integration was available during the initial inspection; capture is pending an available browser runtime.
- The user explicitly requests full functional, route, and responsive QA after implementation.
