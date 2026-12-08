// İstifadə:
//   node render.mjs <çıxış-qovluğu>            -> bütün kadrlar (30 fps, 15 san) f0000.jpg ...
//   node render.mjs <çıxış-qovluğu> 0 3 7.5    -> yalnız göstərilən saniyələr (yoxlama üçün PNG)
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const out = process.argv[2];
const picks = process.argv.slice(3).map(Number);
if (!out) { console.error('çıxış qovluğu lazımdır'); process.exit(1); }
mkdirSync(out, { recursive: true });

const FPS = 30, DUR = 15;
const here = path.dirname(new URL(import.meta.url).pathname);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(path.join(here, 'index.html')).href);
await page.evaluate(() => window.ready);

if (picks.length) {
  for (const t of picks) {
    await page.evaluate(t => window.render(t), t);
    await page.screenshot({ path: path.join(out, `t_${String(t).replace('.', '_')}.png`) });
  }
} else {
  const total = FPS * DUR;
  for (let i = 0; i < total; i++) {
    await page.evaluate(t => window.render(t), i / FPS);
    await page.screenshot({ path: path.join(out, `f${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 94 });
  }
}
await browser.close();
console.log('hazırdır');
