# CineSrc Stremio addon for Nuvio

This is a separate Stremio-compatible addon endpoint. It is not a Nuvio local
JavaScript scraper plugin.

## Why this uses an addon

Nuvio's local scraper result parser requires a `url` and converts it to a
stream with `externalUrl = null`. Its Stremio addon integration accepts
`externalUrl`. For an external link, the stream response must contain
`externalUrl` and omit `url`; Nuvio then opens the link in the system
browser when the user selects it.

This addon intentionally returns CineSrc's embed page as an external link.
It does not extract media URLs, bypass DRM, defeat access challenges, or
forward browser cookies. Browser playback is the expected behavior; in-app
video playback is not promised.

## Deploy as a Cloudflare Worker

1. Create a new Worker in your Cloudflare dashboard.
2. Replace its starter code with the contents of [worker.js](./worker.js).
3. Deploy the Worker and copy its public HTTPS origin, for example
   `https://your-worker.your-subdomain.workers.dev`.
4. Check that `/manifest.json` returns the addon manifest.
5. In Nuvio, add the addon using the full manifest URL:
   `https://your-worker.your-subdomain.workers.dev/manifest.json`.

No TMDB API key is needed. The addon uses the TMDB ID and episode numbering
already present in the Stremio stream request.

## Expected routes

- Movie: `/stream/movie/tmdb:238.json` returns an external link to
  `https://cinesrc.st/embed/movie/238`.
- Episode: `/stream/series/tmdb:1396:1:1.json` returns an external link to
  `https://cinesrc.st/embed/tv/1396?s=1&e=1`.

Depending on URL handling, the colon characters in these example paths may
appear percent-encoded; the Worker decodes the path segment.

## Limitations

- Select the CineSrc stream manually. Nuvio's autoplay selector excludes
  ordinary external web links.
- Nuvio launches the system browser; this is not an embedded in-app player.
- The addon only constructs documented CineSrc embed URLs. The user must
  have access to CineSrc and the page must work in their browser.
- This repository does not host or proxy CineSrc video content.
