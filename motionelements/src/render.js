// usage: node render.js <html> <out.mp4> [fps] [mode=video|preview]
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const path = require('path');
(async () => {
  const [html, out, fpsArg, mode] = process.argv.slice(2); const fps = +fpsArg || 30; const T = 15;
  const b = await chromium.launch({ args: ['--disable-gpu-vsync'] }); const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
  await pg.goto('file://' + path.resolve(html)); await pg.waitForFunction(() => window.renderFrame);
  const grab = async t => { const d = await pg.evaluate(t => { renderFrame(t); return document.querySelector('canvas').toDataURL('image/jpeg', 0.97); }, t); return Buffer.from(d.split(',')[1], 'base64'); };
  if (mode === 'preview') { const fs = require('fs'); for (const t of [0, 3.75, 7.5, 11.25]) fs.writeFileSync(out.replace('.jpg', `_${t}.jpg`), await grab(t)); await b.close(); return; }
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-tune', 'grain', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = fps * T; const t0 = Date.now();
  for (let i = 0; i < n; i++) { const buf = await grab(i / fps); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (i % 90 === 0) console.log(path.basename(out), i, '/', n, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('DONE', out);
})();
