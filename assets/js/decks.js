/* ═══════════════════════════════════════════════════════════════════════
   decks.js – ONE SOURCE → branded, editable downloads, built in the browser.

   Reads the module data (#fair-module, see _includes/module-data.html) and the
   LIVE institution profile at the moment of the click, so every download
   carries the current branding, logo and local contacts. No build step, no
   stale files.

     <button data-download="pptx">     → editable slides (PowerPoint / Google Slides)
     <button data-download="docx">     → editable facilitator guide (Word / Google Docs)
     <button data-download="handout"> → participant handout (Word / Google Docs)

   Libraries (assets/vendor/) load on the first click.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  /* The playbook's name, set once in _config.yml and put in every page's <meta name="application-name">. */
  var SITE_NAME = (document.querySelector('meta[name="application-name"]') || {}).content || '';
  // Read the site's base path at click time: on GitHub Pages it is /fair-playbooks/,
  // and the page may only set window.__BASE__ after this script has loaded.
  function base() { var b = window.__BASE__ || '/'; return b.slice(-1) === '/' ? b : b + '/'; }
  var DEFAULT = { primary: '#023452', accent: '#F47D20', second: '#037EAB', ink: '0F2233', muted: '4A6577' };
  // Bundled with the site (MIT licences alongside) so downloads work on poor
  // workshop wifi and don't depend on a CDN.
  var LIBS = {
    pptx: 'assets/vendor/pptxgenjs-3.12.0.bundle.js',
    docx: 'assets/vendor/docx-8.5.0.umd.js',
    handout: 'assets/vendor/docx-8.5.0.umd.js'
  };
  var loading = {};

  function loadScript(src) {
    if (!loading[src]) {
      loading[src] = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = src; s.onload = resolve;
        s.onerror = function () {
          delete loading[src]; s.remove(); // let the next click retry
          reject(new Error('Could not load ' + src));
        };
        document.head.appendChild(s);
      });
    }
    return loading[src];
  }

  function moduleData() {
    var el = document.getElementById('fair-module');
    return el ? JSON.parse(el.textContent) : null;
  }
  function profile() { return window.FairProfile ? window.FairProfile.get() : null; }
  function hex(c) {
    c = String(c || '').replace('#', '').trim();
    if (c.length === 3) c = c.split('').map(function (x) { return x + x; }).join('');
    return /^[0-9a-f]{6}$/i.test(c) ? c.toUpperCase() : null;
  }
  // Brand colours come from FairProfile.colours(), which guarantees readable
  // pairings: dark (behind white text), accent (fills), accentText (accent as
  // text on white), onAccent (text on accent), accentOnDark (accent as text on dark).
  function brand(p) {
    var b = (p && p.brand) || {};
    var c = window.FairProfile && window.FairProfile.colours ? window.FairProfile.colours(p) : null;
    return {
      primary: hex(c ? c.dark : b.primary) || hex(DEFAULT.primary),
      accent: hex(c ? c.accent : b.accent) || hex(DEFAULT.accent),
      accentText: hex(c ? c.accentText : '#a65610'),
      accentOnDark: hex(c ? c.accentOnDark : DEFAULT.accent),
      mid: hex(c ? c.mid : DEFAULT.second),
      logo: b.logo || ''
    };
  }
  function orgName(p) { return (p && p.name) || 'ELIXIR-UK RDM Club'; }
  function pad2(n) { return ('0' + (n || 0)).slice(-2); }
  function assetUrl(src) { return /^(https?:|data:)/.test(src) ? src : base() + String(src).replace(/^\//, ''); }

  // Parse an HTML fragment and fill institution slots, using the same logic as the page.
  function parse(html, p) {
    // Same pattern as _plugins/slide_links.rb: the address may contain one pair of brackets (DOIs)
    html = String(html || '').replace(/\[([^\]\n]+)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)/g, '<a href="$2">$1</a>');
    var doc = new DOMParser().parseFromString('<div id="root">' + html + '</div>', 'text/html');
    if (window.FairProfile && window.FairProfile.fillSlots) window.FairProfile.fillSlots(doc, p);
    return doc.getElementById('root');
  }
  function asText(html, p) { return parse(html, p).textContent.replace(/\s+/g, ' ').trim(); }

  // Text runs for pptxgenjs, keeping links clickable. `opts` applies to every run.
  function linkRuns(html, p, opts) {
    var out = [];
    (function walk(node) {
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) { if (n.textContent) out.push({ text: n.textContent, options: Object.assign({}, opts) }); return; }
        if (n.nodeType !== 1) return;
        var href = n.tagName === 'A' ? (n.getAttribute('href') || '') : '';
        if (/^https?:/.test(href)) out.push({ text: n.textContent, options: Object.assign({}, opts, { hyperlink: { url: href, tooltip: href } }) });
        else if (n.tagName === 'STRONG' || n.tagName === 'B') { var keep = opts; opts = Object.assign({}, opts, { bold: true }); walk(n); opts = keep; }
        else walk(n);
      });
    })(parse(html, p));
    out.forEach(function (o) { o.text = o.text.replace(/\s+/g, ' '); });
    if (out.length) { out[0].text = out[0].text.replace(/^\s+/, ''); out[out.length - 1].text = out[out.length - 1].text.replace(/\s+$/, ''); }
    return out.length ? out : [{ text: '', options: Object.assign({}, opts) }];
  }
  // One paragraph of runs; the last run ends the line.
  function lineRuns(html, p, opts) {
    // Paragraph settings (bullets) go on the first run only: pptxgenjs starts
    // a new paragraph at any run that carries them.
    var o = Object.assign({}, opts), bullet = o.bullet; delete o.bullet;
    var runs = linkRuns(html, p, o);
    if (bullet) runs[0].options.bullet = bullet;
    runs[runs.length - 1].options.breakLine = true;
    return runs;
  }
  function flat(arrs) { return [].concat.apply([], arrs); }

  // "8–18" → 10
  function minutesOf(m) {
    var n = String(m || '').match(/\d+/g);
    return n && n.length >= 2 ? (+n[1] - +n[0]) : (n ? +n[0] : null);
  }

  // Labels for the FAIR principle codes, from _data/fair_principles.yml (set when a download starts)
  var PRINCIPLES = {};
  // A card can list principle codes; they show as "F1 persistent identifier", after any items
  function withPrinciples(c) {
    if (!c.principles) return c;
    var named = c.principles.map(function (code) { return '<strong>' + code + '</strong> ' + ((PRINCIPLES[code] || {}).label || ''); });
    return Object.assign({}, c, { items: (c.items || []).concat(named) });
  }

  // What the ROOM sees for a step: its `slide:` block, falling back to
  // title / points / exercise for modules that don't have one yet.
  function slideOf(st, blk, first) {
    var sl = blk || st.slide || {};
    if (first === undefined) first = true;
    var lines = (sl.lines && sl.lines.length) ? sl.lines.slice() : (first ? (st.points || []).slice() : []);
    var prompt = sl.prompt || (first ? st.exercise : '') || '';
    // A hands-up poll becomes numbered options plus its question as the prompt
    if (sl.poll && sl.poll.options) {
      lines = lines.concat(sl.poll.options.map(function (o, i) { return (i + 1) + '.  ' + o; }));
      prompt = 'Hands up: ' + sl.poll.question;
    }
    // A "your turn" task becomes numbered steps, a label and a "Then" prompt
    var label = '';
    if (sl.task && !sl.poll) {
      lines = (sl.task.steps || []).map(function (t, i) { return (i + 1) + '.  ' + t; });
      prompt = sl.task.then ? 'Then: ' + sl.task.then : '';
      label = ['YOUR TURN', sl.task.who, sl.task.minutes ? sl.task.minutes + ' MIN' : ''].filter(Boolean).join(' – ').toUpperCase();
    }
    return {
      headline: sl.headline || st.title,
      intro: sl.intro || '',
      cards: sl.cards ? sl.cards.map(withPrinciples) : null,
      numbered: !!sl.numbered,
      lines: lines,
      prompt: prompt,
      label: label,
      table: sl.table || null,
      answers: sl.answers || null,
      poll: !!sl.poll,
      icon: sl.icon || null,
      image: sl.image || (first ? st.image : null) || null,
      imageTodo: sl.image_todo || null   // a picture still to add: the slide gets a marked space for it
    };
  }
  // Every slide a step shows: `slides:` (several) or `slide:` (one)
  function slidesOf(st) {
    var list = (st.slides && st.slides.length) ? st.slides : [st.slide || {}];
    return list.map(function (blk, k) { return slideOf(st, blk, k === 0); });
  }

  // Rasterise any same-origin image (SVG included) to PNG so Office renders it everywhere.
  // maxW caps the width in pixels: logos print under an inch tall, so 600px is plenty.
  function toPng(src, maxW) {
    maxW = maxW || 1600;
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth || 1200, h = img.naturalHeight || 800;
        var scale = Math.min(1, maxW / w);
        var c = document.createElement('canvas');
        c.width = Math.round(w * scale); c.height = Math.round(h * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        try { resolve({ data: c.toDataURL('image/png'), w: c.width, h: c.height }); }
        catch (e) { resolve(null); }
      };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }
  // A pixel icon (pixel-icons.js) as a PNG, with the CSS colours resolved to their fallbacks
  function iconPng(name) {
    if (!name || !window.PixelIcons) return Promise.resolve(null);
    var svg = window.PixelIcons.svg(name).replace(/var\(--[\w-]+, (#[0-9a-fA-F]+)\)/g, '$1').replace('<svg ', '<svg width="256" height="256" ');
    return svg ? toPng('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), 256) : Promise.resolve(null);
  }
  function fileName(d, p, suffix) {
    var who = p && (p.shortName || p.name);
    return (who ? who.replace(/[^\w-]+/g, '-') + '-' : '') + d.id + suffix;
  }

  // ─────────────────────────────── PowerPoint ───────────────────────────────
  function buildPptx(d, p) {
    var b = brand(p), org = orgName(p);
    var session = d.session || [];
    var pptx = new window.PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE'; // 13.33 × 7.5 in
    pptx.title = asText(d.title);
    pptx.company = org;
    var FONT = 'Lato';
    var footerText = org + ' – ' + asText(d.title);
    function footer(s, color) {
      s.addText(footerText, { x: 0.5, y: 7.0, w: 12.3, h: 0.3, fontFace: FONT, fontSize: 10, color: color || DEFAULT.muted });
    }

    var logoSrc = b.logo || (base() + 'assets/branding/elixir-uk-logo-negative.svg');
    return toPng(logoSrc, 600).then(function (logo) {
      // Title slide
      var s = pptx.addSlide();
      s.background = { color: b.primary };
      if (logo) s.addImage({ data: logo.data, x: 0.7, y: 0.7, h: 0.8, w: 0.8 * logo.w / logo.h, altText: org + ' logo' });
      s.addText(asText(d.slideTitle || d.title), { x: 0.7, y: 2.4, w: 9.4, h: 2.4, fontFace: FONT, fontSize: 44, bold: true, color: 'FFFFFF', valign: 'top' });
      if (d.slideSubtitle) s.addText(asText(d.slideSubtitle), { x: 0.7, y: 4.75, w: 9, h: 0.7, fontFace: FONT, fontSize: 20, color: 'DDE3E7', valign: 'top' });
      if (d.benefit) {
        s.addShape(pptx.ShapeType.rect, { x: 0.7, y: 5.55, w: 0.07, h: 0.95, fill: { color: b.accent }, line: { type: 'none' } });
        s.addText([
          { text: "WHAT'S IN IT FOR YOU", options: { fontSize: 11, bold: true, color: b.accentOnDark, charSpacing: 2, breakLine: true } },
          { text: asText(d.benefit), options: { fontSize: 17, bold: true, color: 'FFFFFF' } }
        ], { x: 0.9, y: 5.5, w: 8.8, h: 1.05, fontFace: FONT, valign: 'top' });
      }
      footer(s, 'AEBCC6');

      // One slide per step (images load first so the order holds)
      var slides = [];
      session.forEach(function (st) { slidesOf(st).forEach(function (sl, k) { slides.push({ st: st, sl: sl, first: k === 0 }); }); });
      // Icons used on cards, rasterised once each
      var names = {};
      slides.forEach(function (f) { (f.sl.cards || []).forEach(function (c) { if (c.icon) names[c.icon] = 1; }); });
      var icons = {};
      return Promise.all(Object.keys(names).map(function (n) { return iconPng(n).then(function (png) { icons[n] = png; }); })).then(function () {
        return Promise.all(slides.map(function (f) {
          if (f.sl.icon) return iconPng(f.sl.icon);
          var im = f.sl.image;
          return im ? toPng(assetUrl(im.src)) : Promise.resolve(null);
        }));
      }).then(function (images) { return { slides: slides, images: images, icons: icons }; });
    }).then(function (res) {
      res.slides.forEach(function (f, i) {
        var st = f.st, sl = f.sl, img = res.images[i];
        var s = pptx.addSlide();
        s.background = { color: 'FFFFFF' };
        var todo = !img && sl.imageTodo ? asText(sl.imageTodo, p) : '';
        var textW = img || todo ? 5.0 : 9.4;
        if (sl.label) {
          s.addText(sl.label, { x: 0.7, y: 0.35, w: 6, h: 0.4, fontFace: FONT, fontSize: 12, bold: true, charSpacing: 2,
            color: 'FFFFFF', fill: { color: b.primary }, margin: 6 });
        }
        if (sl.table || sl.cards) {
          // Headline, then the table or the cards, then the task steps underneath
          s.addText(asText(sl.headline, p), { x: 0.7, y: 0.8, w: 11.9, h: 0.8, fontFace: FONT, fontSize: 30, bold: true, color: b.primary, valign: 'top' });
          var top = 1.7;
          if (sl.intro) { s.addText(linkRuns(sl.intro, p, {}), { x: 0.7, y: 1.55, w: 11.9, h: 0.5, fontFace: FONT, fontSize: 16, bold: true, color: DEFAULT.ink, valign: 'top' }); top = 2.1; }
          var ty;
          if (sl.table) {
            var rows = [sl.table.head.map(function (h) { return { text: String(h), options: { bold: true, color: 'FFFFFF', fill: { color: b.primary } } }; })]
              .concat(sl.table.rows.map(function (r) { return r.map(function (c) { return { text: linkRuns(String(c == null ? '' : c), p, {}) }; }); }));
            s.addTable(rows, { x: 0.7, y: top, w: 11.9, fontFace: FONT, fontSize: 12, color: DEFAULT.ink, border: { type: 'solid', pt: 1, color: b.primary } });
            ty = top + rows.length * 0.42 + 0.35;
          } else {
            var n = sl.cards.length, cols = n > 4 ? 3 : n, rowsN = Math.ceil(n / cols), gap = 0.25;
            var hasBelow = sl.lines.length || sl.prompt;
            var cw = (11.9 - (cols - 1) * gap) / cols, areaH = (hasBelow ? 3.3 : 4.5), ch = (areaH - (rowsN - 1) * gap) / rowsN;
            sl.cards.forEach(function (c, k) {
              var cx = 0.7 + (k % cols) * (cw + gap), cy = top + Math.floor(k / cols) * (ch + gap);
              var runsC = [];
              if (sl.numbered) runsC.push({ text: String(k + 1) + '  ', options: { bold: true, color: b.accentText || b.primary, fontSize: 16 } });
              if (c.title) runsC.push({ text: asText(c.title, p), options: { bold: true, fontSize: 16, color: b.primary, breakLine: true } });
              if (c.text) runsC = runsC.concat(lineRuns(c.text, p, { fontSize: 12 }));
              (c.items || []).forEach(function (it) { runsC = runsC.concat(lineRuns(it, p, { fontSize: 12, bullet: { indent: 12 } })); });
              var ic = c.icon && res.icons[c.icon], pad = ic ? 0.6 : 0;
              s.addShape(pptx.ShapeType.rect, { x: cx, y: cy, w: cw, h: ch, fill: { color: 'F4F7F9' }, line: { color: b.primary, width: 1.5 } });
              if (ic) s.addImage({ data: ic.data, x: cx + 0.12, y: cy + 0.12, w: 0.45, h: 0.45, altText: c.icon + ' icon' }); // pptxgenjs can't mark a picture decorative; an empty text would read as the file name
              if (c.table) {
                if (runsC.length) s.addText(runsC, { x: cx, y: cy + pad, w: cw, h: 0.45, fontFace: FONT, color: DEFAULT.ink, valign: 'top', margin: 8 });
                var trows = [c.table.head.map(function (h) { return { text: String(h), options: { bold: true, color: 'FFFFFF', fill: { color: b.primary } } }; })]
                  .concat(c.table.rows.map(function (rw) { return rw.map(function (x) { return { text: String(x == null ? '' : x) }; }); }));
                s.addTable(trows, { x: cx + 0.12, y: cy + pad + 0.5, w: cw - 0.24, fontFace: FONT, fontSize: 10, color: DEFAULT.ink, border: { type: 'solid', pt: 1, color: b.primary } });
              } else {
                s.addText(runsC, { x: cx, y: cy + pad, w: cw, h: ch - pad, fontFace: FONT, color: DEFAULT.ink, valign: 'top', margin: 8, paraSpaceAfter: 4 });
              }
            });
            ty = top + areaH + 0.25;
          }
          if (sl.lines.length) s.addText(flat(sl.lines.map(function (t) { return lineRuns(t, p, {}); })),
            { x: 0.7, y: ty, w: 11.9, h: 6.4 - ty - (sl.prompt ? 0.6 : 0), fontFace: FONT, fontSize: 16, color: DEFAULT.ink, valign: 'top', paraSpaceAfter: 4 });
          if (sl.prompt) s.addText(linkRuns(sl.prompt, p, {}), { x: 0.7, y: 6.0, w: 11.9, h: 0.55, fontFace: FONT, fontSize: 16, bold: true, color: b.primary });
        } else {
          // Every other slide: the headline, then the bullet lines under it
          s.addText(asText(sl.headline, p), { x: 0.7, y: 0.9, w: textW, h: 1.6, fontFace: FONT, fontSize: 36, bold: true, color: b.primary, valign: 'bottom', fit: 'shrink' });
          var ly = 2.7;
          if (sl.intro) { s.addText(linkRuns(sl.intro, p, {}), { x: 0.7, y: 2.6, w: textW, h: 0.6, fontFace: FONT, fontSize: 20, bold: true, color: DEFAULT.ink, valign: 'top' }); ly = 3.25; }
          if (sl.lines.length) s.addText(flat(sl.lines.map(function (pt) {
            return lineRuns(pt, p, /^\d+\.\s/.test(asText(pt, p)) ? {} : { bullet: { indent: 22 } });
          })), { x: 0.7, y: ly, w: textW, h: (sl.prompt ? 5.7 : 6.6) - ly, fontFace: FONT, fontSize: sl.lines.length > 4 ? 18 : 24,
            color: DEFAULT.ink, valign: 'top', paraSpaceAfter: 10 });
        }
        if (sl.prompt && !sl.table && !sl.cards) {
          s.addText(linkRuns(sl.prompt, p, { color: 'FFFFFF' }), { shape: pptx.ShapeType.roundRect, rectRadius: 0.35, x: 0.7, y: 5.95, w: textW, h: 0.7,
            fill: { color: b.primary }, line: { type: 'none' }, color: 'FFFFFF', fontFace: FONT, fontSize: 18, bold: true, valign: 'middle', margin: 12 });
        }
        if (todo) {
          // A dashed box where the picture goes, saying what it should show; replace it in PowerPoint
          s.addText([{ text: 'Picture to add', options: { bold: true, breakLine: true } }, { text: todo, options: {} }], { shape: pptx.ShapeType.rect, x: 6.2, y: 1.1, w: 6.4, h: 5.0,
            fill: { color: 'F1F4F6' }, line: { color: b.primary, width: 1.5, dashType: 'dash' }, fontFace: FONT, fontSize: 16, color: DEFAULT.muted, align: 'center', valign: 'middle', margin: 18 });
        }
        if (img) {
          var credit = sl.image && !sl.icon ? sl.image.credit : null;
          var boxX = 5.9, boxY = sl.icon ? 1.5 : 0.5, boxW = 7.0, boxH = sl.icon ? 4 : 6.3 - (credit ? 0.45 : 0);
          var r = Math.min(boxW / img.w, boxH / img.h);
          var w = img.w * r, h = img.h * r;
          s.addImage({ data: img.data, x: boxX + (boxW - w) / 2, y: boxY, w: w, h: h, altText: sl.icon ? sl.icon + ' icon' : (sl.image.alt || 'Image') });
          if (credit) {
            s.addText(linkRuns(credit, p, {}), { x: boxX, y: boxY + h + 0.05, w: boxW, h: 0.45, fontFace: FONT, fontSize: 9, color: DEFAULT.muted, valign: 'top' });
          }
        }
        // The step's FAIR principles, in small type above the footer, as on the live slides
        if (st.principles && st.principles.length) {
          s.addText('FAIR: ' + st.principles.map(function (code) {
            var label = (PRINCIPLES[code] || {}).label || code;
            return code.length > 1 ? code + ' ' + label : label;
          }).join(' – '), { x: 0.7, y: 6.65, w: 11.9, h: 0.3, fontFace: FONT, fontSize: 10, color: DEFAULT.muted });
        }
        footer(s);
        var notes = [];
        if (f.first && st.script) notes.push(asText(st.script, p));
        if (f.first && st.tip) notes.push('Tip: ' + asText(st.tip, p));
        if (notes.length) s.addNotes(notes.join('\n\n'));
        if (sl.answers) {
          var a = pptx.addSlide();
          a.background = { color: 'FFFFFF' };
          a.addText(asText(sl.answers.headline || 'Answers', p), { x: 0.7, y: 0.5, w: 11.9, h: 0.9, fontFace: FONT, fontSize: 32, bold: true, color: b.primary, valign: 'top' });
          a.addText(flat((sl.answers.lines || []).map(function (t) { return lineRuns(t, p, { bullet: { indent: 18 } }); })),
            { x: 0.7, y: 1.5, w: 11.9, h: 4.6, fontFace: FONT, fontSize: 16, color: DEFAULT.ink, valign: 'top', paraSpaceAfter: 6 });
          if (sl.answers.prompt) a.addText(linkRuns(sl.answers.prompt, p, {}), { x: 0.7, y: 6.15, w: 11.9, h: 0.55, fontFace: FONT, fontSize: 16, bold: true, color: b.primary });
          footer(a);
        }
      });

      // Closing slide, always: what it's built from, the licence, and the partners
      return Promise.all([toPng(base() + 'assets/branding/elixir-uk-logo.svg', 600), toPng(base() + 'assets/branding/BioFAIR-logo.png', 600)]);
    }).then(function (partners) {
      var s = pptx.addSlide();
      s.background = { color: 'FFFFFF' };
      s.addText('Credits and licence', { x: 0.5, y: 0.4, w: 12, h: 0.7, fontFace: FONT, fontSize: 28, bold: true, color: b.primary });
      if (d.sources && d.sources.length) {
        s.addText(flat(d.sources.map(function (src) {
          var name = { text: src.name, options: src.url ? { bullet: true, hyperlink: { url: src.url, tooltip: src.url } } : { bullet: true } };
          return [name, { text: (src.note ? ' – ' + src.note : '') + ' ', options: { breakLine: true } }];
        })), { x: 0.5, y: 1.25, w: 12.3, h: 3.5, fontFace: FONT, fontSize: 14, color: DEFAULT.ink, valign: 'top', paraSpaceAfter: 6 });
      }
      s.addText([
        { text: 'Licence: CC BY 4.0. ', options: { bold: true } },
        { text: 'Reuse and adapt this deck, crediting "' + SITE_NAME + ', ELIXIR-UK RDM Club". Reused images and materials keep their own licences, as credited above. ', options: {} },
        { text: 'creativecommons.org/licenses/by/4.0', options: { hyperlink: { url: 'https://creativecommons.org/licenses/by/4.0/' } } }
      ], { x: 0.5, y: 4.95, w: 8.2, h: 1.1, fontFace: FONT, fontSize: 13, color: DEFAULT.ink, valign: 'top' });
      s.addText('Built by the ELIXIR-UK RDM Club – commissioned by BioFAIR', { x: 0.5, y: 6.1, w: 8.2, h: 0.4, fontFace: FONT, fontSize: 12, color: DEFAULT.muted });
      var lx = 9.2, partnerNames = ['ELIXIR-UK logo', 'BioFAIR logo'];
      partners.forEach(function (lg, k) {
        if (!lg) return;
        var h = 0.85, w = h * lg.w / lg.h;
        s.addImage({ data: lg.data, x: lx, y: 5.15, h: h, w: w, altText: partnerNames[k] });
        lx += w + 0.35;
      });
      footer(s);
      pptx.subject = 'CC BY 4.0 – ' + SITE_NAME + ' – ELIXIR-UK RDM Club – commissioned by BioFAIR';
      return pptx.writeFile({ fileName: fileName(d, p, '.pptx'), compression: true });
    });
  }

  // ─────────────────────────── Facilitator guide (.docx) ───────────────────────────
  // handout = true builds the participant handout instead of the facilitator guide.
  function buildDocx(d, p, handout) {
    var D = window.docx, b = brand(p), org = orgName(p);
    var session = d.session || [];
    var children = [];

    function heading(text, level) {
      return new D.Paragraph({
        heading: level,
        children: [new D.TextRun({ text: text })]
      });
    }
    function para(runs, opts) {
      return new D.Paragraph(Object.assign({ children: runs, spacing: { after: 120 } }, opts || {}));
    }
    function labelled(label, text) {
      var rest = Array.isArray(text) ? text : [new D.TextRun({ text: text })];
      return para([new D.TextRun({ text: label + ' ', bold: true, color: b.accentText })].concat(rest));
    }

    // Inline HTML → runs (bold / code / links / line breaks; no italics)
    function runs(node, fmt) {
      fmt = fmt || {};
      var out = [];
      node.childNodes.forEach(function (n) {
        if (n.nodeType === 3) {
          var t = n.textContent.replace(/\s+/g, ' ');
          if (t) out.push(new D.TextRun({ text: t, bold: fmt.bold, font: fmt.code ? 'Courier New' : undefined }));
        } else if (n.nodeType === 1) {
          var tag = n.tagName;
          if (tag === 'BR') { out.push(new D.TextRun({ text: '', break: 1 })); return; }
          var f = Object.assign({}, fmt);
          if (tag === 'STRONG' || tag === 'B') f.bold = true;
          if (tag === 'CODE') f.code = true;
          var href = tag === 'A' ? (n.getAttribute('href') || '') : '';
          if (/^https?:/.test(href)) {
            out.push(new D.ExternalHyperlink({ link: href, children: [new D.TextRun({ text: n.textContent.replace(/\s+/g, ' '), bold: f.bold, style: 'Hyperlink' })] }));
            var shown = n.textContent.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
            if (href.replace(/^https?:\/\//, '').replace(/\/$/, '') !== shown) out.push(new D.TextRun({ text: ' (' + href + ')', color: DEFAULT.muted }));
            return;
          }
          out = out.concat(runs(n, f));
        }
      });
      return out;
    }

    function cell(content, header) {
      var o = {
        children: [para(header ? [new D.TextRun({ text: content.textContent.trim(), bold: true, color: 'FFFFFF' })] : runs(content), { spacing: { after: 0 } })],
        margins: { top: 60, bottom: 60, left: 100, right: 100 }
      };
      if (header) o.shading = { fill: b.primary, type: D.ShadingType.CLEAR, color: 'auto' };
      return new D.TableCell(o);
    }
    function table(rows) {
      return new D.Table({
        width: { size: 100, type: D.WidthType.PERCENTAGE },
        rows: rows.map(function (r, i) {
          return new D.TableRow({ tableHeader: i === 0, children: r.cells.map(function (c) { return cell(c, r.header); }) });
        })
      });
    }

    // Block HTML → docx blocks
    function blocks(container) {
      var out = [];
      Array.prototype.forEach.call(container.children, function (el) {
        var tag = el.tagName;
        if (tag === 'H1' || tag === 'H2') out.push(heading(el.textContent.trim(), D.HeadingLevel.HEADING_1));
        else if (tag === 'H3' || tag === 'H4') out.push(heading(el.textContent.trim(), D.HeadingLevel.HEADING_2));
        else if (tag === 'P') out.push(para(runs(el)));
        else if (tag === 'UL' || tag === 'OL') {
          Array.prototype.forEach.call(el.children, function (li, i) {
            out.push(para((tag === 'OL' ? [new D.TextRun({ text: (i + 1) + '. ' })] : []).concat(runs(li)),
              tag === 'UL' ? { bullet: { level: 0 } } : { indent: { left: 360 } }));
          });
        } else if (tag === 'TABLE') {
          var rows = [];
          el.querySelectorAll('tr').forEach(function (tr) {
            rows.push({ header: !!tr.querySelector('th'), cells: Array.prototype.slice.call(tr.children) });
          });
          out.push(table(rows));
          out.push(para([]));
        } else if (tag === 'BLOCKQUOTE') {
          out.push(para(runs(el), { indent: { left: 480 } }));
        } else if (tag === 'DETAILS') {
          var sum = el.querySelector('summary');
          if (sum) out.push(para(runs(sum)));
          var rest = el.cloneNode(true);
          var rs = rest.querySelector('summary'); if (rs) rs.remove();
          out = out.concat(blocks(rest));
        } else if (tag === 'DIV' || tag === 'SECTION') {
          out = out.concat(blocks(el));
        }
      });
      return out;
    }

    var logoSrc = b.logo || (base() + 'assets/branding/elixir-uk-logo.svg');
    return toPng(logoSrc, 600).then(function (logo) {
      if (logo) {
        var bytes = Uint8Array.from(atob(logo.data.split(',')[1]), function (c) { return c.charCodeAt(0); });
        children.push(new D.Paragraph({ children: [new D.ImageRun({ data: bytes, transformation: { width: Math.round(48 * logo.w / logo.h), height: 48 }, altText: { name: 'logo', title: org + ' logo', description: org + ' logo' } })] }));
      }
      if (handout) {
        // Participant handout: the exercises with their links, then the slides' other links in slide order.
        // A link already listed under its exercise is not listed again.
        // Answer slides and facilitator notes stay out.
        children.push(para([new D.TextRun({ text: 'PARTICIPANT HANDOUT', bold: true, color: b.accentText })]));
        children.push(new D.Paragraph({ heading: D.HeadingLevel.TITLE, children: [new D.TextRun({ text: asText(d.title) })] }));
        if (d.benefit) children.push(labelled("What's in it for you:", asText(d.benefit)));
        children.push(para([new D.TextRun({ text: 'Keep this open during the session: the links below are the ones on the slides. From ' + org + '.', color: DEFAULT.muted })]));
        var seen = {}, links = [];
        function collect(html) {
          parse(html, p).querySelectorAll('a[href^="http"]').forEach(function (a) {
            var u = a.getAttribute('href');
            if (!seen[u]) { seen[u] = 1; links.push({ text: a.textContent.trim(), url: u }); }
          });
        }
        function hasLink(html) { return !!parse(html, p).querySelector('a[href^="http"]'); }
        var listed = {};
        function markShown(html) { parse(html, p).querySelectorAll('a[href^="http"]').forEach(function (a) { listed[a.getAttribute('href')] = 1; }); }
        var any = false;
        session.forEach(function (st) {
          slidesOf(st).forEach(function (sl, k) {
            var blk = (st.slides && st.slides.length) ? st.slides[k] : (st.slide || {});
            if (sl.poll) return;
            [sl.intro, sl.prompt].concat(sl.lines).forEach(function (t) { if (t) collect(t); });
            (sl.cards || []).forEach(function (c) { if (c.text) collect(c.text); (c.items || []).forEach(collect); });
            if (sl.table) sl.table.rows.forEach(function (row) { row.forEach(function (c) { collect(String(c == null ? '' : c)); }); });
            var task = blk.task && !blk.poll;
            var linked = sl.lines.filter(hasLink);
            var linkedPrompt = sl.prompt && hasLink(sl.prompt) ? sl.prompt : '';
            if (!task && !linkedPrompt && !linked.length) return;
            if (!any) { children.push(heading('Exercises and links', D.HeadingLevel.HEADING_1)); any = true; }
            children.push(heading(asText(sl.headline, p) + (blk.task && blk.task.minutes ? '  (' + blk.task.minutes + ' min)' : ''), D.HeadingLevel.HEADING_2));
            if (task) {
              (blk.task.steps || []).forEach(function (t, i) { markShown(t); children.push(para([new D.TextRun({ text: (i + 1) + '. ' })].concat(runs(parse(t, p))), { indent: { left: 360 } })); });
              if (blk.task.then) { markShown(blk.task.then); children.push(labelled('Then:', runs(parse(blk.task.then, p)))); }
            } else {
              linked.forEach(markShown);
              if (linkedPrompt) markShown(linkedPrompt);
              linked.forEach(function (t) { children.push(para(runs(parse(t, p)), { bullet: { level: 0 } })); });
              if (linkedPrompt) children.push(para(runs(parse(linkedPrompt, p)), { bullet: { level: 0 } }));
            }
          });
        });
        links = links.filter(function (l) { return !listed[l.url]; });
        links.forEach(function (l) { listed[l.url] = 1; });
        if (links.length) {
          children.push(heading(any ? 'Other links from the slides' : 'Links from the slides', D.HeadingLevel.HEADING_1));
          links.forEach(function (l) {
            children.push(para([new D.ExternalHyperlink({ link: l.url, children: [new D.TextRun({ text: l.text, style: 'Hyperlink' })] }),
              new D.TextRun({ text: l.url.replace(/^https?:\/\//, '').replace(/\/$/, '') === l.text.replace(/\/$/, '') ? '' : ' – ' + l.url, color: DEFAULT.muted })], { bullet: { level: 0 } }));
          });
        }
      } else {
      children.push(para([new D.TextRun({ text: 'FACILITATOR GUIDE', bold: true, color: b.accentText })]));
      children.push(new D.Paragraph({ heading: D.HeadingLevel.TITLE, children: [new D.TextRun({ text: asText(d.title) })] }));
      children.push(para([new D.TextRun({ text: asText(d.summary) })]));
      if (d.benefit) children.push(labelled("What's in it for participants:", asText(d.benefit)));
      if (d.hook) children.push(labelled("Why they'll care:", asText(d.hook)));
      children.push(para([new D.TextRun({ text: 'Prepared for ' + org + '. Generated ' + new Date().toISOString().slice(0, 10) + ' from the live kit' + (d.url ? ' (' + location.origin + d.url + ')' : '') + '.', color: DEFAULT.muted })]));

      var body = parse(d.html, p);
      var slot = body.querySelector('.session-slot');
      var before = body, after = null;
      if (slot) {
        after = document.createElement('div');
        while (slot.nextSibling) after.appendChild(slot.nextSibling);
        slot.remove();
      }
      children = children.concat(blocks(before));

      if (session.length) {
        if (!slot) children.push(heading('The session plan', D.HeadingLevel.HEADING_1));
        var span = function (t) { var e = document.createElement('span'); e.textContent = t; return e; };
        var rows = [{ header: true, cells: ['Step', 'Time'].map(span) }];
        session.forEach(function (st, i) {
          var full = minutesOf(st.minutes);
          var cells = [(i + 1) + '. ' + asText(st.title), full ? full + ' min' : ''];
          rows.push({ header: false, cells: cells.map(span) });
        });
        children.push(table(rows));
        children.push(heading('Running the session', D.HeadingLevel.HEADING_1));
        session.forEach(function (st, i) {
          var mins = minutesOf(st.minutes);
          children.push(heading((i + 1) + '. ' + asText(st.title) + (mins ? '  (' + mins + ' min)' : ''), D.HeadingLevel.HEADING_2));
          if (st.script) children.push(labelled('Say:', asText(st.script, p)));
          if (st.tip) children.push(labelled('Tip:', runs(parse(st.tip, p))));
          slidesOf(st).forEach(function (sl) {
            children.push(para([new D.TextRun({ text: 'On the slide: ', bold: true, color: b.accentText }), new D.TextRun({ text: asText(sl.headline, p), bold: true })]));
            (sl.cards || []).forEach(function (c) {
              var t = (c.title ? c.title + (c.text || (c.items && c.items.length) ? ': ' : '') : '') + (c.text || '') + ((c.items || []).join('; '));
              children.push(para(runs(parse(t, p)), { bullet: { level: 0 } }));
            });
            if (sl.table) children.push(labelled('Table:', sl.table.head.join(' | ') + ' (' + sl.table.rows.length + ' rows)'));
            (sl.cards || []).forEach(function (c) { if (c.table) children.push(labelled('Table' + (c.title ? ' (' + asText(c.title, p) + ')' : '') + ':', c.table.head.join(' | ') + ' (' + c.table.rows.length + ' rows)')); });
            sl.lines.forEach(function (pt) { children.push(para(runs(parse(pt, p)), { bullet: { level: 0 } })); });
            if (sl.prompt) children.push(labelled('Prompt for the room:', runs(parse(sl.prompt, p))));
            if (sl.answers) children.push(labelled((sl.answers.headline || 'Answers') + ':', (sl.answers.lines || []).join(' – ')));
            if (sl.image && sl.image.credit) children.push(labelled('Image:', runs(parse(sl.image.credit, p))));
            if (sl.imageTodo && !sl.image) children.push(labelled('Picture to add:', asText(sl.imageTodo, p)));
          });
          if (st.principles && st.principles.length) children.push(labelled('FAIR principles:', st.principles.join(', ')));
        });
      }
      if (after) children = children.concat(blocks(after));
      }

      // The handout lists a source only if it isn't already linked further up
      var further = handout ? (d.sources || []).filter(function (src) { return !(src.url && listed[src.url]); }) : [];
      if (handout && further.length) {
        children.push(heading('Sources and further reading', D.HeadingLevel.HEADING_1));
        further.forEach(function (src) {
          children.push(para(src.url ? [new D.ExternalHyperlink({ link: src.url, children: [new D.TextRun({ text: src.name, style: 'Hyperlink' })] })] : [new D.TextRun({ text: src.name })], { bullet: { level: 0 } }));
        });
      } else if (!handout && d.sources && d.sources.length) {
        children.push(heading('Built from', D.HeadingLevel.HEADING_1));
        d.sources.forEach(function (src) {
          children.push(para([new D.TextRun({ text: src.name, bold: true }), new D.TextRun({ text: (src.note ? ' – ' + src.note : '') + (src.url ? ' (' + src.url + ')' : '') })], { bullet: { level: 0 } }));
        });
      }

      children.push(heading('Licence', D.HeadingLevel.HEADING_1));
      children.push(para([new D.TextRun({ text: 'CC BY 4.0. ', bold: true }), new D.TextRun({ text: 'Reuse and adapt this ' + (handout ? 'handout' : 'guide') + ', crediting "' + SITE_NAME + ', ELIXIR-UK RDM Club". Reused images and materials keep their own licences, as credited above. https://creativecommons.org/licenses/by/4.0/' })]));
      children.push(para([new D.TextRun({ text: 'Built by the ELIXIR-UK RDM Club – commissioned by BioFAIR', color: DEFAULT.muted })]));
      return Promise.all([toPng(base() + 'assets/branding/elixir-uk-logo.svg', 600), toPng(base() + 'assets/branding/BioFAIR-logo.png', 600)]);
    }).then(function (partners) {
      var partnerNames = ['ELIXIR-UK logo', 'BioFAIR logo'];
      var imgs = partners.map(function (lg, k) {
        if (!lg) return null;
        var bytes = Uint8Array.from(atob(lg.data.split(',')[1]), function (c) { return c.charCodeAt(0); });
        return new D.ImageRun({ data: bytes, transformation: { width: Math.round(56 * lg.w / lg.h), height: 56 },
          altText: { name: partnerNames[k], title: partnerNames[k], description: partnerNames[k] } });
      }).filter(Boolean);
      var spaced = [];
      imgs.forEach(function (im, i) { if (i) spaced.push(new D.TextRun({ text: '    ' })); spaced.push(im); });
      if (spaced.length) children.push(new D.Paragraph({ children: spaced }));
      // Real Word headings (Title, Heading 1, Heading 2), styled once here, so the navigation pane and contents work
      var hstyle = function (size, before) { return { run: { font: 'Lato', size: size, bold: true, color: b.primary }, paragraph: { spacing: { before: before, after: 120 } } }; };
      // Footer on every page: the playbook, the licence and the page number
      var foot = SITE_NAME + ', ELIXIR-UK RDM Club – CC BY 4.0 – page ';
      var doc = new D.Document({
        creator: org,
        title: asText(d.title) + (handout ? ' – participant handout' : ' – facilitator guide'),
        styles: { default: {
          document: { run: { font: 'Lato', size: 22 } },
          title: hstyle(40, 0), heading1: hstyle(30, 280), heading2: hstyle(24, 240)
        } },
        sections: [{
          footers: { default: new D.Footer({ children: [new D.Paragraph({ children: [
            new D.TextRun({ text: foot, size: 16, color: DEFAULT.muted }),
            new D.TextRun({ children: [D.PageNumber.CURRENT], size: 16, color: DEFAULT.muted })
          ] })] }) },
          children: children
        }]
      });
      return D.Packer.toBlob(doc);
    }).then(function (blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = fileName(d, p, handout ? '-participant-handout.docx' : '-facilitator-guide.docx');
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    });
  }

  // ─────────────────────────────── Wiring ───────────────────────────────
  // Fetch the libraries in the background once the page has settled, so the
  // first click doesn't wait for them. A failure here is harmless: the click retries.
  if (document.querySelector('[data-download]')) {
    var warm = function () { Object.keys(LIBS).forEach(function (k) { loadScript(base() + LIBS[k]).catch(function () {}); }); };
    if ('requestIdleCallback' in window) window.addEventListener('load', function () { requestIdleCallback(warm, { timeout: 4000 }); });
    else window.addEventListener('load', function () { setTimeout(warm, 1500); });
  }
  var BUILDERS = { pptx: buildPptx, docx: buildDocx, handout: function (d, p) { return buildDocx(d, p, true); } };
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-download]');
    if (!btn) return;
    var kind = btn.getAttribute('data-download');
    var d = moduleData();
    if (!d || !BUILDERS[kind]) return;
    PRINCIPLES = d.principles || {};
    e.preventDefault();
    if (btn.getAttribute('aria-busy') === 'true') return;
    btn.setAttribute('aria-busy', 'true');
    var label = btn.querySelector('.pack-dl-label') || btn;
    var original = label.textContent;
    label.textContent = 'Building…';
    loadScript(base() + LIBS[kind])
      .catch(function (err) { err.connection = true; throw err; })
      .then(function () { return BUILDERS[kind](d, profile()); })
      .then(function () { label.textContent = original; })
      .catch(function (err) {
        console.error(err);
        // A library that won't load is usually the connection; anything else is a fault in the build
        label.textContent = err.connection ? 'Download failed – check your connection' : 'Download failed – please report this on GitHub';
        setTimeout(function () { label.textContent = original; }, 4000);
      })
      .then(function () { btn.removeAttribute('aria-busy'); });
  });
})();
