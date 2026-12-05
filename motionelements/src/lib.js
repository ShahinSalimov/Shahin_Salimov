// Shared helpers: deterministic RNG, glow sprites, 4K canvas setup
const W = 3840, H = 2160, S = 2;          // design space 1920x1080, rendered x2
const T = 15;                              // loop length in seconds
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
