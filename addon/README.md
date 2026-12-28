# Retriod_Plugin

Retriod_Plugin provides the external-player integrations for movies and TV, alongside the separate Nuvio local plugin.

## Included providers

Retriod_Plugin returns three named external player links for each supported movie or episode:

- **CineSrc**
- **VidRift**
- **VidSrc**

All three are returned as `externalUrl` values. Retriod_Plugin does not extract media URLs, scrape hidden endpoints, bypass DRM, defeat access challenges, or forward browser cookies.

## Identifier support

Retriod_Plugin accepts:
- TMDB IDs, such as `tmdb:238`
- IMDb IDs, such as `tt0068646` and episode IDs such as `tt0944947:1:1`

IMDb IDs are resolved to TMDB IDs through Cinemeta's metadata endpoint. No TMDB API key is required. If Cinemeta does not return a valid TMDB ID, Retriod_Plugin returns no streams rather than guessing.

## Provider URL formats

Movies:
- CineSrc: `https://cinesrc.st/embed/movie/{tmdb_id}`
- VidRift: `https://embed.vidrift.net/embed/movie/{tmdb_id}`
- VidSrc: `https://vidsrc.mov/embed/movie/{tmdb_id}`

TV episodes:
- CineSrc: `https://cinesrc.st/embed/tv/{tmdb_id}?s={season}&e={episode}`
- VidRift: `https://embed.vidrift.net/embed/tv/{tmdb_id}/{season}/{episode}`
- VidSrc: `https://vidsrc.mov/embed/tv/{tmdb_id}/{season}/{episode}`

## Deployment

The Worker source is in [worker.js](./worker.js). Deploy it to the Cloudflare Worker configured for Retriod_Plugin, then verify its `/manifest.json` and movie/series stream routes.

## Example routes

- Movie (TMDB): `/stream/movie/tmdb:238.json`
- Movie (IMDb): `/stream/movie/tt0068646.json`
- Episode (TMDB): `/stream/series/tmdb:1396:1:1.json`
- Episode (IMDb): `/stream/series/tt0944947:1:1.json`

Retriod_Plugin decodes percent-encoded path segments and caches successful IMDb-to-TMDB lookups in memory for up to six hours.

## Playback limitations

Retriod_Plugin returns provider embed pages as `externalUrl` only. It does not claim in-app playback or autoplay. Nuvio must support opening external URLs in a browser for these integrations to work as intended.
