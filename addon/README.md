# Retriod_Plugin

Retriod_Plugin combines the Dailymotion search catalogue with external movie and TV player links. The existing Nuvio local plugin remains separate and continues to provide Internet Archive.

## Providers

### Dailymotion
- Search catalogue: `/catalog/movie/dailymotion-search.json?search={query}`
- Metadata: `/meta/movie/dm_{VIDEO_ID}.json`
- Stream result opens the official Dailymotion video page.
- Dailymotion results are individual videos, not title-matched movie/TV embeds.

### Movie and TV players
- **Videasy.ws** — movies and TV episodes
- **EmbedWave.cc** — movies and TV episodes
- **Nexa.mov** — movies and TV episodes
- **CineSRC** — movies and TV episodes (existing)
- **VidRift** — movies and TV episodes (existing)
- **VidSrc** — movies and TV episodes (existing)

### Movie page providers
- **Watched.cx** — movies
- **PonTV.to** — movies
- **MovieLair.xin** — movies
- **1Waves** — movies

The provider URL patterns and IMDb-to-TMDB fallback routes are adapted from the working reference implementation in [Dailymotion_Nuvio](https://github.com/RetroidPocketFive/Dailymotion_Nuvio). Providers are returned as `externalUrl` links; this add-on does not extract direct media files, scrape hidden endpoints, bypass DRM, defeat access challenges, or forward browser cookies.

## Identifier support

The add-on accepts TMDB movie IDs (`tmdb:238`), TMDB episode IDs (`tmdb:1396:1:1`), IMDb movie IDs (`tt0068646`), and IMDb episode IDs (`tt0944947:1:1`). IMDb identifiers are resolved to TMDB where a provider requires TMDB IDs. If a lookup fails, the affected provider link may return an explanatory error rather than guessing an ID.

## Add-on endpoints

- `/manifest.json`
- `/catalog/movie/dailymotion-search.json?search=...`
- `/meta/movie/dm_VIDEO_ID.json`
- `/stream/movie/tmdb:TMDB_ID.json`
- `/stream/series/tmdb:TMDB_ID:SEASON:EPISODE.json`
- `/stream/movie/ttIMDB_ID.json`
- `/stream/series/ttIMDB_ID:SEASON:EPISODE.json`

Nuvio may percent-encode colons in IDs; the Worker decodes them before parsing.

## Existing local plugin preserved

The root `manifest.json` and `providers/internetarchive.js` are unchanged. Internet Archive remains enabled as the local movie scraper. The add-on Worker is a separate integration and does not replace that local plugin.

## Deployment and verification

Deploy `worker.js` to the Cloudflare Worker configured for Retriod_Plugin, then check `/manifest.json`, the Dailymotion search catalogue, and movie/series stream routes. External player pages require Nuvio to support opening external URLs in a browser. Availability and playback on third-party sites can change independently of this project.
