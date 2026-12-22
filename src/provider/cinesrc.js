// CineSrc uses TMDB IDs directly. It exposes an embedded web player,
// not a direct media file, so Nuvio should treat this as an external URL.
var BASE = 'https://cinesrc.st/embed';

function validId(value) {
  var n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? String(n) : null;
}

function getStreams(tmdbId, mediaType, season, episode) {
  var id = validId(tmdbId);
  var type = String(mediaType || '').toLowerCase();

  if (!id) return Promise.resolve([]);

  var url;
  if (type === 'movie') {
    url = BASE + '/movie/' + encodeURIComponent(id);
  } else if (type === 'tv' || type === 'series') {
    var s = validId(season);
    var e = validId(episode);
    if (!s || !e) return Promise.resolve([]);
    url = BASE + '/tv/' + encodeURIComponent(id) + '?s=' +
      encodeURIComponent(s) + '&e=' + encodeURIComponent(e);
  } else {
    return Promise.resolve([]);
  }

  return Promise.resolve([{
    name: 'CineSrc',
    title: type === 'movie' ? 'CineSrc · Movie player' :
      'CineSrc · S' + season + 'E' + episode + ' player',
    // externalUrl tells Nuvio to open the player page in a browser.
    // url is also supplied for compatibility with plugin runtimes that
    // require a URL field when parsing a stream candidate.
    url: url,
    externalUrl: url,
    quality: 'External'
  }]);
}

module.exports = { getStreams: getStreams };
