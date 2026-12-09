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
    // Play: a screen with a play arrow (Present live)
    play: [
      '................',
      '.kkkkkkkkkkkkkk.',
      '.kwwwwwwwwwwwwk.',
      '.kwwwwbwwwwwwwk.',
      '.kwwwwbbwwwwwwk.',
      '.kwwwwbbbwwwwwk.',
      '.kwwwwbbbbwwwwk.',
      '.kwwwwbbbwwwwwk.',
      '.kwwwwbbwwwwwwk.',
      '.kwwwwbwwwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kkkkkkkkkkkkkk.',
      '.......kk.......',
      '.....kkkkkk.....',
      '................',
      '................'
    ],
    // Poster: a pinned sheet with a picture and a caption
    poster: [
      '................',
      '.......aa.......',
      '.......aa.......',
      '..kkkkkkkkkkkk..',
      '..kwwwwwwwwwwk..',
      '..kwbbbbbbbbwk..',
      '..kwbbbbbbabwk..',
      '..kwbbkbbbbbwk..',
      '..kwbkkkbbbbwk..',
      '..kwkkkkkbkbwk..',
      '..kwkkkkkkkkwk..',
      '..kwwwwwwwwwwk..',
      '..kwkkkkkkwwwk..',
      '..kwwwwwwwwwwk..',
      '..kkkkkkkkkkkk..',
      '................'
    ],
    // Code and repositories (module 05 and any module about sharing code).
    // Original drawings: not GitHub's logo or Octocat, which are its trademarks.
    // Code: angle brackets and a slash
    code: [
      '................',
      '................',
      '................',
      '.........a......',
      '....kk...a.kk...',
      '...kk...a...kk..',
      '..kk....a....kk.',
      '.kk.....a.....kk',
      '.kk....a......kk',
      '..kk...a.....kk.',
      '...kk..a....kk..',
      '....kka....kk...',
      '......a.........',
      '................',
      '................',
      '................'
    ],
    // A branch: work that splits off the main line and joins it again
    branch: [
      '................',
      '...aaa..........',
      '...aaa.....bbb..',
      '...aaa.....bbb..',
      '....k......bbb..',
      '....k.......k...',
      '....k.......k...',
      '....k......k....',
      '....k.....k.....',
      '....k....k......',
      '....k...k.......',
      '....k..k........',
      '...aaak.........',
      '...aaa..........',
      '...aaa..........',
      '................'
    ],
    // A release: a tag on one version
    release: [
      '................',
      '................',
      '.....kkkkkkkkk..',
      '....kaaaaaaaaak.',
      '...kaaaaaaaaaak.',
      '..kaawaaaaaaaak.',
      '.kaaaaaaaaaaaak.',
      '.kaaaaaaaaaaaak.',
      '..kaaaaaaaaaaak.',
      '...kaaaaaaaaaak.',
      '....kaaaaaaaaak.',
      '.....kkkkkkkkk..',
      '................',
      '................',
      '................',
      '................'
    ],
    // A licence: a document with a seal
    licence: [
      '................',
      '..kkkkkkkkkk....',
      '..kwwwwwwwwk....',
      '..kwkkkkkkwk....',
      '..kwwwwwwwwk....',
      '..kwkkkkkwwk....',
      '..kwwwwwwwwk....',
      '..kwkkkkkkwk....',
      '..kwwwwwwwwk....',
      '..kwkkkkwkaaak..',
      '..kwwwwwkaaaaak.',
      '..kwwwwwkaawaak.',
      '..kkkkkkkaaaaak.',
      '.........kaaak..',
      '.........bb.bb..',
      '................'
    ],
    // A README: an open book with a bookmark
    readme: [
      '................',
      '................',
      '.kkkkkk..kkkkkk.',
      '.kwwwwwkkwwwwwk.',
      '.kwkkkwkkwkkkwk.',
      '.kwwwwwkkwwwwwk.',
      '.kwkkkwkkwkkkwk.',
      '.kwwwwwkkwwwwwk.',
      '.kwkkwwkkwkkwwk.',
      '.kwwwwwkkwwwwwk.',
      '.kkkkkkkkkkkkkk.',
      '.bbbabbbbbbbbbb.',
      '....a...........',
      '................',
      '................',
      '................'
    ],
    // An archive: a release going into long-term storage
    archive: [
      '.......aa.......',
      '.......aa.......',
      '.......aa.......',
      '.....aaaaaa.....',
      '......aaaa......',
      '.......aa.......',
      '.kkkkkkkkkkkkkk.',
      '.kllllllllllllk.',
      '.kkkkkkkkkkkkkk.',
      '..kbbbbbbbbbbk..',
      '..kbbbkkkkbbbk..',
      '..kbbbbbbbbbbk..',
      '..kbbbbbbbbbbk..',
      '..kkkkkkkkkkkk..',
      '................',
      '................'
    ],
    // A citation: quotation marks
    citation: [
      '................',
      '................',
      '................',
      '................',
      '..kkkk...kkkk...',
      '..kaak...kaak...',
      '..kaak...kaak...',
      '..kkkk...kkkk...',
      '....kk.....kk...',
      '...kk.....kk....',
      '..kk.....kk.....',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    // A terminal: a window with a prompt
    terminal: [
      '................',
      '................',
      '.kkkkkkkkkkkkkk.',
      '.kbwbwbbbbbbbbk.',
      '.kkkkkkkkkkkkkk.',
      '.kkkkkkkkkkkkkk.',
      '.kklkkkkkkkkkkk.',
      '.kkklkkkkkkkkkk.',
      '.kkkklkkkkkkkkk.',
      '.kkklkkkkkkkkkk.',
      '.kklkkkaaaakkkk.',
      '.kkkkkkkkkkkkkk.',
      '................',
      '................',
      '................',
      '................'
    ],
    // A container: the software environment packed up to travel
    container: [
      '................',
      '...kkkkkkkkk....',
      '...kakakakak....',
      '...kkkkkkkkk....',
      '.kkkkkkkkkkkkkk.',
      '.kbkbkbkbkbkbkk.',
      '.kbkbkbkbkbkbkk.',
      '.kbkbkbkbkbkbkk.',
      '.kbkbkbkbkbkbkk.',
      '.kbkbkbkbkbkbkk.',
      '.kbkbkbkbkbkbkk.',
      '.kkkkkkkkkkkkkk.',
      '..k..........k..',
      '................',
      '................',
      '................'
    ],
    // A test: a box ticked
    test: [
      '................',
      '................',
      '.kkkkkkkkkkkkkk.',
      '.kwwwwwwwwwwwwk.',
      '.kwwwwwwwwwwaak.',
      '.kwwwwwwwwwaawk.',
      '.kwwwwwwwwaawwk.',
      '.kwaawwwwaawwwk.',
      '.kwwaawwaawwwwk.',
      '.kwwwaaaawwwwwk.',
      '.kwwwwaawwwwwwk.',
      '.kwwwwwwwwwwwwk.',
      '.kkkkkkkkkkkkkk.',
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

  // One rectangle of the footer drawing, in art pixels
  function px(c, r, w, h, fill, opacity) {
    return '<rect x="' + c + '" y="' + r + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (opacity ? ' opacity="' + opacity + '"' : '') + '/>';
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
    (scope || root.document).querySelectorAll('[data-pixel-bridge]').forEach(function (el) {
      if (!el.firstChild) el.innerHTML = bridge();
    });
  }

  var api = { svg: svg, bridge: bridge, names: Object.keys(ICONS), icons: ICONS, hydrate: hydrate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else {
    root.PixelIcons = api;
    if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', function () { hydrate(); });
    else hydrate();
  }
})(typeof window !== 'undefined' ? window : this);
