// 1Waves local scraper for Nuvio.
// This provider does NOT decrypt, unwrap, or bypass protected players.
// It only returns publicly exposed direct media URLs found in the fetched page HTML.
// If the site serves only an iframe/player page, this provider correctly returns [].

var BASE = "https://www.1waves.gd";
var UA = 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36';

function pageUrl(id, type, season, episode, title) { return title ? BASE + '/movies/' + id + '-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '/' : null; }


function lookupTitle(tmdbId) {
  var query = 'SELECT ?title WHERE { ?item wdt:P4947 "' + String(tmdbId).replace(/[^0-9]/g, '') + '" . ?item rdfs:label ?title . FILTER(LANG(?title)="en") } LIMIT 1';
  return fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(query), {
    headers: { 'Accept': 'application/sparql-results+json', 'User-Agent': UA }
  }).then(function (r) { if (!r.ok) throw new Error('Wikidata HTTP ' + r.status); return r.json(); })
    .then(function (j) {
      var b = j && j.results && j.results.bindings && j.results.bindings[0];
      return b && b.title ? b.title.value : null;
    });
}

function extractDirectUrls(html) {
  if (typeof html !== 'string' || !html) return [];
  // Normalize common HTML/JavaScript escaping, without decoding encrypted payloads.
  var text = html.replace(/\\\//g, '/')
    .replace(/&amp;/gi, '&')
    .replace(/\\u0026/gi, '&')
    .replace(/\\u003d/gi, '=')
    .replace(/\\u002f/gi, '/');
  var re = /https?:\\?\/\\?\/[^"'\\s<>\\\\]+?\\?\.(?:m3u8|mp4|mpd)(?:\\?\?[^"'\\s<>\\\\]*)?/gi;
  var found = [];
  var match;
  while ((match = re.exec(text)) !== null) {
    var value = match[0].replace(/\\\//g, '/').replace(/\\u0026/gi, '&');
    value = value.replace(/[),;]+$/, '');
    if (found.indexOf(value) === -1) found.push(value);
  }
  return found;
}

function fetchDirect(page) {
  if (!page) return Promise.resolve([]);
  return fetch(page, {
    headers: {
      'User-Agent': UA,
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Referer': BASE + '/'
    }
  }).then(function (response) {
    if (!response.ok) throw new Error('Provider page HTTP ' + response.status);
    return response.text();
  }).then(function (html) {
    return extractDirectUrls(html).map(function (url, index) {
      var ext = (url.match(/\\.(m3u8|mp4|mpd)(?:[?#]|$)/i) || [,'stream'])[1].toUpperCase();
      return {
        name: "1Waves",
        title: 'Public direct ' + ext + ' URL' + (index ? ' #' + (index + 1) : ''),
        url: url,
        quality: 'Unknown',
        headers: { 'User-Agent': UA, 'Referer': BASE + '/' }
      };
    });
  }).catch(function (error) {
    console.log('[1waves] ' + (error && error.message ? error.message : error));
    return [];
  });
}

function getStreams(tmdbId, mediaType, seasonNum, episodeNum) {
  var id = String(tmdbId || '').replace(/[^0-9]/g, '');
  if (!id) return Promise.resolve([]);
  var type = mediaType === 'tv' || mediaType === 'series' ? 'tv' : 'movie';
  if (["movie"].indexOf(type) === -1) return Promise.resolve([]);
  if (type === 'tv' && (!Number(seasonNum) || !Number(episodeNum))) return Promise.resolve([]);
  return lookupTitle(id).then(function (title) {
    var page = pageUrl(id, type, seasonNum, episodeNum, title);
    return page ? fetchDirect(page) : [];
  }).catch(function () { return []; });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { getStreams: getStreams };
} else {
  global.getStreams = getStreams;
}
