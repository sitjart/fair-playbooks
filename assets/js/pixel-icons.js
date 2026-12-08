/* ═══════════════════════════════════════════════════════════════════════
   Pixel icons: small 16×16 sprites for the site (dice, floppy, flag…).
   ───────────────────────────────────────────────────────────────────────
   Original artwork, CC BY 4.0 like the rest of the kit. Each icon is drawn
   as 16 rows of 16 characters, so you can edit one by eye:

     .  transparent      k  ink (--ink)        w  white
     a  accent (--accent) b  mid (--p1)          l  light (--light)
     s  skin

   Colours are CSS variables, so icons follow the institution profile.

   Use in HTML:  <span class="pixel-icon" data-pixel-icon="dice"></span>
   The span is filled on page load. Decorative (aria-hidden): put the
   meaning in the surrounding text.
   In Node:      require('./pixel-icons.js').svg('dice')
   ═══════════════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  var ICONS = {
    dice: [
      '................',
      '..kkkkkkkkkkkk..',
      '.kwwwwwwwwwwwwka',
      '.kwkkwwwwwwkkwka',
      '.kwkkwwwwwwkkwka',
      '.kwwwwwwwwwwwwka',
      '.kwwwwwwwwwwwwka',
      '.kwwwwwkkwwwwwka',
      '.kwwwwwkkwwwwwka',
      '.kwwwwwwwwwwwwka',
      '.kwwwwwwwwwwwwka',
      '.kwkkwwwwwwkkwka',
      '.kwkkwwwwwwkkwka',
      '.kwwwwwwwwwwwwka',
      '..kkkkkkkkkkkkaa',
      '...aaaaaaaaaaaa.'
    ],
    floppy: [
      '................',
      '.kkkkkkkkkkkkk..',
      '.kbbkllllllkbbk.',
      '.kbbkllkkllkbbk.',
      '.kbbkllkkllkbbk.',
      '.kbbkkkkkkkkbbk.',
      '.kbbbbbbbbbbbbk.',
      '.kbbbbbbbbbbbbk.',
      '.kbbkkkkkkkkbbk.',
      '.kbkwwwwwwwwkbk.',
      '.kbkwaaaaaawkbk.',
      '.kbkwwwwwwwwkbk.',
      '.kbkwaaaaaawkbk.',
      '.kbkwwwwwwwwkbk.',
      '.kkkkkkkkkkkkkk.',
      '................'
    ],
    printer: [
      '................',
      '....kkkkkkkk....',
      '....kwwwwwwk....',
      '....kwwwwwwk....',
      '.kkkkkkkkkkkkkk.',
      '.kbbbbbbbbbbbbk.',
      '.kbbbbbbbbbabbk.',
      '.kbbbbbbbbbbbbk.',
      '.kkkkkkkkkkkkkk.',
      '...kwwwwwwwwk...',
      '...kwkkkkkkwk...',
      '...kwwwwwwwwk...',
      '...kwkkkkwwwk...',
      '...kwwwwwwwwk...',
      '...kkkkkkkkkk...',
      '................'
    ],
    flag: [
      '................',
      '..kkk...........',
      '...kkkkkkkkkkk..',
      '...kaaaaaaaaak..',
      '...kaaawwwaaak..',
      '...kaaaaaaaaak..',
      '...kaaaaaaaaak..',
      '...kaaaaaaaaak..',
      '...kkkkkkkkkkk..',
      '...k............',
      '...k............',
      '...k............',
      '...k............',
      '...k............',
      '.kkkkk..........',
      '................'
    ],
    // Side rooms: a separate session that branches off the main path.
    speech: [
      '................',
      '.kkkkkkkkkkkkkk.',
      'kwwwwwwwwwwwwwwk',
      'kwwwwwwwwwwwwwwk',
      'kwwkkkkkkkkkwwwk',
      'kwwwwwwwwwwwwwwk',
      'kwwkkkkkkkkkkwwk',
      'kwwwwwwwwwwwwwwk',
      'kwwkkkkkkwwwwwwk',
      'kwwwwwwwwwwwwwwk',
      '.kkkkwwkkkkkkkk.',
      '....kwwk........',
      '....kwk.........',
      '....kk..........',
      '................',
      '................'
    ],
    slides: [
      '................',
      '.kkkkkkkkkkkkkk.',
      '.kwwwwwwwwwwwwk.',
      '.kwaaaaawwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kwkkkkkkkkwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kwkkkkkkwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kkkkkkkkkkkkkk.',
      '.......kk.......',
      '......k..k......',
      '.....k....k.....',
      '....k......k....',
      '...k........k...',
      '................'
    ],
    sideroom: [
      '................',
      '........kkkkkk..',
      '........kkkkkk..',
      '..........kkkk..',
      '.........kk.kk..',
      '........kk..kk..',
      '.......kk...kk..',
      '......kk....kk..',
      '.....kk.........',
      '....kk..........',
      '...kk...........',
      '..kk............',
      '.kk.............',
      '................',
      '................',
      '................'
    ],
    // Loot: the workshop pack (slides, guide, PDF).
    find: [
      '................',
      '....kkkkk.......',
      '...kwwwwwk......',
      '..kwllwwwwk.....',
      '..kwlwwwwwk.....',
      '..kwwwwwwwk.....',
      '..kwwwwwwwk.....',
      '..kwwwwwwwk.....',
      '...kwwwwwk......',
      '....kkkkkaa.....',
      '.........aaa....',
      '..........aaa...',
      '...........aaa..',
      '............aa..',
      '................',
      '................'
    ],
    key: [
      '................',
      '................',
      '................',
      '................',
      '..kkkk..........',
      '.kaaaak.........',
      'kaakkaakkkkkkkk.',
      'kak..kaaaaaaaaak',
      'kaakkaakkkkaaak.',
      '.kaaaak...kaaak.',
      '..kkkk....kkkk..',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    puzzle: [
      '................',
      '................',
      '................',
      '.kkkkkkkkkkkkkk.',
      '.kaaaaakbbbbbbk.',
      '.kaaaaakbbbbbbk.',
      '.kaaaaakkbbbbbk.',
      '.kaaaaaaakbbbbk.',
      '.kaaaaaaakbbbbk.',
      '.kaaaaakkbbbbbk.',
      '.kaaaaakbbbbbbk.',
      '.kaaaaakbbbbbbk.',
      '.kkkkkkkkkkkkkk.',
      '................',
      '................',
      '................'
    ],
    reuse: [
      '................',
      '......bbbb......',
      '....bbbbbbbb....',
      '...bbb....bbb...',
      '..bbb......bbb..',
      '..bb......aaaaa.',
      '.bbb.......aaa..',
      '.bb.........a...',
      '...a.........bb.',
      '..aaa.......bbb.',
      '.aaaaa......bb..',
      '..bbb......bbb..',
      '...bbb....bbb...',
      '....bbbbbbbb....',
      '......bbbb......',
      '................'
    ],
    chef: [
      '.....kkkkkk.....',
      '...kkwwwwwwkk...',
      '..kwwwwwwwwwwk..',
      '..kwwwwwwwwwwk..',
      '...kwwwwwwwwk...',
      '...kkkkkkkkkk...',
      '...kssssssssk...',
      '...kskssssksk...',
      '...kssssssssk...',
      '...kssskksssk...',
      '....kssssssk....',
      '.....kkkkkk.....',
      '...kkwwwwwwkk...',
      '..kwwwwawwwwwk..',
      '..kwwwwwwwwwwk..',
      '..kkkkkkkkkkkk..'
    ],
    journey: [
      '.........kaaaaa.',
      '.........kaaaaa.',
      '.........kaaaaa.',
      '.........k......',
      '.........k......',
      '......bbbk......',
      '.....bbbb.......',
      '....bb..........',
      '....bb..........',
      '.....bbbb.......',
      '.......bbbb.....',
      '..........bb....',
      '.........bbb....',
      '.kkkk.bbbb......',
      'kwwwwkbb........',
      '.kkkk...........'
    ],
    chest: [
      '................',
      '................',
      '..kkkkkkkkkkkk..',
      '.kaaaaaaaaaaaak.',
      '.kaaaaaaaaaaaak.',
      '.kkkkkkkkkkkkkk.',
      '.kaaaaakkaaaaak.',
      '.kaaaakwwkaaaak.',
      '.kaaaakwwkaaaak.',
      '.kaaaaakkaaaaak.',
      '.kaaaaaaaaaaaak.',
      '.kaaaaaaaaaaaak.',
      '.kkkkkkkkkkkkkk.',
      '................',
      '................',
      '................'
    ],
    // Achievements and "cleared" levels.
    star: [
      '................',
      '.......kk.......',
      '......kaak......',
      '......kaak......',
      '.kkkkkaaaakkkkk.',
      '..kaaaaaaaaaak..',
      '...kaaaaaaaak...',
      '....kaaaaaak....',
      '....kaaaaaak....',
      '...kaaakkaaak...',
      '...kaak..kaak...',
      '..kaak....kaak..',
      '..kkk......kkk..',
      '................',
      '................',
      '................'
    ],
    // The little researcher who runs across the header (cheat code).
    runner: [   // a person, drawn without gendered cues: chin-length hair, a staff lanyard
      '................',
      '.....kkkkkk.....',
      '....kkkkkkkk....',
      '....kssssssk....',
      '....kskssksk....',
      '....kk' + 'ssss' + 'kk....',
      '.....kbaabk.....',
      '...kkbbaabbkk...',
      '..kk.kbwwbk.kk..',
      '.....kbbbbk.....',
      '.....kkkkkk.....',
      '....kbk..kbk....',
      '...kbk....kbk...',
      '..kkk......kkk..',
      '................',
      '................'
    ],
    // The missing block from the poster: a dashed outline with a question
    // mark. Marks "fill in your local details" slots.
    ghost: [
      '................',
      '.kkk..kkkk..kkk.',
      '.k............k.',
      '.k............k.',
      '.......kk.......',
      '......k..k......',
      '.k.......k....k.',
      '.k......k.....k.',
      '.k......k.....k.',
      '.k............k.',
      '........k.......',
      '................',
      '.k............k.',
      '.k............k.',
      '.kkk..kkkk..kkk.',
      '................'
    ]
  };

  var FILL = {
    k: 'var(--ink, #023452)', w: '#ffffff', a: 'var(--accent, #f47d20)',
    b: 'var(--p1, #037eab)', l: 'var(--light, #9bcbdd)', s: '#eab894'
  };

  // fill: override every colour with one value (e.g. 'currentColor', or a
  // hex for CSS mask images).
  function svg(name, fill) {
    var rows = ICONS[name];
    if (!rows) return '';
    var out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" focusable="false">'];
    rows.forEach(function (row, y) {
      for (var x = 0; x < 16;) {
        var ch = row[x], w = 1;
        while (x + w < 16 && row[x + w] === ch) w++;
        if (ch !== '.') out.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="1" fill="' + (fill || FILL[ch]) + '"/>');
        x += w;
      }
    });
    out.push('</svg>');
    return out.join('');
  }

  // ─── Bridge drawings: shared pieces ────────────────────────────────────
  // The hero draws the playbook as a bridge: its span is three blocks
  // carrying the icons of what the kit contains (modules, games, talking
  // points). The footer draws a plain brick bridge over a sea of data.
  var KIT = ['slides', 'dice', 'speech'];
  var BLOCK = 20;                // a block is 20 art pixels: a 16-pixel icon and a frame
  function px(c, r, w, h, fill, opacity) {
    return '<rect x="' + c + '" y="' + r + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (opacity ? ' opacity="' + opacity + '"' : '') + '/>';
  }
  function sprite(name, c, r, size) {
    return '<svg x="' + c + '" y="' + r + '" width="' + size + '" height="' + size + '" viewBox="0 0 16 16">' +
      svg(name).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg>';
  }
  // One kit block: white, framed in ink, its icon drawn as line art (ink
  // only: no colour, no shadow) so a row of them stays calm.
  function kitBlock(name, c, r) {
    var INK = 'var(--ink, #023452)', out = [px(c, r, BLOCK, BLOCK, INK), px(c + 1, r + 1, BLOCK - 2, BLOCK - 2, '#fff')];
    ICONS[name].forEach(function (row, y) {
      for (var x = 0; x < 16;) {
        var on = 'kbl'.indexOf(row[x]) > -1, w = 1;
        while (x + w < 16 && ('kbl'.indexOf(row[x + w]) > -1) === on) w++;
        if (on) out.push(px(c + 2 + x, r + 2 + y, w, 1, INK));
        x += w;
      }
    });
    return out.join('');
  }
  // The hero's span: the three kit blocks, one of each kind. Each is lifted
  // by its entry in RISES (in rows), so the middle one stands a little higher
  // and the three make a low arch. Neighbours share a frame line.
  var RISES = [0, 7, 0];
  var SPAN = RISES.length * (BLOCK - 1) + 1;   // its width
  function kitArch(c, r) {
    return RISES.map(function (up, i) { return kitBlock(KIT[i % KIT.length], c + i * (BLOCK - 1), r - up); }).join('');
  }
  // A brick wall: pale bricks, blue joints, a blue coping stone along the top.
  // Courses are four rows high and bricks ten wide, shifted on every other course.
  function wall(o, c0, c1, top, bottom) {
    var LIGHT = 'var(--light, #9bcbdd)', MIDC = 'var(--p1, #037eab)', r, c, k;
    o.push(px(c0, top, c1 - c0, bottom - top, LIGHT) + px(c0, top, c1 - c0, 2, MIDC));
    for (r = top + 5, k = 0; r < bottom; r += 4, k++) {
      o.push(px(c0, r, c1 - c0, 1, MIDC));
      for (c = c0 + (k % 2 ? 5 : 0); c < c1; c += 10) if (c > c0) o.push(px(c, r - 3, 1, 3, MIDC));
    }
    for (c = c0 + (k % 2 ? 5 : 0); c < c1; c += 10) if (c > c0 && r - 3 < bottom) o.push(px(c, r - 3, 1, bottom - (r - 3), MIDC));
  }
  // ─── Hero bridge ───────────────────────────────────────────────────────
  // The home page's picture of what the playbook is, kept to four things:
  // two brick sides, the three kit blocks between them, an RDM professional
  // on the middle block, and a flag on the far side. The sides, the arch and
  // the figure are named in the page itself (index.html), so the words are
  // real text; the walls go well below the arch, leaving room under it for
  // its name.
  // 174 × 72 art pixels; the page scales it to fit.
  function heroBridge() {
    var SIDE = 58, COLS = 2 * SIDE + SPAN, ROWS = 72, G = 30, o = [];
    var top = Math.max.apply(null, RISES);
    o.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + COLS + ' ' + ROWS + '" shape-rendering="crispEdges" aria-hidden="true" focusable="false">');
    wall(o, 0, SIDE, G, ROWS); wall(o, SIDE + SPAN, COLS, G, ROWS);     // the two sides, in brick
    o.push(kitArch(SIDE, G));                                           // the playbook: modules, games, talking points
    o.push(sprite('runner', COLS / 2 - 8, G - top - 14, 16));           // an RDM professional, at the top of the arch
    o.push(sprite('flag', SIDE + SPAN + 20, G - 23, 24));               // FAIR practice, on the far side
    o.push('</svg>');
    return o.join('');
  }

  // ─── Footer bridge ─────────────────────────────────────────────────────
  // A bridge over a sea of data. The brick bridge runs on arches from one
  // edge of the window to the other. Under it the footer's navy is a sea: a
  // line of small waves, and data pixels drifting below, thick near the
  // surface and thinning with depth. Nothing on the bridge, no boats, no words.
  // 1200 × 60 art pixels drawn at 2 screen px each (2400 × 120), centred and
  // cropped by the page, so the sea reaches both edges of all but the very
  // widest windows (there the footer's plain navy carries on).
  function bridge() {
    var COLS = 1200, ROWS = 60, P = 2, o = [];
    var G = 6;                        // row of the deck
    var SEA = 38;                     // row of the sea's surface
    var FULL = 36, CROWN = 3;         // rows of stone under the deck: at a pier, and at the top of an arch
    var ARCH = 54, PIER = 11;         // an arch and a pier, repeating from edge to edge
    var SHIFT = Math.floor((COLS - ARCH) / 2) % (ARCH + PIER);   // puts an arch dead centre
    var INK = 'var(--ink, #023452)', LIGHT = 'var(--light, #9bcbdd)', MIDC = 'var(--p1, #037eab)', TINT = 'var(--tint, #e6f2f7)', ACCENT = 'var(--accent, #f47d20)';
    var seed = 7, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };   // the same sea on every page
    var c, r, k;
    o.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + COLS + ' ' + ROWS + '" width="' + (COLS * P) + '" height="' + (ROWS * P) + '" shape-rendering="crispEdges" aria-hidden="true" focusable="false">');
    // brickwork as a repeating tile: courses three rows high, joints shifted on every other course
    o.push('<defs><pattern id="footer-brick" width="8" height="6" patternUnits="userSpaceOnUse">' +
      px(0, 0, 8, 6, LIGHT) + px(0, 2, 8, 1, MIDC) + px(0, 5, 8, 1, MIDC) + px(0, 0, 1, 2, MIDC) + px(4, 3, 1, 2, MIDC) + '</pattern></defs>');

    // the sea: navy, with a rippling surface up to two rows high
    o.push(px(0, SEA, COLS, ROWS - SEA, INK));
    for (c = 0; c < COLS; c += 4) {
      var lift = Math.round(1 + Math.sin(c / 9) + 0.6 * Math.sin(c / 3.7 + 1));
      o.push(px(c, SEA - lift, 4, lift + 1, INK) + px(c, SEA - lift, 4, 1, c % 16 < 8 ? MIDC : LIGHT));
    }
    // data pixels in the water: many just under the surface, fewer further down
    for (k = 0, r = SEA + 2; r < ROWS - 1; r += 2, k++) {
      var chance = 0.3 * Math.pow(1 - k / 11, 2);
      for (c = 0; c < COLS; c += 2) {
        if (rnd() > chance) continue;
        var pick = rnd();
        o.push(px(c, r, 2, 2, pick < 0.04 ? ACCENT : pick < 0.5 ? MIDC : pick < 0.85 ? LIGHT : TINT, pick < 0.04 ? 1 : 0.85));
      }
    }

    // the bridge: how many rows of stone hang under the deck at a column
    function depth(col) {
      var x = (((col - SHIFT) % (ARCH + PIER)) + ARCH + PIER) % (ARCH + PIER);
      if (x >= ARCH) return FULL;                                    // a pier
      var t = (x - ARCH / 2) / (ARCH / 2);
      return CROWN + Math.round((FULL - CROWN) * (1 - Math.sqrt(1 - t * t)));
    }
    o.push(px(0, G - 4, COLS, 1, LIGHT));                                        // railing: a top rail…
    for (c = 0; c < COLS; c += 4) o.push(px(c, G - 3, 1, 3, LIGHT));             // …and a post every fourth column
    o.push(px(0, G, COLS, 2, ACCENT));                                           // deck: the orange line
    for (c = 0; c < COLS; c = k) {                                               // stone: one brick-filled strip per run of equal depth
      for (k = c + 1; k < COLS && depth(k) === depth(c); k++);
      o.push(px(c, G + 2, k - c, depth(c), 'url(#footer-brick)'));
    }

    o.push('</svg>');
    return o.join('');
  }

  function hydrate(scope) {
    (scope || root.document).querySelectorAll('[data-pixel-icon]').forEach(function (el) {
      if (!el.firstChild) el.innerHTML = svg(el.getAttribute('data-pixel-icon'));
    });
    (scope || root.document).querySelectorAll('[data-pixel-hero-bridge]').forEach(function (el) {
      if (!el.firstChild) el.innerHTML = heroBridge();
    });
    (scope || root.document).querySelectorAll('[data-pixel-bridge]').forEach(function (el) {
      if (!el.firstChild) el.innerHTML = bridge();
    });
  }

  var api = { svg: svg, bridge: bridge, heroBridge: heroBridge, names: Object.keys(ICONS), icons: ICONS, hydrate: hydrate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    root.PixelIcons = api;
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', function () { hydrate(); });
    else hydrate();
  }
})(typeof window !== 'undefined' ? window : this);
