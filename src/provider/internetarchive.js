var IA = 'https://archive.org';
var UA = { 'User-Agent': 'NuvioArchivePlugin/1.0' };

function getJson(url) {
  return fetch(url, { headers: UA }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  });
}

// TMDB movie ID -> title and year via Wikidata (no API key needed)
function lookup(tmdbId) {
  var q = 'SELECT ?label (MIN(YEAR(?d)) AS ?year) WHERE { ?f wdt:P4947 "' + Number(tmdbId) +
    '"; wdt:P577 ?d; rdfs:label ?label. FILTER(LANG(?label)="en") } GROUP BY ?label';
  return getJson('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q))
    .then(function (j) {
      var b = j.results.bindings[0];
      if (!b) throw new Error('Film not found on Wikidata');
      return { title: b.label.value, year: Number(b.year.value) };
    });
}

function norm(s) {
  return String(s).toLowerCase().replace(/\(?\b(18|19|20)\d\d\b\)?/g, '')
    .replace(/^(the|a|an) /, '').replace(/[^a-z0-9]/g, '');
}

// Public domain by age (US), or marked as public domain / Creative Commons
function allowed(doc, year) {
  return year <= 1930 || /publicdomain|creativecommons/.test(doc.licenseurl || '');
}

function search(film) {
  var q = 'title:("' + film.title.replace(/["\\]/g, ' ') + '") AND mediatype:movies';
  return getJson(IA + '/advancedsearch.php?q=' + encodeURIComponent(q) +
    '&fl[]=identifier&fl[]=title&fl[]=year&fl[]=licenseurl&sort[]=downloads+desc&rows=30&output=json')
    .then(function (j) {
      return j.response.docs.filter(function (d) {
        return norm(d.title) === norm(film.title) &&
          (!d.year || Math.abs(Number(d.year) - film.year) <= 1) &&
          allowed(d, film.year);
      }).slice(0, 4);
    });
}

function files(doc, film) {
  return getJson(IA + '/metadata/' + encodeURIComponent(doc.identifier)).then(function (m) {
    return (m.files || []).filter(function (f) {
      // size filter skips trailers and clips
      return /\.(mp4|mkv)$/i.test(f.name) && Number(f.size) > 50e6 && f.private !== 'true';
    }).map(function (f) {
      var h = Number(f.height);
      return {
        name: 'Internet Archive',
        title: film.title + ' (' + film.year + ') - ' + (Number(f.size) / 1e9).toFixed(2) + ' GB',
        url: IA + '/download/' + encodeURIComponent(doc.identifier) + '/' +
          f.name.split('/').map(encodeURIComponent).join('/'),
        quality: h ? h + 'p' : 'SD',
        headers: UA
      };
    });
  }).catch(function () { return []; });
}

function getStreams(tmdbId, mediaType) {
  if (mediaType !== 'movie') return Promise.resolve([]);
  return lookup(tmdbId).then(function (film) {
    return search(film).then(function (docs) {
      return Promise.all(docs.map(function (d) { return files(d, film); }));
    });
  }).then(function (lists) {
    return [].concat.apply([], lists);
  }).catch(function (e) {
    console.log('[InternetArchive] ' + e.message);
    return [];
  });
}

module.exports = { getStreams: getStreams };
