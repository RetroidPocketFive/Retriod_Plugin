# Movie and TV embed addon for Nuvio

This is a separate Stremio-compatible addon endpoint, not a Nuvio local JavaScript scraper plugin.

## Included providers

The Worker returns three named external player links for each supported movie or episode:

- **CineSrc** — existing integration, retained with its existing URL formats.
- **VidRift** — uses the provider's documented TMDB embed routes.
- **VidSrc** — uses the provider's documented TMDB embed routes on `vidsrc.mov`.

All providers are returned as `externalUrl` values. The addon does not extract media URLs, scrape hidden endpoints, bypass DRM, defeat access challenges, or forward browser cookies.

## Identifier support

The Worker accepts:
- TMDB IDs, such as `tmdb:238`
- IMDb IDs, such as `tt0068646` and episode IDs such as `tt0944947:1:1`

IMDb IDs are resolved to TMDB IDs through Cinemeta's metadata endpoint. No TMDB API key is required. If Cinemeta does not return a valid TMDB ID, the addon returns no streams rather than guessing.

## Provider URL formats

Movies:
- CineSrc: `https://cinesrc.st/embed/movie/{tmdb_id}`
- VidRift: `https://embed.vidrift.net/embed/movie/{tmdb_id}`
- VidSrc: `https://vidsrc.mov/embed/movie/{tmdb_id}`

TV episodes:
- CineSrc: `https://cinesrc.st/embed/tv/{tmdb_id}?s={season}&e={episode}`
- VidRift: `https://embed.vidrift.net/embed/tv/{tmdb_id}/{season}/{episode}`
- VidSrc: `https://vidsrc.mov/embed/tv/{tmdb_id}/{season}/{episode}`

## Deploy separately

1. Create a separate Cloudflare Worker for this update, or deploy this branch to a staging Worker first.
2. Replace its code with [worker.js](./worker.js).
3. Deploy and verify `/manifest.json`.
4. Test movie and series stream routes.
5. Add the staging Worker manifest URL to Nuvio for testing.

**The existing production CineSrc Worker is not changed by this repository pull request.** This branch only prepares the updated Worker source and documentation. Do not paste it into the production Worker until the staging tests pass and you choose to switch over.

## Example routes

- Movie (TMDB): `/stream/movie/tmdb:238.json`
- Movie (IMDb): `/stream/movie/tt0068646.json`
- Episode (TMDB): `/stream/series/tmdb:1396:1:1.json`
- Episode (IMDb): `/stream/series/tt0944947:1:1.json`

The Worker decodes percent-encoded path segments and caches successful IMDb-to-TMDB lookups in memory for up to six hours.

## Playback limitations

The addon returns provider embed pages as `externalUrl` only. It does not claim in-app playback or autoplay. The Nuvio client must support opening external URLs in a browser for this integration to work as intended.
