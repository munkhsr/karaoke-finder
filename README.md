# Karaoke Hub — Next.js

React + Next.js App Router version of Karaoke Hub. The original 4,576-song catalogue, alternate codes and researched hit/new selections are preserved.

## Run locally

Install Node.js 22 LTS or later, then run:

```sh
npm install
npm run dev
```

Open http://localhost:3000. Live Server and opening `index.html` directly show the previous static version, not the Next.js app.

If using the workspace-local Node runtime provisioned during migration, run from PowerShell:

```powershell
$env:PATH = "$PWD\.tools\node-v22.23.3-win-x64;$env:PATH"
npm.cmd run dev
```

## Validation and deployment

```sh
npm test
npm run build
npm start
```

The site is a static export (`output: 'export'`) hosted on Cloudflare Workers static assets (`wrangler.jsonc`, no Worker script). `npm run build` writes everything to `out/`, including one HTML page per song; `postbuild` (`scripts/prune-export.mjs`) then drops the per-song client navigation payloads, which are never requested, to stay well under the free plan's 20,000 files per deployment. `npm start` serves `out/` locally the same way (`scripts/serve-export.mjs`); `npx wrangler dev` runs it in Cloudflare's own runtime.

Cloudflare Workers Builds settings: build command `npm run build`, deploy command `npx wrangler deploy`. Every push to `main`, including the weekly hit songs commit, rebuilds and deploys the site.

Routes: `/`, `/hit-songs`, `/favorites`, `/songs/[slug]`. Redirects live in `public/_redirects`: old `/index.html` and `/hit-songs.html` URLs go to the corresponding routes, and the removed new songs list (`/new-songs`, `/new-songs.html`) goes to `/`. Cache headers live in `public/_headers`.

## Google Analytics

GA4 is configured for `G-1PHTLHG65N` in `lib/analytics.mjs` and loads once from the root layout.

- `search_no_results`: sent after 1.5 seconds without typing, for a search of at least two characters that has no match anywhere in the catalogue. Parameters: `search_term`, `search_scope`.
- `code_copied`: sent only after a successful clipboard copy, with `song_title`, `artist`, `karaoke_code`, and `code_type` (the visible Код 1/Код 2 label).

After deploying, open Google Analytics → Reports → Realtime, search for an unavailable song, and copy a song code to check both event names. Standard reports can take 24–48 hours to populate. To report the actual search terms, songs and codes, add event-scoped custom dimensions under Admin → Custom definitions for `search_term`, `song_title`, `artist`, `karaoke_code`, `code_type`, and `search_scope`. These report details require registration in GA4; sending the parameters alone does not create custom dimensions.

Browser verification uses a stub for the external Google script so test activity is not sent to the production property.

### Weekly hit songs

Every Monday at 12:00 Ulaanbaatar time, `.github/workflows/weekly-hits.yml` runs `scripts/update-weekly-hits.mjs`, which writes the 33 songs with the most `song_code_view` events in the previous Monday–Sunday to `lib/weekly-hits.json` (ranking in `lib/weekly-ranking.mjs`). The homepage shows the first four as Хит дуунууд and `/hit-songs` shows all 33. If GA4 cannot be read or fewer than 33 songs can be identified, the previous list is kept.

- The workflow needs the repository secret `GA4_SERVICE_ACCOUNT_JSON`: a Google Cloud service-account JSON key whose email has Viewer access to the GA4 property.
- Songs are matched by `song_title`. Titles shared by several catalogue songs are skipped unless the `artist` event-scoped custom dimension is registered in GA4; once it is, the script uses it automatically.

## Homepage popup

`components/PromoBanner.jsx` opens the popup when the homepage is loaded or refreshed (not on in-app navigation back to `/`); `PROMO_ENABLED` turns it off. The partner shown is set in `lib/promo.mjs`: the image in `public/assets/partners/`, its alt text, the phone number, and `hotspot`, the phone number's box on the image in percent. Only that box dials the number. Set `POPUP_PARTNER` to `null` to show the house ad instead. `PAGE_PARTNERS` in the same file does the same for the homepage banner (`home`, under the search box) and the banner under the song codes (`song_detail`): an image plus one or more tappable boxes (`links`), e.g. ZUNO's Facebook page and phone number. Taps send `banner_click` with `banner_target` (`facebook`, `phone`). Opening sends `banner_impression` and tapping the number sends `banner_click`, both with `banner_id` (e.g. `zuno-drive`) and `banner_placement: popup`.

## Files

- `components/KaraokeApp.jsx`: search, menu, cards, favorites, clipboard and detail dialog.
- `components/Icons.jsx`: shared SVG icons.
- `app/globals.css`: consolidated responsive styles.
- `lib/search.mjs`: catalogue search and identity matching.
- `public/assets`: hero and supplied design-reference artwork. Reference portraits and advertisements are illustrative mockup assets.

The original `song-data*.js` and `song-selections.js` remain the source of truth. After editing them, run `npm run catalogue`; this also runs before production builds. `lib/catalogue.json` and `lib/selections.json` are generated from those sources.

The root HTML/CSS/script files are retained as the previous static version. New design changes belong in the React components and `app/globals.css`.

Code detail analytics: `song_code_view` fires once per opened detail (including direct song links), with `song_title`, `artist`, `search_term`, `search_scope`. Reopening counts again. This does not measure banner visibility. Register these event-scoped dimensions in GA4 to report their values; event counts appear independently. Search cards now show a compact Код харах action; actual codes and copying are available inside the dialog.
