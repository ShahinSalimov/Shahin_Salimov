// Shared helpers: deterministic RNG, glow sprites, 4K canvas setup
const W = 3840, H = 2160, S = 2;          // design space 1920x1080, rendered x2
const T = window.LOOP_T || 15;             // loop length in seconds
const TAU = Math.PI * 2;
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function setup() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  c.style.width = '960px'; c.style.height = '540px';
  document.body.style.margin = 0; document.body.style.background = '#000';
  document.body.appendChild(c);
  const ctx = c.getContext('2d'); return { c, ctx };
}
const spriteCache = {};
function glow(r, g, b, size = 64, hard = 0.15) {
  const k = r + ',' + g + ',' + b + ',' + size + ',' + hard;
  if (spriteCache[k]) return spriteCache[k];
  const s = document.createElement('canvas'); s.width = s.height = size;
  const x = s.getContext('2d'); const gr = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, `rgba(255,255,255,1)`);
  gr.addColorStop(hard, `rgba(${r},${g},${b},0.9)`);
  gr.addColorStop(0.4, `rgba(${r},${g},${b},0.25)`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr; x.fillRect(0, 0, size, size);
  return spriteCache[k] = s;
}
function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) { return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)]; }
function frac(x) { return x - Math.floor(x); }
function vignette(ctx, strength = 0.75) {
  const g = ctx.createRadialGradient(960, 540, 300, 960, 540, 1150);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
}

// periodic (tileable) fBm value noise -> canvas; color(v) returns [r,g,b,a(0-255)]
function tileNoise(size, cells, oct, seed, color) {
  const r = rng(seed), val = new Float32Array(size * size); let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) {
    const n = cells << o, g = new Float32Array(n * n); for (let i = 0; i < n * n; i++) g[i] = r();
    for (let yy = 0; yy < size; yy++) for (let xx = 0; xx < size; xx++) {
      const fx = xx / size * n, fy = yy / size * n, ix = Math.floor(fx), iy = Math.floor(fy), ux = fx - ix, uy = fy - iy;
      const sx = ux * ux * (3 - 2 * ux), sy = uy * uy * (3 - 2 * uy), i0 = iy % n, i1 = (iy + 1) % n, j0 = ix % n, j1 = (ix + 1) % n;
      val[yy * size + xx] += amp * lerp(lerp(g[i0 * n + j0], g[i0 * n + j1], sx), lerp(g[i1 * n + j0], g[i1 * n + j1], sx), sy);
    }
    tot += amp; amp *= 0.5;
  }
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); const im = x.createImageData(size, size);
  for (let i = 0; i < size * size; i++) { const v = val[i] / tot; const col = color ? color(v) : [255, 255, 255, v * 255]; im.data.set(col.map(Math.round), i * 4); }
  x.putImageData(im, 0, 0); return c;
}
// draw a tileable canvas as pattern, scaled, offset (design units)
function drawTile(ctx, tile, scale, ox, oy, alpha = 1, comp = 'lighter', rect = [0, 0, 1920, 1080]) {
  const p = ctx.createPattern(tile, 'repeat'); p.setTransform(new DOMMatrix([scale, 0, 0, scale, ox, oy]));
  ctx.save(); ctx.globalCompositeOperation = comp; ctx.globalAlpha = alpha; ctx.fillStyle = p; ctx.fillRect(...rect); ctx.restore();
}
// subtle film grain (kills gradient banding after compression)
let _grainC;
function grain(ctx, t, amt = 0.05) {
  if (!_grainC) { const s = 256; _grainC = document.createElement('canvas'); _grainC.width = _grainC.height = s; const x = _grainC.getContext('2d'); const im = x.createImageData(s, s); const r = rng(99);
    for (let i = 0; i < s * s; i++) { const v = r() * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0); }
  const r = rng(Math.round(t * 30) * 7 + 1); const pat = ctx.createPattern(_grainC, 'repeat'); pat.setTransform(new DOMMatrix([1, 0, 0, 1, Math.floor(r() * 256), Math.floor(r() * 256)]));
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = amt; ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); ctx.restore();
}
