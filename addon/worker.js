/**
 * CineSrc Stremio-compatible addon for Nuvio.
 * Returns CineSrc's documented embed page as externalUrl only. Nuvio opens it
 * in the system browser. This does not extract streams or bypass access controls.
 */
const CINESRC_BASE = "https://cinesrc.st";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, OPTIONS",
      "cache-control": "no-store"
    }
  });
}

function cleanTmdbId(value) {
  const id = String(value || "").replace(/^tmdb:/i, "");
  return /^[1-9][0-9]*$/.test(id) ? id : null;
}

function parseMovieId(rawId) {
  const parts = String(rawId || "").split(":");
  if (parts.length === 2 && parts[0].toLowerCase() === "tmdb") return cleanTmdbId(parts[1]);
  if (parts.length === 1) return cleanTmdbId(parts[0]);
  return null;
}

function parseSeriesId(rawId) {
  const parts = String(rawId || "").split(":");
  let id, season, episode;
  if (parts.length === 4 && parts[0].toLowerCase() === "tmdb") {
    [, id, season, episode] = parts;
  } else if (parts.length === 3) {
    [id, season, episode] = parts;
  } else {
    return null;
  }
  id = cleanTmdbId(id);
  if (!id || !/^[1-9][0-9]*$/.test(season) || !/^[1-9][0-9]*$/.test(episode)) return null;
  return { id, season, episode };
}

function manifest() {
  return {
    id: "org.retroidpocketfive.cinesrc",
    version: "1.0.0",
    name: "CineSrc External Player",
    description: "Opens CineSrc's documented embed player in the system browser.",
    resources: ["stream"],
    types: ["movie", "series"],
    idPrefixes: ["tmdb:"],
    catalogs: [],
    behaviorHints: { configurable: false, configurationRequired: false }
  };
}

function streamResponse(stream) {
  return json({ streams: stream ? [stream] : [] });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET, OPTIONS",
        "access-control-allow-headers": "content-type"
      }});
    }
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405);
    if (url.pathname === "/manifest.json") return json(manifest());

    const match = url.pathname.match(/^\/stream\/(movie|series)\/(.+)\.json$/);
    if (!match) return json({ error: "Not found" }, 404);

    let rawId;
    try { rawId = decodeURIComponent(match[2]); } catch { return streamResponse(null); }

    if (match[1] === "movie") {
      const id = parseMovieId(rawId);
      if (!id) return streamResponse(null);
      return streamResponse({
        name: "CineSrc",
        description: "Opens the CineSrc movie player in your browser.",
        externalUrl: CINESRC_BASE + "/embed/movie/" + encodeURIComponent(id)
      });
    }

    const episode = parseSeriesId(rawId);
    if (!episode) return streamResponse(null);
    const embed = new URL(CINESRC_BASE + "/embed/tv/" + encodeURIComponent(episode.id));
    embed.searchParams.set("s", episode.season);
    embed.searchParams.set("e", episode.episode);
    return streamResponse({
      name: "CineSrc",
      description: "Opens the CineSrc episode player in your browser.",
      externalUrl: embed.toString()
    });
  }
};
