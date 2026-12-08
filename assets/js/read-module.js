/* ═══════════════════════════════════════════════════════════════════════
   Reading and writing a module file in the browser (the module builder's
   Import and Export).
   ───────────────────────────────────────────────────────────────────────
   A module file is some details between two --- lines (the front matter,
   written in YAML) and then the page text.

   READING. It is NOT a full YAML reader. It reads the YAML the playbook's
   modules are written in, and nothing more:
     - keys with a value on the same line, or with a list or more keys below;
     - lists with "- " items, including lists of keys and lists of lists;
     - "text in double quotes", 'single quotes', or a plain word or number;
     - lists on one line: [a, "b", 3] and tables' rows: - ["a", "b"];
     - true / false / null, and # comments.
   Anything else ({ } on one line, text over several lines with > or |,
   anchors) makes it stop with a message saying which line, so the builder
   can tell the author instead of loading half a module.

   WRITING. update() changes an existing file as little as possible. While
   reading, it notes which lines each detail came from. To export, it walks
   the original and the edited details together: whatever is unchanged is
   copied line for line, comments and spacing included; only a detail that
   was edited, added or removed is written afresh. An untouched module comes
   back identical, and a one-word edit is a one-line change.

   scripts and tests can use it in Node: require('./read-module.js')

   API
     FairModuleFile.read(text)          → { front: {…}, body: 'the page text' }
     FairModuleFile.toYaml(value, n)    → lines of YAML, indented n spaces
     FairModuleFile.update(text, front) → the file's text, with its details
                                          brought in line with `front`
     read and update throw an Error with a plain-language message if they can't
   ═══════════════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  function fail(line, why) { throw new Error('Line ' + line.n + ' of the module details: ' + why + ' ("' + line.text.slice(0, 60) + '")'); }

  // One value written on a single line: "text", 'text', [a list], a number, a word
  function value(str, line) {
    var s = str.trim(), end, i;
    if (s === '') return null;
    if (s.charAt(0) === '"') {
      for (i = 1; i < s.length; i++) { if (s.charAt(i) === '\\') i++; else if (s.charAt(i) === '"') break; }
      if (i >= s.length) fail(line, 'a double quote is not closed');
      rest(s.slice(i + 1), line);
      try { return JSON.parse(s.slice(0, i + 1)); } catch (e) { fail(line, 'text in double quotes that can\'t be read'); }
    }
    if (s.charAt(0) === "'") {
      end = s.indexOf("'", 1);
      while (end > -1 && s.charAt(end + 1) === "'") end = s.indexOf("'", end + 2);   // '' is a quote inside the text
      if (end < 0) fail(line, 'a single quote is not closed');
      rest(s.slice(end + 1), line);
      return s.slice(1, end).replace(/''/g, "'");
    }
    if (s.charAt(0) === '[') {
      var depth = 0, quote = '', parts = [], from = 1;
      for (i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        if (quote) { if (ch === '\\' && quote === '"') i++; else if (ch === quote) quote = ''; continue; }
        if (ch === '"' || ch === "'") quote = ch;
        else if (ch === '[') depth++;
        else if (ch === ']') { depth--; if (depth === 0) break; }
        else if (ch === ',' && depth === 1) { parts.push(s.slice(from, i)); from = i + 1; }
      }
      if (depth !== 0 || quote) fail(line, 'a list in [ ] is not closed');
      rest(s.slice(i + 1), line);
      var last = s.slice(from, i);
      if (last.trim() !== '' || parts.length) parts.push(last);
      return parts.map(function (p) { return value(p, line); });
    }
    if (s.charAt(0) === '{') fail(line, 'details written inside { } on one line can\'t be read here; put each on its own line');
    if (/^[>|][-+]?\s*(#.*)?$/.test(s)) fail(line, 'text over several lines (> or |) can\'t be read here; put it in double quotes on one line');
    if (/^[&*!]/.test(s)) fail(line, 'this kind of YAML can\'t be read here');
    s = s.replace(/\s+#.*$/, '').trim();                       // a comment after the value
    if (s === 'true') return true;
    if (s === 'false') return false;
    if (s === 'null' || s === '~') return null;
    if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
    return s;
  }
  // After a quoted value or a list, only a comment may follow
  function rest(tail, line) { if (tail.trim() !== '' && !/^\s+#/.test(tail) && !/^\s*$/.test(tail)) fail(line, 'something unexpected after the value'); }

  var KEY = /^([A-Za-z_][\w-]*):(?:\s+(.*))?$/;

  // Reads the details. Every piece comes back as { v: its value, s: where it
  // came from }. `s` is { kind: 'map', indent, keys: [{ key, from, to, node }] },
  // { kind: 'list', indent, items: [{ from, to, node }] } or { kind: 'scalar' };
  // from and to are line numbers in the details, counting from 1, and include
  // any comments and blank lines that follow the piece.
  function yaml(text) {
    var all = text.split('\n'), lines = [];
    all.forEach(function (raw, n) {
      var t = raw.replace(/\s+$/, '');
      if (t.trim() === '' || /^\s*#/.test(t)) return;
      if (/^\s*\t/.test(t)) fail({ n: n + 1, text: t }, 'indented with a tab; use spaces');
      lines.push({ n: n + 1, indent: t.match(/^ */)[0].length, text: t.trim() });
    });
    var at = 0, SCALAR = { kind: 'scalar' };
    function isItem(line) { return /^-(\s|$)/.test(line.text); }
    function endsAt() { return at < lines.length ? lines[at].n - 1 : all.length; }   // last line of the piece just read

    function block(indent) { return isItem(lines[at]) ? list(indent) : map(indent); }
    // What sits under a key that has nothing after its colon
    function below(indent) {
      var next = lines[at];
      if (next && next.indent > indent) return block(next.indent);
      if (next && next.indent === indent && isItem(next)) return list(indent);   // a list may start level with its key
      return { v: null, s: SCALAR };
    }
    function map(indent) {
      var o = {}, keys = [];
      while (at < lines.length && lines[at].indent === indent && !isItem(lines[at])) {
        var line = lines[at], m = line.text.match(KEY);
        if (!m) fail(line, 'expected a name followed by a colon');
        at++;
        var got = m[2] === undefined || m[2].trim() === '' || /^#/.test(m[2].trim()) ? below(indent) : { v: value(m[2], line), s: SCALAR };
        o[m[1]] = got.v;
        keys.push({ key: m[1], from: line.n, to: endsAt(), node: got.s });
      }
      if (at < lines.length && lines[at].indent > indent) fail(lines[at], 'indented further than the line above allows');
      return { v: o, s: { kind: 'map', indent: indent, keys: keys } };
    }
    function list(indent) {
      var a = [], items = [];
      while (at < lines.length && lines[at].indent === indent && isItem(lines[at])) {
        var line = lines[at], after = line.text.slice(1), pad = after.match(/^ */)[0].length, item = after.trim(), got;
        if (item === '') { at++; got = below(indent); }
        else if (KEY.test(item)) {            // "- name: value": the item is a set of keys, starting on this line
          lines[at] = { n: line.n, indent: indent + 1 + pad, text: item };
          got = map(indent + 1 + pad);
          got.s.dash = indent;                // remember the item starts with a dash at this indent
        } else { at++; got = { v: value(item, line), s: SCALAR }; }
        a.push(got.v);
        items.push({ from: line.n, to: endsAt(), node: got.s });
      }
      return { v: a, s: { kind: 'list', indent: indent, items: items } };
    }
    if (!lines.length) return { v: {}, s: { kind: 'map', indent: 0, keys: [] }, raw: all };
    var out = block(lines[0].indent);
    if (at < lines.length) fail(lines[at], 'this line does not line up with the ones before it');
    out.raw = all;
    return out;
  }

  var PARTS = /^(---[ \t]*\n)([\s\S]*?)(\n---[ \t]*(?:\n|$))([\s\S]*)$/;
  function split(text) {
    text = String(text || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    var m = text.match(PARTS);
    if (!m) throw new Error('This doesn\'t look like a module file: it should start with the module\'s details between two lines of ---.');
    var parsed = yaml(m[2]);
    if (!parsed.v || Array.isArray(parsed.v) || typeof parsed.v !== 'object') throw new Error('The module details at the top of the file are not a list of names and values.');
    return { open: m[1], parsed: parsed, close: m[3], rest: m[4] };
  }
  function read(text) {
    var f = split(text);
    return { front: f.parsed.v, body: f.rest.replace(/^\n+/, '') };
  }

  // ─── Writing ───────────────────────────────────────────────────────────
  // YAML the way the playbook's modules are written: text in double quotes,
  // short lists and table rows on one line.
  var ON_ONE_LINE = { leadContributors: 1, audience: 1, scenario: 1, dataType: 1, intent: 1, playbook: 1, head: 1, options: 1, principles: 1, tags: 1, prerequisites: 1, useCases: 1 };
  function scalar(v) { return typeof v === 'string' ? JSON.stringify(v) : String(v); }
  function oneLine(a) { return '[' + a.map(scalar).join(', ') + ']'; }
  function toYaml(v, indent) {
    var pad = new Array(indent + 1).join(' '), out = [];
    if (Array.isArray(v)) {
      v.forEach(function (item) {
        if (Array.isArray(item)) out.push(pad + '- ' + oneLine(item));
        else if (item && typeof item === 'object') { var sub = toYaml(item, indent + 2); if (sub.length) { sub[0] = pad + '- ' + sub[0].slice(indent + 2); out = out.concat(sub); } }
        else out.push(pad + '- ' + scalar(item));
      });
    } else {
      Object.keys(v).forEach(function (k) {
        var x = v[k];
        if (Array.isArray(x)) {
          if (ON_ONE_LINE[k] && x.every(function (y) { return y === null || typeof y !== 'object'; })) out.push(pad + k + ': ' + oneLine(x));
          else { out.push(pad + k + ':'); out = out.concat(toYaml(x, indent + 2)); }
        } else if (x && typeof x === 'object') { out.push(pad + k + ':'); out = out.concat(toYaml(x, indent + 2)); }
        else out.push(pad + k + ': ' + scalar(x));
      });
    }
    return out;
  }

  function isMap(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  // Nothing there: not set, empty text, an empty list, or "false"
  function empty(v) { return v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && !v.length) || (isMap(v) && !Object.keys(v).length); }
  function same(a, b) {
    if (empty(a) && empty(b)) return true;
    if (empty(a) || empty(b)) return false;
    if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every(function (x, i) { return same(x, b[i]); });
    if (isMap(a)) return isMap(b) && Object.keys(a).concat(Object.keys(b)).every(function (k) { return same(a[k], b[k]); });
    return a === b;
  }
  // The comment and blank lines at the end of a piece, which stay when the piece itself is rewritten
  function trailing(raw, from, to) { var n = to; while (n > from && /^\s*(#.*)?$/.test(raw[n - 1])) n--; return raw.slice(n, to); }
  function nameOf(x) { return isMap(x) ? (x.title || x.headline || x.name || null) : null; }

  // A set of keys: copy what is unchanged, rewrite what changed, add what is new
  function mergeMap(src, was, now, raw, top) {
    var out = [], seen = {}, sessionAt = -1;
    src.keys.forEach(function (e) {
      var k = e.key, a = was[k], b = now ? now[k] : undefined, n = e.node;
      seen[k] = 1;
      if (top && k === 'session') sessionAt = out.length;
      if (same(a, b)) { out = out.concat(raw.slice(e.from - 1, e.to)); return; }
      if (empty(b)) return;                                                           // taken out
      var deeper = (n.kind === 'map' && isMap(b)) || (n.kind === 'list' && Array.isArray(b) && b.every(isMap));
      if (deeper) {
        var first = n.kind === 'map' ? (n.keys[0] || {}).from : (n.items[0] || {}).from;
        out = out.concat(raw.slice(e.from - 1, first - 1));                              // the "name:" line, and any comments under it
        out = out.concat(n.kind === 'map' ? mergeMap(n, a, b, raw) : mergeList(n, a, b, raw));
        return;
      }
      var one = {}; one[k] = b;
      out = out.concat(toYaml(one, src.indent), trailing(raw, e.from, e.to));
    });
    var added = {}, any = false;
    Object.keys(now || {}).forEach(function (k) { if (!seen[k] && !empty(now[k])) { added[k] = now[k]; any = true; } });
    if (any) {
      var lines = toYaml(added, src.indent);
      if (sessionAt > -1) out = out.slice(0, sessionAt).concat(lines, out.slice(sessionAt)); else out = out.concat(lines);   // new details go before the session
    }
    if (src.dash !== undefined && out.length && !/^\s*- /.test(out[0])) out[0] = new Array(src.dash + 1).join(' ') + '- ' + out[0].replace(/^\s+/, '');
    return out;
  }
  // A list of things with keys (steps, slides, cards, sources): pair each one
  // with the original it came from, by its title, headline or name, or else by
  // its place, so that moving or renaming one doesn't rewrite the others.
  function mergeList(src, was, now, raw) {
    var used = {}, out = [];
    var claimed = {}; now.forEach(function (x) { var id = nameOf(x); if (id != null) claimed[id] = 1; });
    now.forEach(function (item, j) {
      var i = -1, id = nameOf(item), t;
      if (id != null) for (t = 0; t < was.length && i < 0; t++) if (!used[t] && nameOf(was[t]) === id) i = t;
      for (t = 0; t < was.length && i < 0; t++) if (!used[t] && same(was[t], item)) i = t;
      if (i < 0 && j < was.length && !used[j] && !(nameOf(was[j]) != null && claimed[nameOf(was[j])])) i = j;   // renamed in place
      if (i < 0) { out = out.concat(toYaml([item], src.indent)); return; }
      used[i] = 1;
      var e = src.items[i];
      if (same(was[i], item)) out = out.concat(raw.slice(e.from - 1, e.to));
      else if (e.node.kind === 'map' && isMap(item)) out = out.concat(mergeMap(e.node, was[i], item, raw));
      else out = out.concat(toYaml([item], src.indent), trailing(raw, e.from, e.to));
    });
    return out;
  }
  function update(text, front) {
    var f = split(text), p = f.parsed;
    var first = p.s.keys.length ? p.s.keys[0].from : p.raw.length + 1;
    var lines = p.raw.slice(0, first - 1).concat(mergeMap(p.s, p.v, front, p.raw, true));   // comments above the first detail stay too
    return f.open + lines.join('\n') + f.close + f.rest;
  }

  var api = { read: read, toYaml: toYaml, update: update, same: same };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FairModuleFile = api;
})(typeof window !== 'undefined' ? window : this);
