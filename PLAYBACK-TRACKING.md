# Playback tracking setup and player limits

## Supabase setup

Apply `supabase/migrations/20261218000000_playback_tracking.sql` to the project before enabling account playback sync. It creates owner-scoped RLS tables for current resume positions and separate viewing sessions, plus RPC functions used by `js/auth.js`.

The app currently authenticates with its existing token RPCs rather than Supabase Auth JWTs. The migration validates that token with `ap_get_me`, then sets the request-local user claim used by the RLS policies. Do not replace that validation with a client-supplied user ID.

## Timestamp support

- **Cinelite:** The current live embed bundle emits `CINELITE_PLAYBACK_PROGRESS` messages with the media ID, TV season and episode, current time, duration, and completion state. The bundle parses `t`, `start`, and `time` start-time parameters. The app accepts messages only from `https://embed.cinelite.st` and the active iframe, then checks media and episode identity before saving. Cinelite does not publish a stable embed API contract, so upstream changes may break sync or resume.
- **NexPlay:** This app's NexPlay option uses its existing resolver and third-party iframe hosts. There is no single provider API or reliable timestamp message shared by those hosts. Progress and resume are enabled only when a resolver returns a native video/HLS stream that the app itself can read. Opaque iframes are marked unsupported; their progress is never guessed.

Continue Watching links include the saved timestamp and prefer the player recorded with that progress entry. Cinelite seek relies on the current bundle's observed start-time parsing; NexPlay resume is available only when its resolver returns a native video or HLS stream. The chosen player preference remains saved for later title visits.

## Embed isolation limits

The player frames are sandboxed without popup or top-level navigation permissions. The parent page also blocks third-party `window.open` calls. Sandboxing cannot remove scripts, overlays, or advertisements rendered inside a cross-origin player itself. Cinelite currently loads third-party scripts inside its frame, so an ad-free guarantee would require a player-side option or a different approved stream source.

## Deployment prerequisite

The playback migration must be applied by a Supabase project administrator. The configured public API key cannot apply schema changes, and no admin database credential is stored in this repository.
