// Рендер макетів: PDF для друку (з вильотами 2 мм) і PNG 300 dpi для перегляду.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const SRC = __dirname, OUT = path.join(SRC, '..');
const MM = 96 / 25.4;                         // CSS px в 1 мм
const SIZES = { card: [94, 54], a5: [152, 214], laptop: [94, 104] }; // з вильотами
(async () => {
  const b = await chromium.launch();
  const files = fs.readdirSync(SRC).filter(f => f.endsWith('.html')).sort();
  for (const f of files) {
    const name = f.replace('.html', ''), kind = name.startsWith('laptop') ? 'laptop' : name.startsWith('card') ? 'card' : 'a5';
    const [w, h] = SIZES[kind];
    const dir = path.join(OUT, kind === 'a5' ? 'lystivky' : 'vizytky'); fs.mkdirSync(dir, { recursive: true });
    const p = await b.newPage({ viewport: { width: Math.round(w * MM), height: Math.round(h * MM) }, deviceScaleFactor: 300 / 96 });
    await p.goto('file://' + path.join(SRC, f), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
    await p.pdf({ path: path.join(dir, name + '.pdf'), width: w + 'mm', height: h + 'mm', printBackground: true, pageRanges: '' });
    const pages = await p.$$('.page');
    for (let i = 0; i < pages.length; i++) {
      const side = pages.length > 1 ? (kind === 'laptop' ? (i === 0 ? '-outside' : '-inside') : (i === 0 ? '-front' : '-back')) : '';
      await pages[i].screenshot({ path: path.join(dir, name + side + '.png') });
    }
    console.log(name, pages.length, 'page(s)');
    await p.close();
  }
  await b.close();
})();
