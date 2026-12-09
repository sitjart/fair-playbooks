// Check accessibility with axe.
//
// Runs axe (the automated accessibility checker behind many browser tools) on
// every page of the built site, against the WCAG 2.2 AA rules the site's
// accessibility statement promises (about/accessibility.html).
//
// For now it only reports: each problem is a warning, grouped by rule, with
// the pages it appears on. Once the existing problems are fixed or understood,
// rules can be made to fail one at a time.
//
// Automated checks find roughly a third of accessibility problems. Passing
// them is not the same as being accessible; keyboard and screen-reader
// testing are still needed.
//
//   node scripts/check-a11y.mjs http://localhost:4000/fair-playbooks

import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { readdirSync, readFileSync } from 'node:fs';

const BASE = (process.argv[2] || 'http://localhost:4000/fair-playbooks').replace(/\/$/, '');
const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// Every built page, as its address on the local server
const pages = readdirSync('_site', { recursive: true })
  .filter((f) => f.endsWith('.html'))
  // A page that only forwards to another address (an old link kept working) has nothing to check
  .filter((f) => !/http-equiv="refresh"/i.test(readFileSync('_site/' + f, 'utf8')))
  .map((f) => '/' + f.replace(/index\.html$/, ''))
  .sort();
if (!pages.length) { console.error('No pages in _site – did the build run?'); process.exit(1); }

const browser = await chromium.launch();
// axe needs a page made from a browser context, not straight from the browser
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
const found = new Map(); // rule → { impact, help, url, pages: Set }

for (const path of pages) {
  await page.goto(BASE + path, { waitUntil: 'load' });
  // A slide page only shows one slide at a time, and axe skips what is hidden,
  // so go through the slides one by one and check each while it's showing
  const isDeck = await page.evaluate(() => !!(window.Reveal && Reveal.isReady && Reveal.isReady()));
  const total = isDeck ? await page.evaluate(() => { Reveal.configure({ transition: 'none' }); return Reveal.getTotalSlides(); }) : 1;
  for (let i = 0; i < total; i++) {
    let where = path;
    if (isDeck) {
      await page.evaluate(async (i) => {
        Reveal.slide(i);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      }, i);
      where = `${path}#/${i} (slide ${i + 1})`;
    }
    const result = await new AxeBuilder({ page }).withTags(RULES).analyze();
    for (const v of result.violations) {
      if (!found.has(v.id)) found.set(v.id, { impact: v.impact, help: v.help, url: v.helpUrl, pages: new Map(), elements: new Set() });
      found.get(v.id).pages.set(where, v.nodes.length);
      // Which elements: the CSS selector axe gives for each, so they can be found in the templates
      v.nodes.forEach((n) => found.get(v.id).elements.add(n.target.join(' ')));
    }
  }
}
await browser.close();

if (!found.size) {
  console.log(`No accessibility problems found by axe on ${pages.length} pages.`);
} else {
  const order = { critical: 0, serious: 1, moderate: 2, minor: 3 };
  const rules = [...found.entries()].sort((a, b) => order[a[1].impact] - order[b[1].impact]);
  console.log(`axe found ${rules.length} kind(s) of problem on ${pages.length} pages:\n`);
  for (const [id, r] of rules) {
    const where = [...r.pages.entries()].map(([p, n]) => `${p} (${n})`);
    console.log(`  WARN [${r.impact}] ${id}: ${r.help}`);
    console.log(`       ${r.url}`);
    console.log(`       on ${where.length} page(s) or slide(s): ${where.slice(0, 6).join(', ')}${where.length > 6 ? ', …' : ''}`);
    console.log(`       elements: ${[...r.elements].slice(0, 5).join('  |  ')}\n`);
  }
}
// Report only, for now: never fails the pull request
process.exit(0);
