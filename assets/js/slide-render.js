/* ═══════════════════════════════════════════════════════════════════════
   Slide renderer: turns a module's session into live-slide HTML, in the
   browser.
   ───────────────────────────────────────────────────────────────────────
   Used by the module builder's preview (builder-preview.html), so authors
   see the real slide while they type.

   It mirrors _includes/present-slide.html, which builds the same slides on
   the server for /present/<module>/. If you change one, change the other:
   same elements, same class names, in the same order. The styles are shared
   (_includes/present-style.html), so matching markup looks identical.

   Not drawn here yet: the FAIR principles line and the closing slides.
   Drawn here only: the marked space for a picture still to add (image_todo),
   which the published slides leave out.

   API
     FairSlides.render(module)  → { html, count }
       module: { title, slide_title, slide_subtitle, benefit, session: [...] }
       Each slide <section> carries data-step and data-k (both from 0), so the
       caller can jump to the slide someone is editing.
   ═══════════════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  // [text](https://address) in a field becomes a link; the same pattern as
  // _plugins/slide_links.rb and assets/js/decks.js. Keep the three in step.
  var LINK = /\[([^\]\n]+)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)/g;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function text(s) { return esc(s).replace(LINK, '<a href="$2">$1</a>'); }
  function has(list) { return Array.isArray(list) && list.length > 0; }

  function table(t, cls) {
    return '<table class="s-table' + (cls || '') + (t.mono ? ' mono' : '') + '">' +
      '<thead><tr>' + (t.head || []).map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead>' +
      '<tbody>' + (t.rows || []).map(function (row) { return '<tr>' + (row || []).map(function (c) { return '<td>' + text(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }

  // One slide. first: is it the first slide of its step (then it may borrow
  // the step's older points / exercise / image fields, as the server does).
  function slide(sl, step, n, total, k, first, base) {
    sl = sl || {};
    var head = sl.headline || step.title || '';
    var lines = first ? (sl.lines || step.points) : sl.lines;
    var prompt = first ? (sl.prompt || step.exercise) : sl.prompt;
    var img = first ? (sl.image || step.image) : sl.image;
    var o = [];
    o.push('<section data-background-color="#ffffff" data-step="' + (n - 1) + '" data-k="' + k + '">');
    o.push('<div class="dots"></div><div class="s-hud">Step <b>' + n + '/' + total + '</b></div>');
    var todo = !img && !sl.icon && sl.image_todo;   // a picture still to add: a marked space, in the builder only
    o.push('<div class="s-wrap' + (sl.table || sl.cards ? ' has-table' : '') + '"><div class="s-grid' + (img || sl.icon || todo ? ' two' : '') + '"><div>');
    o.push('<h2 class="s-head">' + esc(head) + '</h2>');
    if (sl.intro) o.push('<p class="s-intro">' + text(sl.intro) + '</p>');
    if (sl.table) {
      o.push(table(sl.table));
      if (sl.table.credit) o.push('<p class="poll-foot">' + text(sl.table.credit) + '</p>');
    }
    if (has(sl.cards)) {
      o.push('<div class="s-cards n' + sl.cards.length + (sl.numbered ? ' numbered' : '') + '">' + sl.cards.map(function (c, i) {
        return '<div class="s-card">' +
          (sl.numbered ? '<span class="s-card-num">' + (i + 1) + '</span>' : '') +
          (c.icon ? '<span class="pixel-icon s-card-icon" data-pixel-icon="' + esc(c.icon) + '"></span>' : '') +
          (c.title ? '<p class="s-card-title">' + esc(c.title) + '</p>' : '') +
          (c.text ? '<p class="s-card-text">' + text(c.text) + '</p>' : '') +
          (has(c.items) ? '<ul class="s-card-items">' + c.items.map(function (it) { return '<li>' + text(it) + '</li>'; }).join('') + '</ul>' : '') +
          (c.table ? table(c.table, ' s-card-table') : '') + '</div>';
      }).join('') + '</div>');
    }
    if (has(lines)) o.push('<ul class="s-lines' + (lines.length > 4 ? ' dense' : '') + '">' + lines.map(function (pt) { return '<li>' + text(pt) + '</li>'; }).join('') + '</ul>');
    if (sl.poll) {
      var opts = sl.poll.options || [];
      o.push('<div class="poll"><p class="poll-q">' + esc(sl.poll.question) + '</p><ol class="poll-opts' + (opts.length > 4 ? ' dense' : '') + '">' +
        opts.map(function (opt, i) {
          return '<li><button type="button" class="poll-opt" data-i="' + i + '"><span class="poll-key">' + (i + 1) + '</span><span class="poll-label">' + esc(opt) + '</span><span class="poll-bar"><i></i></span><span class="poll-count">0</span></button></li>';
        }).join('') + '</ol><p class="poll-foot"><span class="poll-total"></span></p></div>');
    } else if (sl.task) {
      var t = sl.task;
      o.push('<div class="task"><div class="task-top"><span class="task-label">Your turn</span>' +
        (t.who ? '<span class="task-who">– ' + esc(t.who) + '</span>' : '') +
        (t.minutes ? '<button type="button" class="timer"><span class="timer-act">&#9654; Start</span> <span class="timer-time">' + esc(t.minutes) + ':00</span></button><span class="timer-hint">or press T</span>' : '') +
        '</div><ol class="task-steps">' + (t.steps || []).map(function (x) { return '<li>' + text(x) + '</li>'; }).join('') + '</ol>' +
        (t.then ? '<p class="task-then"><b>Then</b>' + text(t.then) + '</p>' : '') + '</div>');
    } else if (prompt) {
      o.push('<p class="s-prompt">' + text(prompt) + '</p>');
    }
    o.push('</div>');
    if (sl.icon) o.push('<figure class="s-fig s-fig-icon"><span class="pixel-icon" data-pixel-icon="' + esc(sl.icon) + '"></span></figure>');
    else if (img && img.src) {
      var src = /^https?:/.test(img.src) ? img.src : (base || '/').replace(/\/$/, '') + img.src;
      o.push('<figure class="s-fig"><img src="' + esc(src) + '" alt="' + esc(img.alt) + '" />' + (img.credit ? '<figcaption>' + text(img.credit) + '</figcaption>' : '') + '</figure>');
    }
    else if (todo) o.push('<figure class="s-fig s-fig-todo"><div><b>Picture to add</b><span>' + esc(todo) + '</span></div></figure>');
    o.push('</div></div>');
    var notes = first && (step.script || step.tip) ? esc(step.script) + (step.tip ? '<br><br><b>Tip:</b> ' + esc(step.tip) : '') : (sl.notes ? esc(sl.notes) : '');
    if (notes) o.push('<aside class="notes">' + notes + '</aside>');
    o.push('</section>');
    if (sl.answers) {
      o.push('<section data-background-color="#ffffff"><div class="dots"></div><div class="s-hud">Step <b>' + n + '/' + total + '</b></div><div class="s-wrap">' +
        '<h2 class="s-head">' + esc(sl.answers.headline || 'Answers') + '</h2>' +
        '<ul class="s-lines answers">' + (sl.answers.lines || []).map(function (a) { return '<li>' + text(a) + '</li>'; }).join('') + '</ul>' +
        (sl.answers.prompt ? '<p class="s-prompt">' + text(sl.answers.prompt) + '</p>' : '') + '</div></section>');
    }
    return o.join('');
  }

  function render(mod, base) {
    mod = mod || {};
    var session = mod.session || [], o = [];
    o.push('<section class="title" data-background-color="#023452"><div class="dots"><i class="d1"></i><i class="d2"></i><i class="d3"></i></div><div class="t-wrap">' +
      '<h1 class="t-head">' + esc(mod.slide_title || mod.title || 'Your module') + '</h1>' +
      (mod.slide_subtitle ? '<p class="t-sub">' + esc(mod.slide_subtitle) + '</p>' : '') +
      (mod.benefit ? '<p class="t-benefit"><span>What\'s in it for you</span>' + esc(mod.benefit) + '</p>' : '') +
      '<p class="t-start">Press &rarr; to start</p></div></section>');
    session.forEach(function (step, i) {
      var list = has(step.slides) ? step.slides : [step.slide || {}];
      list.forEach(function (sl, k) { o.push(slide(sl, step, i + 1, session.length, k, k === 0, base)); });
    });
    return { html: o.join('\n'), count: o.length };
  }

  root.FairSlides = { render: render };
})(window);
