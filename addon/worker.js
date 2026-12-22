/**
 * CineSrc Stremio-compatible addon for Nuvio.
 * Returns CineSrc's documented embed page as externalUrl only.
 * IMDb IDs are resolved through Cinemeta metadata; no TMDB API key is required.
 * This does not extract streams or bypass access controls.
 */
const CINESRC_BASE = "https://cinesrc.st";
const CINEMETA_BASE = "https://v3-cinemeta.strem.io";
const META_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const metaCache = new Map();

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
  const value = String(rawId || "");
  if (/^tt[0-9]{7,10}$/i.test(value)) return { kind: "imdb", id: value };
  const parts = value.split(":");
  if (parts.length === 2 && parts[0].toLowerCase() === "tmdb") {
    return { kind: "tmdb", id: cleanTmdbId(parts[1]) };
  }
  if (parts.length === 1) return { kind: "tmdb", id: cleanTmdbId(value) };
  return null;
}

function parseSeriesId(rawId) {
  const parts = String(rawId || "").split(":");
  let id, season, episode, kind = "tmdb";
  if (parts.length === 3 && /^tt[0-9]{7,10}$/i.test(parts[0])) {
    [id, season, episode] = parts;
    kind = "imdb";
  } else if (parts.length === 4 && parts[0].toLowerCase() === "tmdb") {
    [, id, season, episode] = parts;
  } else if (parts.length === 3) {
    [id, season, episode] = parts;
  } else {
    return null;
  }
  if (!/^[1-9][0-9]*$/.test(season) || !/^[1-9][0-9]*$/.test(episode)) return null;
  if (kind === "imdb" && !/^tt[0-9]{7,10}$/i.test(id)) return null;
  if (kind === "tmdb") {
    id = cleanTmdbId(id);
    if (!id) return null;
  }
  return { kind, id, season, episode };
}

async function resolveImdbToTmdb(type, imdbId) {
  const cacheKey = type + ":" + imdbId;
  const cached = metaCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.tmdbId;
  try {
    const response = await fetch(
      CINEMETA_BASE + "/meta/" + type + "/" + encodeURIComponent(imdbId) + ".json",
      { headers: { "accept": "application/json" } }
    );
    if (!response.ok) return null;
    const payload = await response.json();
    const meta = payload && payload.meta;
    if (!meta || (meta.type && meta.type !== type)) return null;
    const tmdbId = cleanTmdbId(meta.moviedb_id);
    if (!tmdbId) return null;
    metaCache.set(cacheKey, { tmdbId, expiresAt: Date.now() + META_CACHE_TTL_MS });
    return tmdbId;
  } catch {
    return null;
  }
}

function manifest() {
  return {
    id: "org.retroidpocketfive.cinesrc",
    version: "1.1.0",
    name: "CineSrc External Player",
    description: "Opens CineSrc's documented embed player in the system browser.",
    resources: ["stream"],
    types: ["movie", "series"],
    idPrefixes: ["tmdb:", "tt"],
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
    try {
      rawId = decodeURIComponent(match[2]);
    } catch {
      return streamResponse(null);
    }

    if (match[1] === "movie") {
      const parsed = parseMovieId(rawId);
      if (!parsed || !parsed.id) return streamResponse(null);
      const tmdbId = parsed.kind === "imdb"
        ? await resolveImdbToTmdb("movie", parsed.id)
        : parsed.id;
      if (!tmdbId) return streamResponse(null);
      return streamResponse({
        name: "CineSrc",
        description: "Opens the CineSrc movie player in your browser.",
        externalUrl: CINESRC_BASE + "/embed/movie/" + encodeURIComponent(tmdbId)
      });
    }

    const episode = parseSeriesId(rawId);
    if (!episode) return streamResponse(null);
    const tmdbId = episode.kind === "imdb"
      ? await resolveImdbToTmdb("series", episode.id)
      : episode.id;
    if (!tmdbId) return streamResponse(null);

    const embed = new URL(CINESRC_BASE + "/embed/tv/" + encodeURIComponent(tmdbId));
    embed.searchParams.set("s", episode.season);
    embed.searchParams.set("e", episode.episode);
    return streamResponse({
      name: "CineSrc",
      description: "Opens the CineSrc episode player in your browser.",
      externalUrl: embed.toString()
    });
  }
};
