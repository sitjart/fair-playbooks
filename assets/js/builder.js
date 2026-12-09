/* ═══════════════════════════════════════════════════════════════════════
   Module builder (/builder/): write a module through a form.
   ───────────────────────────────────────────────────────────────────────
   The author fills in the module, its steps and each step's slides, picking
   a kind for every slide (text, vote, activity, table, cards). The real slide shows
   beside the form as they type. Nothing is sent anywhere: the work is kept
   in this browser, and leaves it only as a file the author downloads.

   HOW IT FITS TOGETHER
   - S.module is the module, in the same shape as a module file's front
     matter (see about/write-a-module.md), plus two things only the builder
     uses: each step's length in minutes (_len) instead of a "10–20" range.
     build() turns it into the real shape.
   - The form is drawn from S.module by draw(). Every field carries
     data-bind="a.path.into.the.module", so typing writes straight into
     S.module without redrawing. Buttons carry data-act and redraw.
   - S.at says which slide is being worked on: { step, slide }, or step -1
     for the title slide. Typing in a slide's fields sets it; so do the
     Previous / Next buttons under the preview, which also scroll the form to
     that slide. The preview and the form always show the same one.
   - After each change, changed() saves to this browser, sends the module to
     the preview frame (builder-preview.html, drawn by slide-render.js) and
     refreshes the "things to check" list.
   - Import reads a module file (assets/js/read-module.js); Export writes one
     (toYaml, below). A module that goes in and out unchanged comes back with
     the same details and page text; only the YAML's layout and comments
     are rewritten.
   - Downloads: the module file is written here (toYaml). PowerPoint and Word
     come from assets/js/decks.js, which reads the #fair-module element this
     script keeps up to date, exactly as it does on a module page.

   First version. Not editable here yet: real images (a slide can take one
   of the playbook's icons, or say which picture it needs), exercises with
   answers, and more than one kind on the same slide. A slide that has them keeps them untouched. A slide without a
   picture can say which one it needs (image_todo): that leaves a marked space
   in the preview and the PowerPoint.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var KEY = 'fair:builder';
  var form = document.getElementById('builder-form');
  if (!form) return;
  var frame = document.getElementById('builder-frame');
  var notes = document.getElementById('builder-notes');
  var deckData = document.getElementById('fair-module');
  var CHOICES = JSON.parse(document.getElementById('builder-choices').textContent);
  var PRINCIPLES = JSON.parse(document.getElementById('builder-principles').textContent);
  var BASE = window.__BASE__ || '/';

  var KINDS = [
    { id: 'text', label: 'Text', hint: 'A headline, up to four short lines and a prompt for the room.' },
    { id: 'vote', label: 'Vote', hint: 'A hands-up poll: you count hands by clicking each option.' },
    { id: 'activity', label: 'Activity', hint: 'What people do, with whom and for how long, with a timer.' },
    { id: 'table', label: 'Table', hint: 'A small table of data or of points to compare.' },
    { id: 'cards', label: 'Cards', hint: 'Two to four boxes side by side: options to compare, do and don\'t, a few rules.' }
  ];
  // The parts of a slide each kind edits. Anything else on a slide is kept as it is.
  var EDITED = ['lines', 'prompt', 'poll', 'task', 'table', 'cards', 'numbered'];
  var EXTRA_NAMES = { lines: 'lines of text', image: 'an image', answers: 'an answers slide', task: 'an activity', poll: 'a vote' };
  // The playbook's own pixel icons (assets/js/pixel-icons.js), with a plain name for each
  var ICON_NAMES = { find: 'Findable', key: 'Accessible', puzzle: 'Interoperable', reuse: 'Reusable', slides: 'Slides', dice: 'Game', speech: 'Talking', journey: 'Journey', flag: 'Goal', star: 'Star', floppy: 'Saved data', chest: 'Materials', printer: 'Print', chef: 'Recipe', sideroom: 'Side room', runner: 'Person', ghost: 'Missing', code: 'Code', branch: 'Branch', release: 'Release', licence: 'Licence', readme: 'README', archive: 'Archive', citation: 'Citation', terminal: 'Terminal', container: 'Container', test: 'Test', play: 'Present', poster: 'Poster' };
  var AXES = [['audience', 'Who it is for'], ['scenario', 'When to use it'], ['dataType', 'Kind of data'], ['intent', 'What the session does']];

  // ─── The module ────────────────────────────────────────────────────────
  function newSlide(kind) {
    if (kind === 'vote') return { headline: '', poll: { question: '', options: ['', ''] } };
    if (kind === 'activity') return { headline: '', task: { who: 'In pairs', minutes: 5, steps: [''], then: '' } };
    if (kind === 'table') return { headline: '', table: { head: ['', ''], rows: [['', ''], ['', '']] } };
    if (kind === 'cards') return { headline: '', cards: [{ title: '', text: '' }, { title: '', text: '' }] };
    return { headline: '', lines: [], prompt: '' };
  }
  function newStep() { return { title: '', _len: 10, script: '', tip: '', slides: [newSlide('text')] }; }
  function blank() { return { title: '', number: 9, summary: '', duration: 60, audience: [], scenario: [], dataType: [], intent: [], sources: [], session: [newStep()] }; }
  function kindOf(sl) { return sl.table ? 'table' : Array.isArray(sl.cards) && sl.cards.length ? 'cards' : sl.poll ? 'vote' : sl.task ? 'activity' : 'text'; }
  function extras(sl) {
    var mine = { text: ['lines', 'prompt'], vote: ['poll'], activity: ['task'], table: ['table', 'prompt'], cards: ['cards', 'prompt'] }[kindOf(sl)];
    return Object.keys(EXTRA_NAMES).filter(function (k) { return sl[k] && mine.indexOf(k) < 0 && !(Array.isArray(sl[k]) && !sl[k].length); });
  }
  // A module from the playbook, made ready to edit: every step gets a list of
  // slides and a length in minutes.
  function adopt(m) {
    m = JSON.parse(JSON.stringify(m));
    (m.session || []).forEach(function (st) {
      var p = String(st.minutes || '').split('–');
      st._len = p.length === 2 ? Number(p[1]) - Number(p[0]) : 10;
      delete st.minutes;
      if (!Array.isArray(st.slides)) {
        var one = st.slide || {};
        if (!st.slide) { one.headline = st.title; if (st.points) one.lines = st.points; if (st.exercise) one.prompt = st.exercise; }
        st._single = !!st.slide;   // written `slide:`, not `slides:`; export puts it back that way while it still has one
        st.slides = [one]; delete st.slide; delete st.points; delete st.exercise;
      }
    });
    ['audience', 'scenario', 'dataType', 'intent', 'sources', 'session'].forEach(function (k) { if (!Array.isArray(m[k])) m[k] = []; });
    return m;
  }

  // The module as a module file wants it: time ranges worked out, the
  // builder's own fields dropped, empty fields left out.
  function tidy(v, keep) {
    if (Array.isArray(v)) {
      var a = v.map(function (x) { return tidy(x, keep); });
      if (!keep) a = a.filter(function (x) { return x !== undefined; });
      return a.length ? a : undefined;
    }
    if (v && typeof v === 'object') {
      var o = {};
      Object.keys(v).forEach(function (k) {
        if (k.charAt(0) === '_') return;
        var c = tidy(v[k], keep || k === 'head' || k === 'rows');   // a table keeps its empty cells
        if (c !== undefined) o[k] = c;
      });
      return Object.keys(o).length ? o : undefined;
    }
    if (typeof v === 'string') return keep ? v : (v.trim() === '' ? undefined : v);
    return v == null || v === false ? undefined : v;
  }
  function build() {
    var m = JSON.parse(JSON.stringify(S.module)), at = 0;
    m.session.forEach(function (st) {
      var len = Math.max(0, Number(st._len) || 0);
      st.minutes = at + '–' + (at + len); at += len;
      if (st._single && st.slides.length === 1) { st.slide = st.slides[0]; delete st.slides; }
    });
    m = tidy(m) || {};
    // put each step's time straight after its title, as modules are written
    (m.session || []).forEach(function (st, i) {
      var o = {}; if (st.title) o.title = st.title; o.minutes = st.minutes;
      Object.keys(st).forEach(function (k) { if (!(k in o)) o[k] = st[k]; });
      m.session[i] = o;
    });
    return m;
  }

  // ─── Keeping the work in this browser ──────────────────────────────────
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); return s && s.module && Array.isArray(s.module.session) ? s : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ module: build(), draft: S.module, body: S.body, name: S.name, original: S.original, at: S.at })); } catch (e) { /* private window or full: the form still works */ } }
  var kept = load();
  // S.body is the page text of an imported module file (null for a new module, which gets the headings to fill in);
  // S.name is that file's name, kept on export so the changed file replaces the original and its address stays the same
  var S = kept ? { module: kept.draft || adopt(kept.module), body: kept.body == null ? null : kept.body, name: kept.name || null, original: kept.original || null, at: kept.at || { step: 0, slide: 0 } } : { module: blank(), body: null, name: null, original: null, at: { step: 0, slide: 0 } };

  // ─── Reading and writing a field by its path ───────────────────────────
  function walk(path) { var keys = path.split('.'), o = S.module; for (var i = 0; i < keys.length - 1; i++) o = o[keys[i]]; return [o, keys[keys.length - 1]]; }
  function get(path) { var w = walk(path); return w[0][w[1]]; }
  function set(path, v) { var w = walk(path); w[0][w[1]] = v; }

  // ─── Drawing the form ──────────────────────────────────────────────────
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hint(t) { return t ? ' <span class="brand-hint">' + t + '</span>' : ''; }
  function field(label, path, o) {
    o = o || {};
    var v = get(path), attrs = ' data-bind="' + path + '"' + (o.as ? ' data-as="' + o.as + '"' : '') + (o.placeholder ? ' placeholder="' + esc(o.placeholder) + '"' : '');
    if (o.as === 'lines') v = (v || []).join('\n');
    if (o.as === 'names') v = (v || []).join(', ');   // a list typed on one line, separated by commas
    var input = o.area || o.as === 'lines'
      ? '<textarea rows="' + (o.rows || 3) + '"' + attrs + '>' + esc(v) + '</textarea>'
      : '<input type="' + (o.as === 'number' ? 'number' : 'text') + '"' + (o.as === 'number' ? ' min="0" step="' + (o.step || 1) + '"' : '') + attrs + ' value="' + esc(v) + '" />';
    return '<label>' + label + hint(o.hint) + input + '</label>';
  }
  // A row of the playbook's icons to choose from; `path` is where the choice is kept
  function iconPicker(label, path, current, note) {
    var have = (window.PixelIcons && window.PixelIcons.names) || [];
    var names = Object.keys(ICON_NAMES).filter(function (n) { return have.indexOf(n) > -1; }).concat(have.filter(function (n) { return !ICON_NAMES[n]; }));
    return '<div class="builder-icons" role="group" aria-label="' + esc(label) + '"><span class="builder-ticks-name">' + label + hint(note) + '</span>' +
      '<button type="button" class="btn btn-small" data-act="icon" data-path="' + path + '" data-icon="" aria-pressed="' + !current + '">None</button>' +
      names.map(function (n) {
        return '<button type="button" class="btn btn-small" data-act="icon" data-path="' + path + '" data-icon="' + n + '" aria-pressed="' + (current === n) + '" title="' + esc(ICON_NAMES[n] || n) + '" aria-label="' + esc(ICON_NAMES[n] || n) + '"><span class="pixel-icon" data-pixel-icon="' + n + '"></span></button>';
      }).join('') + '</div>';
  }
  function ticks(axis, legend) {
    return '<div class="builder-ticks"><span class="builder-ticks-name">' + legend + '</span>' + (CHOICES[axis] || []).map(function (c) {
      return '<label><input type="checkbox" data-list="' + axis + '" value="' + esc(c.value) + '"' + (S.module[axis].indexOf(c.value) > -1 ? ' checked' : '') + ' /> ' + esc(c.short || c.label) + '</label>';
    }).join('') + '</div>';
  }
  function tableEditor(base, t) {
    var cols = t.head.length;
    var head = t.head.map(function (h, c) { return '<th><input type="text" data-bind="' + base + '.head.' + c + '" value="' + esc(h) + '" aria-label="Heading of column ' + (c + 1) + '" placeholder="Heading" /></th>'; }).join('');
    var rows = t.rows.map(function (row, r) {
      var cells = ''; for (var c = 0; c < cols; c++) cells += '<td><input type="text" data-bind="' + base + '.rows.' + r + '.' + c + '" value="' + esc(row[c]) + '" aria-label="Row ' + (r + 1) + ', column ' + (c + 1) + '" /></td>';
      return '<tr>' + cells + '<td class="builder-table-x"><button type="button" class="btn btn-small" data-act="del-row" data-row="' + r + '" aria-label="Remove row ' + (r + 1) + '">&times;</button></td></tr>';
    }).join('');
    return '<div class="builder-table"><table><thead><tr>' + head + '<th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="brand-hint">Paste from Excel or Sheets into any cell to fill the table from there. Keep to about six rows.</p>' +
      '<div class="builder-row"><button type="button" class="btn btn-small" data-act="add-row">Add a row</button><button type="button" class="btn btn-small" data-act="add-col">Add a column</button>' +
      (cols > 1 ? '<button type="button" class="btn btn-small" data-act="del-col">Remove the last column</button>' : '') + '</div>' +
      '<label class="builder-check"><input type="checkbox" data-bind="' + base + '.mono" data-as="flag"' + (t.mono ? ' checked' : '') + ' /> Show as raw data (typewriter font)</label>' +
      field('Source of the table', base + '.credit', { hint: 'Optional.' });
  }
  // Cards: a title and a text each. One paragraph in the box is the card's
  // text; several lines become a list. Anything else a card carries (an icon,
  // FAIR principles, a small table) is kept as it is.
  function cardsEditor(base, sl) {
    return sl.cards.map(function (c, n) {
      var more = ['principles', 'table'].filter(function (x) { return c[x]; });
      return '<div class="builder-card"><div class="builder-bar"><span class="builder-ticks-name">Card ' + (n + 1) + '</span>' +
        (sl.cards.length > 1 ? '<button type="button" class="btn btn-small" data-act="del-card" data-card="' + n + '" aria-label="Remove card ' + (n + 1) + '">&times;</button>' : '') + '</div>' +
        field('Title', base + '.' + n + '.title') +
        '<label>Text' + hint('One short paragraph, or one point per line for a list.') + '<textarea rows="3" data-bind="' + base + '.' + n + '" data-as="card">' + esc(Array.isArray(c.items) ? c.items.join('\n') : c.text) + '</textarea></label>' +
        iconPicker('Icon on this card', base + '.' + n + '.icon', c.icon, 'Optional.') +
        (more.length ? '<p class="brand-hint">This card also has ' + more.join(', ') + ', kept as it is.</p>' : '') + '</div>';
    }).join('') +
      '<div class="builder-row">' + (sl.cards.length < 6 ? '<button type="button" class="btn btn-small" data-act="add-card">Add a card</button>' : '') + '</div>' +
      '<label class="builder-check"><input type="checkbox" data-bind="' + base.replace(/\.cards$/, '.numbered') + '" data-as="flag"' + (sl.numbered ? ' checked' : '') + ' /> Number the cards</label>';
  }
  function slideForm(i, k, sl) {
    var p = 'session.' + i + '.slides.' + k, kind = kindOf(sl), body = '';
    if (kind === 'text') body = field('Lines', p + '.lines', { as: 'lines', rows: 4, hint: 'One per line. Four or fewer, and short.' }) + field('Prompt', p + '.prompt', { hint: 'A question or instruction for the room. Optional.' });
    if (kind === 'vote') body = field('Question', p + '.poll.question') + field('Options', p + '.poll.options', { as: 'lines', rows: 4, hint: 'One per line, up to nine.' });
    if (kind === 'activity') body = '<div class="cert-row">' + field('With whom', p + '.task.who', { placeholder: 'In pairs' }) + field('Minutes', p + '.task.minutes', { as: 'number', hint: 'Adds the timer.' }) + '</div>' +
      field('What to do', p + '.task.steps', { as: 'lines', rows: 3, hint: 'One step per line.' }) + field('Then', p + '.task.then', { hint: 'What happens when time is up. Optional.' });
    if (kind === 'table') body = tableEditor(p + '.table', sl.table) + field('Prompt', p + '.prompt', { hint: 'Optional.' });
    if (kind === 'cards') body = cardsEditor(p + '.cards', sl) + field('Prompt', p + '.prompt', { hint: 'Optional.' });
    var also = extras(sl);
    return '<div class="builder-slide" data-step="' + i + '" data-slide="' + k + '">' +
      '<div class="builder-bar"><span class="eyebrow">Slide ' + (k + 1) + '</span><span class="builder-row">' +
      KINDS.map(function (K) { return '<button type="button" class="btn btn-small" data-act="kind" data-kind="' + K.id + '" aria-pressed="' + (K.id === kind) + '" title="' + esc(K.hint) + '">' + K.label + '</button>'; }).join('') +
      '<button type="button" class="btn btn-small" data-act="del-slide" aria-label="Remove slide ' + (k + 1) + ' of step ' + (i + 1) + '">Remove</button></span></div>' +
      field('Headline', p + '.headline', { hint: 'The slide\'s title.' }) +
      field('Text under the headline', p + '.intro', { hint: 'One short line that sets up the slide. Optional.' }) + body +
      (k > 0 || sl.notes ? field('Notes for this slide', p + '.notes', { area: true, rows: 2, hint: 'What to say on this slide. The first slide of a step uses "Say" above. Optional.' }) : '') +
      (sl.image ? '' : iconPicker('Icon beside the text', p + '.icon', sl.icon, 'One of the playbook\'s icons, large, where a picture would go. Optional.')) +
      (sl.image || sl.icon ? '' : field('Picture to add', p + '.image_todo', { hint: 'Describe the picture this slide needs. It leaves a marked space on the slide and in the PowerPoint, for you or someone else to fill. Optional.' })) +
      (also.length ? '<p class="brand-hint">This slide also has ' + also.map(function (x) { return EXTRA_NAMES[x]; }).join(', ') + ', kept as it is. Edit that part in the module file for now.</p>' : '') +
      '</div>';
  }
  function stepForm(i, st) {
    var p = 'session.' + i, n = S.module.session.length;
    return '<fieldset data-step="' + i + '"><legend>Step ' + (i + 1) + '</legend>' +
      '<div class="builder-bar"><span></span><span class="builder-row">' +
      (i > 0 ? '<button type="button" class="btn btn-small" data-act="up-step">Move up</button>' : '') +
      (i < n - 1 ? '<button type="button" class="btn btn-small" data-act="down-step">Move down</button>' : '') +
      (n > 1 ? '<button type="button" class="btn btn-small" data-act="del-step" aria-label="Remove step ' + (i + 1) + '">Remove</button>' : '') + '</span></div>' +
      '<div class="cert-row">' + field('Step title', p + '.title') + field('Minutes', p + '._len', { as: 'number', step: 5, hint: 'In fives.' }) + '</div>' +
      field('Say', p + '.script', { area: true, rows: 4, hint: 'What you say. Goes into the speaker notes and the facilitator guide, never on the slide.' }) +
      field('Tip', p + '.tip', { area: true, rows: 2, hint: 'Advice for whoever runs it. Optional.' }) +
      field('FAIR principles', p + '.principles', { as: 'names', hint: 'Codes such as F1, R1.1, separated by commas. For the facilitator. Optional.' }) +
      st.slides.map(function (sl, k) { return slideForm(i, k, sl); }).join('') +
      '<div class="builder-row"><button type="button" class="btn btn-small" data-act="add-slide">Add a slide to this step</button></div></fieldset>';
  }
  function draw() {
    var m = S.module;
    setTimeout(function () { if (window.PixelIcons) window.PixelIcons.hydrate(form); }, 0);   // draw the icons in the pickers once the form is in place
    form.innerHTML =
      '<fieldset data-step="-1"><legend>The module</legend>' +
      field('Title', 'title') +
      field('Summary', 'summary', { area: true, rows: 3, hint: 'Two or three sentences: who it is for and what they leave with.' }) +
      '<div class="cert-row">' + field('Length in minutes', 'duration', { as: 'number', step: 5 }) + field('Module number', 'number', { as: 'number', step: 0.1, hint: 'Shown on its card and page; sets the order. A second version of a module: add .1 (0.1 shows as 0B).' }) + '</div>' +
      field('Title on the first slide', 'slide_title', { hint: 'Optional. Leave empty to use the title.' }) +
      field('Subtitle on the first slide', 'slide_subtitle', { hint: 'Optional.' }) +
      field('What\'s in it for participants', 'benefit', { hint: 'One sentence, shown on the first slide. Optional.' }) +
      field('On the certificate', 'certificate', { hint: 'What the certificate of attendance says people took part in. Optional: the title is used otherwise.' }) +
      field('Lead contributors', 'leadContributors', { as: 'names', hint: 'Names, separated by commas. Optional.' }) +
      AXES.map(function (a) { return ticks(a[0], a[1]); }).join('') +
      '</fieldset>' +
      '<fieldset data-step="-1"><legend>Built from</legend><p class="brand-hint">The resources this module draws on. They are listed on the module page and credited on the last slide.</p>' +
      m.sources.map(function (src, n) {
        return '<div class="builder-card"><div class="builder-bar"><span class="builder-ticks-name">Source ' + (n + 1) + '</span><button type="button" class="btn btn-small" data-act="del-source" data-source="' + n + '" aria-label="Remove source ' + (n + 1) + '">&times;</button></div>' +
          field('Name', 'sources.' + n + '.name') + field('Web address', 'sources.' + n + '.url', { placeholder: 'https://' }) + field('What you used it for', 'sources.' + n + '.note', { hint: 'Optional.' }) + '</div>';
      }).join('') +
      '<div class="builder-row"><button type="button" class="btn btn-small" data-act="add-source">Add a source</button></div></fieldset>' +
      m.session.map(function (st, i) { return stepForm(i, st); }).join('') +
      '<div class="builder-row"><button type="button" class="btn" data-act="add-step">Add a step</button></div>';
  }

  // ─── Things to check: the same rules as scripts/check-content.rb ───────
  function check(m) {
    var out = [], total = 0;
    if (!m.title) out.push('Give the module a title.');
    if (!m.summary) out.push('Add a summary.');
    S.module.session.forEach(function (st, i) {
      var n = i + 1, len = Number(st._len) || 0; total += len;
      if (!st.title) out.push('Step ' + n + ' has no title.');
      if (len % 5) out.push('Step ' + n + ' is ' + len + ' minutes: round it to a multiple of 5.');
      if (!st.script) out.push('Step ' + n + ' has nothing under "Say".');
      (st.principles || []).forEach(function (code) { if (!PRINCIPLES[code]) out.push('Step ' + n + ': "' + code + '" is not a FAIR principle code.'); });
      st.slides.forEach(function (sl, k) {
        var where = 'Step ' + n + ', slide ' + (k + 1), kind = kindOf(sl);
        var lines = (sl.lines || []).filter(String);
        if (lines.length > 4) out.push(where + ' has ' + lines.length + ' lines: keep to four.');
        if (kind === 'vote') { var opts = (sl.poll.options || []).filter(String); if (!sl.poll.question) out.push(where + ': the vote needs a question.'); if (opts.length < 2) out.push(where + ': the vote needs at least two options.'); if (opts.length > 9) out.push(where + ': a vote takes nine options at most.'); }
        if (kind === 'activity' && !(sl.task.steps || []).filter(String).length) out.push(where + ': say what people should do.');
        if (kind === 'table' && sl.table.rows.length > 6) out.push(where + ': ' + sl.table.rows.length + ' rows may not fit; six is safe.');
        if (kind === 'cards' && sl.cards.some(function (c) { return !c.title && !c.text && !(c.items || []).length && !c.table && !c.principles; })) out.push(where + ' has an empty card.');
        if (sl.image_todo && !sl.image) out.push(where + ' still needs its picture.');
      });
    });
    (S.module.sources || []).forEach(function (src, n) { if (src.name && !/^https?:\/\//.test(src.url || '')) out.push('Source ' + (n + 1) + ' needs a web address starting with https://'); });
    var d = Number(m.duration) || 0;
    if (d && total !== d) out.push('The steps add up to ' + total + ' minutes; the module says ' + d + '.');
    return out;
  }

  // ─── After every change ────────────────────────────────────────────────
  function slug(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'new-module'; }
  function send() {
    var m = build();
    deckData.textContent = JSON.stringify({ id: slug(m.title), number: m.number || 0, title: m.title || 'New module', summary: m.summary || '', slideTitle: m.slide_title || m.title || 'New module', slideSubtitle: m.slide_subtitle || null, benefit: m.benefit || null, hook: null, url: '', session: m.session || [], sources: m.sources || [], principles: PRINCIPLES, html: '' });
    if (frame && frame.contentWindow) frame.contentWindow.postMessage({ type: 'fair-builder', module: m, at: S.at }, location.origin);
    mark();
    var list = check(m);
    notes.innerHTML = list.length
      ? '<p class="eyebrow">' + list.length + (list.length === 1 ? ' thing' : ' things') + ' to check</p><ul>' + list.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'
      : '<p class="eyebrow">Nothing to check</p><p class="muted">Times add up and every slide has what it needs.</p>';
  }
  var timer = null;
  function changed(now) { clearTimeout(timer); timer = setTimeout(function () { save(); send(); }, now ? 0 : 180); }
  function redraw() { draw(); changed(true); }

  // ─── Typing ────────────────────────────────────────────────────────────
  form.addEventListener('input', function (e) {
    var el = e.target;
    if (el.dataset.list) {
      var list = S.module[el.dataset.list], at = list.indexOf(el.value);
      if (el.checked && at < 0) list.push(el.value); if (!el.checked && at > -1) list.splice(at, 1);
    } else if (el.dataset.bind) {
      var as = el.dataset.as;
      if (as === 'card') {   // one paragraph is the card's text; several lines are its list
        var card = get(el.dataset.bind), rows = el.value.split('\n').filter(function (x) { return x.trim() !== ''; });
        if (rows.length > 1) { card.items = rows; delete card.text; } else { card.text = el.value.trim(); delete card.items; }
        changed(); return;
      }
      set(el.dataset.bind, as === 'names' ? el.value.split(',').map(function (x) { return x.trim(); }).filter(String) : as === 'lines' ? el.value.split('\n') : as === 'number' ? (el.value === '' ? '' : Number(el.value)) : as === 'flag' ? el.checked : el.value);
    } else return;
    changed();
  });
  // ─── Moving from slide to slide ────────────────────────────────────────
  // Every slide in order: the title slide, then each step's slides
  function places() {
    var list = [{ step: -1, slide: 0 }];
    S.module.session.forEach(function (st, i) { st.slides.forEach(function (sl, k) { list.push({ step: i, slide: k }); }); });
    return list;
  }
  function placeOf(list) { for (var n = 0; n < list.length; n++) if (list[n].step === S.at.step && list[n].slide === S.at.slide) return n; return 0; }
  function panel() { return S.at.step < 0 ? form.querySelector('fieldset[data-step="-1"]') : form.querySelector('.builder-slide[data-step="' + S.at.step + '"][data-slide="' + S.at.slide + '"]'); }
  // Show in the form, and under the preview, which slide is the current one
  var where = document.getElementById('builder-where'), prev = document.getElementById('builder-prev'), next = document.getElementById('builder-next');
  function mark() {
    var list = places(), n = placeOf(list), el = panel();
    form.querySelectorAll('.is-current').forEach(function (x) { x.classList.remove('is-current'); });
    if (el) el.classList.add('is-current');
    where.textContent = (S.at.step < 0 ? 'Title slide' : 'Step ' + (S.at.step + 1) + ', slide ' + (S.at.slide + 1)) + ' – ' + (n + 1) + ' of ' + list.length;
    prev.disabled = n === 0; next.disabled = n === list.length - 1;
  }
  function go(by) {
    var list = places(), n = Math.max(0, Math.min(list.length - 1, placeOf(list) + by));
    S.at = list[n]; changed(true);
    var el = panel(); if (!el) return;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 24, behavior: calm ? 'auto' : 'smooth' });
  }
  prev.addEventListener('click', function () { go(-1); });
  next.addEventListener('click', function () { go(1); });

  // The preview follows whichever slide you are working on
  form.addEventListener('focusin', function (e) {
    var sl = e.target.closest('[data-slide]'), st = e.target.closest('[data-step]');
    if (!st) return;
    var at = { step: Number(st.dataset.step), slide: sl ? Number(sl.dataset.slide) : (Number(st.dataset.step) < 0 ? 0 : S.at.step === Number(st.dataset.step) ? S.at.slide : 0) };
    if (at.step !== S.at.step || at.slide !== S.at.slide) { S.at = at; changed(); }
  });
  // Pasting a block of cells from a spreadsheet fills the table from that cell
  form.addEventListener('paste', function (e) {
    var el = e.target, m = el.dataset && el.dataset.bind && el.dataset.bind.match(/^(.*\.table)\.(head\.(\d+)|rows\.(\d+)\.(\d+))$/);
    var text = (e.clipboardData || window.clipboardData).getData('text');
    if (!m || !/[\t\n]/.test(text.trim())) return;
    e.preventDefault();
    var t = get(m[1]), grid = [t.head].concat(t.rows), r0 = m[3] !== undefined ? 0 : Number(m[4]) + 1, c0 = Number(m[3] !== undefined ? m[3] : m[5]);
    text.replace(/\r/g, '').replace(/\n$/, '').split('\n').forEach(function (line, r) {
      line.split('\t').forEach(function (cell, c) {
        while (grid.length <= r0 + r) grid.push([]);
        grid[r0 + r][c0 + c] = cell.trim();
      });
    });
    var cols = Math.max.apply(null, grid.map(function (g) { return g.length; }));
    grid.forEach(function (g) { for (var c = 0; c < cols; c++) if (g[c] === undefined) g[c] = ''; });
    t.head = grid[0]; t.rows = grid.slice(1);
    redraw();
  });

  // ─── Buttons ───────────────────────────────────────────────────────────
  form.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var stEl = b.closest('[data-step]'), slEl = b.closest('[data-slide]');
    var i = stEl ? Number(stEl.dataset.step) : -1, k = slEl ? Number(slEl.dataset.slide) : -1;
    var steps = S.module.session, st = steps[i], sl = st && st.slides[k], act = b.dataset.act;
    if (act === 'add-step') { steps.push(newStep()); S.at = { step: steps.length - 1, slide: 0 }; }
    if (act === 'del-step') { steps.splice(i, 1); S.at = { step: Math.max(0, i - 1), slide: 0 }; }
    if (act === 'up-step') { steps.splice(i - 1, 0, steps.splice(i, 1)[0]); S.at = { step: i - 1, slide: 0 }; }
    if (act === 'down-step') { steps.splice(i + 1, 0, steps.splice(i, 1)[0]); S.at = { step: i + 1, slide: 0 }; }
    if (act === 'add-slide') { st.slides.push(newSlide('text')); S.at = { step: i, slide: st.slides.length - 1 }; }
    if (act === 'del-slide') { st.slides.splice(k, 1); if (!st.slides.length) st.slides.push(newSlide('text')); S.at = { step: i, slide: Math.max(0, k - 1) }; }
    if (act === 'kind' && b.dataset.kind !== kindOf(sl)) {
      var next = newSlide(b.dataset.kind);
      Object.keys(sl).forEach(function (key) { if (EDITED.indexOf(key) < 0) next[key] = sl[key]; });   // keep the headline and anything this form doesn't edit
      st.slides[k] = next; S.at = { step: i, slide: k };
    }
    if (act === 'icon') { var w = walk(b.dataset.path); if (b.dataset.icon) w[0][w[1]] = b.dataset.icon; else delete w[0][w[1]]; }
    if (act === 'add-source') S.module.sources.push({ name: '', url: '', note: '' });
    if (act === 'del-source') S.module.sources.splice(Number(b.dataset.source), 1);
    if (act === 'add-card') sl.cards.push({ title: '', text: '' });
    if (act === 'del-card') sl.cards.splice(Number(b.dataset.card), 1);
    if (act === 'add-row') sl.table.rows.push(sl.table.head.map(function () { return ''; }));
    if (act === 'del-row') sl.table.rows.splice(Number(b.dataset.row), 1);
    if (act === 'add-col') { sl.table.head.push(''); sl.table.rows.forEach(function (r) { r.push(''); }); }
    if (act === 'del-col') { sl.table.head.pop(); sl.table.rows.forEach(function (r) { r.length = sl.table.head.length; }); }
    redraw();
    // put the cursor back where the work is
    var sel = act === 'add-step' ? 'fieldset[data-step="' + S.at.step + '"] input' : '.builder-slide[data-step="' + S.at.step + '"][data-slide="' + S.at.slide + '"] input[type="text"]';
    var f = form.querySelector(sel); if (f && /^(add-|kind)/.test(act)) f.focus();
  });

  // ─── The module file ───────────────────────────────────────────────────
  var toYaml = window.FairModuleFile.toYaml;   // YAML the way the playbook's modules are written (assets/js/read-module.js)
  function moduleFile() {
    var m = build(), front = {};
    ['title', 'number', 'summary', 'duration'].forEach(function (k) { if (m[k] !== undefined) front[k] = m[k]; });
    front.playbook = m.playbook || ['fairification'];
    Object.keys(m).forEach(function (k) { if (!(k in front) && k !== 'session' && k !== 'id') front[k] = m[k]; });
    if (m.session) front.session = m.session;
    // An imported module: change the original file as little as possible (its
    // untouched lines, comments and page text come back exactly as they were)
    if (S.original) { try { return window.FairModuleFile.update(S.original, m); } catch (e) { /* fall through and write it afresh */ } }
    if (S.body != null) return '---\n' + toYaml(front, 0).join('\n') + '\n---\n\n' + S.body;
    return '---\n' + toYaml(front, 0).join('\n') + '\n---\n\n' +
      '## The situation\n\nWho is in the room, and what brings them here.\n\n' +
      '## The decision\n\nWhat participants leave having decided or done.\n\n' +
      '## The session plan\n\n<div class="session-slot"></div>\n\n' +
      '## What to adapt locally\n\nWhat a facilitator should swap for their own institution or discipline.\n\n' +
      '## What goes wrong\n\nWhat tends to trip the session up, and what to do about it.\n';
  }
  function fileName() { if (S.name) return S.name; var m = S.module, n = ('0' + (Number(m.number) || 0)).slice(-2); return n + '-' + slug(m.title) + '.md'; }

  document.getElementById('builder-download').addEventListener('click', function () {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([moduleFile()], { type: 'text/markdown' }));
    a.download = fileName(); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  // ─── Starting points ───────────────────────────────────────────────────
  var from = document.getElementById('builder-from'), library = [];
  fetch(BASE + 'builder/modules.json').then(function (r) { return r.json(); }).then(function (list) {
    library = list.filter(Boolean);
    from.insertAdjacentHTML('beforeend', library.map(function (m, i) { return '<option value="' + i + '">A copy of: ' + esc(m.title) + '</option>'; }).join(''));
  }).catch(function () { /* the builder works without the library */ });
  document.getElementById('builder-start').addEventListener('click', function () {
    var hasWork = S.module.title || S.module.session.some(function (st) { return st.title || st.script; });
    if (hasWork && !window.confirm('This replaces what is in the builder now. Carry on?')) return;
    S.module = from.value === '' ? blank() : adopt(library[Number(from.value)]);
    S.body = null; S.name = null; S.original = null; S.at = { step: 0, slide: 0 };
    redraw(); window.scrollTo(0, form.getBoundingClientRect().top + window.scrollY - 20);
  });

  // Import: open a module file from this computer (one the builder exported,
  // or any module of the playbook) and carry on editing it. Its page text and
  // any details the form has no field for are kept and written back on export.
  var importer = document.getElementById('builder-import'), importNote = document.getElementById('builder-import-status');
  function say(text) { importNote.textContent = text; importNote.hidden = !text; }
  importer.addEventListener('change', function () {
    var file = importer.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      importer.value = '';
      var read;
      try { read = window.FairModuleFile.read(reader.result); } catch (e) { say('Could not import ' + file.name + '. ' + e.message); return; }
      var hasWork = S.module.title || S.module.session.some(function (st) { return st.title || st.script; });
      if (hasWork && !window.confirm('This replaces what is in the builder now. Carry on?')) return;
      S.module = adopt(read.front); S.body = read.body; S.original = String(reader.result); S.name = /\.(md|markdown)$/i.test(file.name) ? file.name : null; S.at = { step: -1, slide: 0 };
      redraw();
      say('Imported ' + file.name + ': ' + S.module.session.length + (S.module.session.length === 1 ? ' step' : ' steps') + '. Export it when you are done to get the changed file.');
    };
    reader.onerror = function () { say('Could not read ' + file.name + '.'); };
    reader.readAsText(file);
  });

  // The frame says when it is ready for the first module
  window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.type === 'fair-builder-ready') send(); });

  // For the page checks and for anyone curious in the console
  window.FairBuilder = { module: build, file: moduleFile, fileName: fileName };

  draw(); changed(true);
})();
