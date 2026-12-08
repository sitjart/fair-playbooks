/* ═══════════════════════════════════════════════════════════════════════
   Search (/search/)
   ───────────────────────────────────────────────────────────────────────
   Reads search.json (built by Jekyll: one entry per module, game, journey
   and page) and filters it in the browser as you type. No library, nothing
   sent anywhere.

   A result must contain every word you typed. Order: a word in the title
   counts most, then the summary, then the rest of the page.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  var input = document.getElementById('search-q');
  var out = document.getElementById('search-results');
  var status = document.getElementById('search-status');
  if (!input || !out) return;
  var hint = status.textContent, docs = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // Compare without capitals or accents, so "resume" finds "résumé"
  function plain(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }

  function score(d, words) {
    var total = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i], s = 0;
      if (d._title.indexOf(w) > -1) s += 10;
      if (d._summary.indexOf(w) > -1) s += 4;
      if (d._text.indexOf(w) > -1) s += 1;
      if (!s) return 0;              // every word has to be there
      total += s;
    }
    return total;
  }

  // A few words either side of the first match, with the match marked
  function snippet(d, words) {
    var at = -1, len = 0;
    words.forEach(function (w) { var i = d._text.indexOf(w); if (i > -1 && (at < 0 || i < at)) { at = i; len = w.length; } });
    if (at < 0) return '';
    var from = Math.max(0, at - 70), to = Math.min(d.text.length, at + len + 90);
    return (from ? '… ' : '') + esc(d.text.slice(from, at)) + '<mark>' + esc(d.text.slice(at, at + len)) + '</mark>' + esc(d.text.slice(at + len, to)) + (to < d.text.length ? ' …' : '');
  }

  function run() {
    var q = input.value.trim();
    var url = new URL(location.href);
    if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
    history.replaceState(null, '', url);
    if (!docs) return;
    var words = plain(q).split(/\s+/).filter(function (w) { return w.length > 1; });
    if (!words.length) { out.innerHTML = ''; status.textContent = hint; return; }
    var hits = docs.map(function (d) { return { d: d, s: score(d, words) }; })
      .filter(function (h) { return h.s > 0; })
      .sort(function (a, b) { return b.s - a.s; });
    status.textContent = hits.length ? hits.length + (hits.length === 1 ? ' result' : ' results') + ' for "' + q + '"'
      : 'Nothing found for "' + q + '". Try one word, or a different one.';
    out.innerHTML = hits.map(function (h) {
      var d = h.d, snip = d._summary && words.every(function (w) { return d._summary.indexOf(w) > -1; }) ? '' : snippet(d, words);
      return '<a class="card" href="' + esc(d.url) + '">' +
        '<span class="badge">' + esc(d.kind) + '</span>' +
        '<strong class="card-title">' + esc(d.title) + '</strong>' +
        (d.summary ? '<span class="card-meta">' + esc(d.summary) + '</span>' : '') +
        (snip ? '<span class="card-meta search-snippet">' + snip + '</span>' : '') +
        '</a>';
    }).join('');
  }

  input.value = new URLSearchParams(location.search).get('q') || '';
  input.addEventListener('input', run);
  input.form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
  input.focus();

  fetch((window.__BASE__ || '/') + 'search.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (list) {
      docs = list.filter(Boolean);
      docs.forEach(function (d) { d._title = plain(d.title); d._summary = plain(d.summary); d.text = (d.text || '').normalize('NFC'); d._text = plain(d.text); });
      run();
    })
    .catch(function () { status.textContent = 'Search could not load. Check your connection and reload the page.'; });
})();
