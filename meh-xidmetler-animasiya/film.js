// THE FILM — MEH-İnşaat: 7 xidmət sahəsi. Every frame is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, SERVICES, BEAT, T } = S;
  const { clamp, ease, pulse } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const CX = SAFE.x + SAFE.w / 2; // content column centre (clear of the right-hand buttons)
  const INK = '#24262D', CREAM = '#F6F2E9', GOLD = '#B8913F', GOLD2 = '#9A7629', WHITE = '#FFFFFF', MUTED = '#6E7079';
  const FONT = 'Montserrat';
  const lin = (t, a, b) => clamp((t - a) / (b - a));
  let LOGO = null;

  const txt = (ctx, s, x, y, o = {}) => G.text(ctx, s, x, y, { fam: FONT, weight: 800, color: INK, align: 'center', boil: 0, ...o });
  const fit = (ctx, s, max, size, weight = 800) => { while (size > 30 && G.measure(ctx, s, size, FONT, weight) > max) size -= 2; return size; };

  // ---------- gold line art, drawn on stroke by stroke ----------
  const circ = (cx, cy, r, n = 48, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const wave = (x0, n, ph) => Array.from({ length: n }, (_, i) => [x0 + 0.06 * Math.sin(i + ph), 0.1 + i * 0.06]);
  const ICONS = {
    tikinti: [[[-.8, .85], [.85, .85]], [[-.6, .85], [-.6, -.1], [-.15, -.1], [-.15, .85]], [[-.15, .85], [-.15, -.45], [.35, -.45], [.35, .85]],
      [[.55, .85], [.55, -.9]], [[.2, -.75], [.95, -.75]], [[.85, -.75], [.85, -.35]], [[-.45, .1], [-.3, .1]], [[-.45, .35], [-.3, .35]], [[0, -.25], [.2, -.25]], [[0, .05], [.2, .05]], [[0, .35], [.2, .35]]],
    temir: [[[-.75, -.75], [.55, -.75], [.55, -.3], [-.75, -.3], [-.75, -.75]], [[.55, -.52], [.8, -.52], [.8, .05], [0, .05], [0, .35]], [[-.08, .35], [.08, .35], [.08, .9], [-.08, .9], [-.08, .35]]],
    havalandirma: [circ(0, 0, .85), circ(0, 0, .12),
      [[0, -.12], [-.2, -.5], [0, -.72], [.15, -.45], [0, -.12]], [[.12, 0], [.5, -.2], [.72, 0], [.45, .15], [.12, 0]], [[0, .12], [.2, .5], [0, .72], [-.15, .45], [0, .12]], [[-.12, 0], [-.5, .2], [-.72, 0], [-.45, -.15], [-.12, 0]]],
    kondisioner: [[[-.9, -.7], [.9, -.7], [.9, -.05], [-.9, -.05], [-.9, -.7]], [[-.7, -.25], [.7, -.25]], [[.55, -.52], [.7, -.52]], wave(-.5, 13, 0), wave(0, 13, 1), wave(.5, 13, 2)],
    elektrik: [circ(0, 0, .88), [[.12, -.65], [-.32, .08], [.02, .08], [-.12, .65], [.34, -.1], [0, -.1], [.12, -.65]]],
    taxta: [[[-.9, -.1], [.9, -.55], [.9, .05], [-.9, .5], [-.9, -.1]], [[-.6, .1], [.2, -.12]], [[-.3, .25], [.6, 0]], circ(.35, -.22, .07, 16), [[-.2, .95], [.55, .35], [.75, .6], [.05, .95]]],
    isiq: [[[-.1, .95], [-.1, -.7]], [[-.4, .95], [.2, .95]], [[-.1, -.7], [.15, -.85], [.55, -.85]], [[.4, -.85], [.7, -.85], [.75, -.72], [.35, -.72], [.4, -.85]], [[.38, -.62], [.15, .1]], [[.72, -.62], [.95, .1]]],
    // the intro: a skyline in the spirit of the logo
    skyline: [[[-1, .9], [1, .9]], [[-.8, .9], [-.8, -.1], [-.4, -.35], [-.4, .9]], [[-.4, .9], [-.4, -.75], [.15, -.95], [.15, .9]], [[.15, .9], [.15, -.3], [.55, -.55], [.55, .9]], [[.55, .9], [.55, .05], [.85, -.15], [.85, .9]],
      [[-.62, .1], [-.62, .7]], [[-.2, -.5], [-.2, .7]], [[-.05, -.55], [-.05, .7]], [[.35, -.2], [.35, .7]], [[.7, .1], [.7, .7]], [[-1, -.2], [1, -.2]], [[-1, .4], [1, .4]]],
  };
  function drawIcon(ctx, name, cx, cy, s, p, { color = GOLD, lw = 10, alpha = 1 } = {}) {
    const paths = ICONS[name];
    ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(cx, cy); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    paths.forEach((pts, i) => {
      const pp = clamp(p * 1.4 - (i * 0.4) / paths.length); if (pp <= 0) return;
      let L = 0; for (let j = 1; j < pts.length; j++) L += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]) * s;
      ctx.setLineDash([L * ease.outCubic(pp), L + 10]);
      ctx.beginPath(); pts.forEach((q, j) => (j ? ctx.lineTo(q[0] * s, q[1] * s) : ctx.moveTo(q[0] * s, q[1] * s))); ctx.stroke();
    });
    ctx.restore();
  }

  // ---------- background: navy blueprint ----------
  function background(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FBF8F2'); g.addColorStop(1, '#EFE8DA');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const r = ctx.createRadialGradient(CX, 760, 40, CX, 760, 1100); r.addColorStop(0, 'rgba(255,255,255,0.7)'); r.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
    const step = 90, off = (t * 12) % step;
    ctx.strokeStyle = 'rgba(184,145,63,0.13)'; ctx.lineWidth = 1.5;
    for (let x = -step + off; x < W + step; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = -step + off; y < H + step; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let i = 0; i < 36; i++) {
      const px = U.hash(i, 1) * W, py = ((U.hash(i, 2) * H - t * (18 + U.hash(i, 3) * 30)) % H + H) % H;
      ctx.fillStyle = `rgba(184,145,63,${0.12 + 0.1 * Math.sin(t * 2 + i)})`; ctx.beginPath(); ctx.arc(px, py, 1.5 + (i % 3), 0, 7); ctx.fill();
    }
  }

  function logo(ctx, x, y, R, alpha = 1, glow = 0) {
    if (!LOGO || R <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha;
    if (glow > 0) { ctx.shadowColor = 'rgba(184,145,63,0.45)'; ctx.shadowBlur = 80 * glow; }
    ctx.drawImage(LOGO, x - R, y - R, 2 * R, 2 * R); ctx.restore();
  }
  function shine(ctx, x, y, R, p) {
    if (p <= 0 || p >= 1) return;
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.clip();
    const sx = x - R * 1.4 + p * R * 2.8, gg = ctx.createLinearGradient(sx - 110, 0, sx + 110, 0);
    gg.addColorStop(0, 'rgba(255,240,200,0)'); gg.addColorStop(0.5, 'rgba(255,240,200,0.4)'); gg.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = gg; ctx.fillRect(x - R, y - R, 2 * R, 2 * R); ctx.restore();
  }
  const flash = (ctx, t, t0, k = 0.55, col = '232,205,140') => { if (t < t0) return; const a = k * Math.exp(-(t - t0) * 12); if (a > 0.01) { ctx.fillStyle = `rgba(${col},${a})`; ctx.fillRect(0, 0, W, H); } };

  // ---------- intro: skyline draws itself, the logo lands on the downbeat ----------
  function intro(ctx, t) {
    const pre = t < ev.logo;
    const drawP = lin(t, ev.lineStart, ev.logo - 0.1);
    drawIcon(ctx, 'skyline', CX, 760, 330, drawP, { lw: 6, alpha: pre ? 1 : 0.15, color: GOLD });
    if (pre) {
      const a = ease.outCubic(lin(t, 0.6, 1.2));
      txt(ctx, 'Hər böyük iş bir xətlə başlayır', CX, 1250, { size: fit(ctx, 'Hər böyük iş bir xətlə başlayır', SAFE.w - 60, 44, 500), weight: 500, color: MUTED, alpha: a });
      return;
    }
    const lp = ease.outBack(lin(t, ev.logo, ev.logo + 0.35), 2);
    logo(ctx, CX, 700, 230 * lp, 1, lp);
    shine(ctx, CX, 700, 230, lin(t, ev.logo + 0.5, ev.logo + 1.2));
    const a1 = ease.outCubic(lin(t, ev.logo + 0.15, ev.logo + 0.5));
    txt(ctx, 'MEH-İNŞAAT MMC', CX, 1035 + (1 - a1) * 30, { size: fit(ctx, 'MEH-İNŞAAT MMC', SAFE.w - 40, 76), color: GOLD2, alpha: a1 });
    flash(ctx, t, ev.logo, 0.6);
  }

  // ---------- usta: navy coveralls, gold reflective bands, white hard hat ----------
  const baseHW = Ch.headwear;
  Ch.headwear = (ctx, st, seed = 1) => {
    if (st.headwear !== 'hardhat') return baseHW(ctx, st, seed);
    G.shape(ctx, [[-70, -34], [-66, -76], [-40, -104], [0, -112], [40, -104], [66, -76], [70, -34]], { fill: '#FAFAF7', lw: 4, seed: seed + 300 });
    G.shape(ctx, [[-86, -38], [86, -38], [86, -26], [-86, -26]], { fill: '#EDEDE8', lw: 4, seed: seed + 301 });
    G.line(ctx, [[0, -110], [0, -40]], { lw: 3, color: 'rgba(0,0,0,0.18)', seed: seed + 302 });
  };
  const USTA = [
    { skin: Ch.SKIN_TONES[2], hair: '#2B211C', hairStyle: 'short', facialHair: 'trimmed', outfit: 'shirt', shirt: '#22305E', collar: '#22305E', trim: GOLD, bottoms: 'pants', shorts: '#1C2850', sleeves: 'long', build: 'broad', headwear: 'hardhat', shoes: '#3A2E25' },
    { skin: Ch.SKIN_TONES[1], hair: '#3A2A20', hairStyle: 'buzz', facialHair: 'stubble', outfit: 'shirt', shirt: '#22305E', collar: '#22305E', trim: GOLD, bottoms: 'pants', shorts: '#1C2850', sleeves: 'long', build: 'regular', headwear: 'hardhat', shoes: '#3A2E25' },
  ];
  const GEST = ['point', 'thumbsUp', 'pointUp', 'point', 'thumbsUp', 'akimbo', 'pointUp'];
  function usta(ctx, t, s) {
    const t0 = s.t + BEAT; const p = ease.outBack(lin(t, t0, t0 + 0.3), 2); if (p <= 0) return;
    const left = s.i % 2 === 0, x = left ? 140 : 850, y = 965;
    const hop = 10 * Math.abs(Math.sin(Math.PI * S.clock.phase(t)));
    Ch.person(ctx, { x, y: y - (t > t0 + 0.3 ? hop : 0), pose: 'stand', s: 0.74 * p, style: USTA[s.i % 2], gesture: GEST[s.i], look: left ? 0.8 : -0.8, eyes: 'happy', mouth: 'smile', facing: left ? 1 : -1 });
    // reflective bands on the legs
    ctx.save(); ctx.globalAlpha = clamp(p); ctx.fillStyle = '#E3C36E';
    for (const dx of [-22, 22]) ctx.fillRect(x + dx * 0.74 * p - 14 * p, y - 40 * p, 28 * p, 7 * p);
    ctx.restore();
  }

  // ---------- one service: 2 bars ----------
  function header(ctx) {
    logo(ctx, CX - 150, SAFE.y + 52, 38);
    G.text(ctx, 'MEH-İNŞAAT', CX - 100, SAFE.y + 64, { fam: FONT, weight: 800, size: 30, color: GOLD2, boil: 0 });
  }
  function service(ctx, t, s) {
    const lt = t - s.t;
    header(ctx);
    // number
    txt(ctx, `${String(s.i + 1).padStart(2, '0')} / 07`, CX, 400, { size: 34, weight: 500, color: GOLD, alpha: ease.outCubic(lin(lt, 0, 0.25)) });
    // medallion + icon
    const cp = ease.outBack(lin(lt, 0, 0.3), 2.2), R = 230 * cp, cy = 700;
    ctx.save(); ctx.beginPath(); ctx.arc(CX, cy, Math.max(0, R), 0, 7);
    const rg = ctx.createRadialGradient(CX, cy - 60, 20, CX, cy, R + 1); rg.addColorStop(0, '#FFFFFF'); rg.addColorStop(1, '#F3ECDD');
    ctx.fillStyle = rg; ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(184,145,63,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(CX, cy, R + 22 + 6 * pulse(t, s.t, 4), 0, 7); ctx.stroke(); ctx.restore();
    usta(ctx, t, s);
    drawIcon(ctx, s.key, CX, cy, 165, lin(lt, 0.05, 1.3), { lw: 11, color: GOLD });
    // title on the downbeat
    const tp = ease.outBack(lin(lt, 0, 0.22), 1.6), size = fit(ctx, s.name, SAFE.w - 40, 92);
    ctx.save(); ctx.translate(CX, 1060); ctx.scale(0.7 + 0.3 * tp, 0.7 + 0.3 * tp);
    txt(ctx, s.name, 0, 0, { size, color: INK, alpha: clamp(tp) }); ctx.restore();
    ctx.save(); ctx.fillStyle = GOLD; const lw = 260 * ease.outCubic(lin(lt, 0.1, 0.5)); ctx.fillRect(CX - lw / 2, 1092, lw, 4); ctx.restore();
    // three bullets, one per beat, each a marimba note
    s.items.forEach((it, k) => {
      const p = ease.outBack(lin(t, s.itemT[k], s.itemT[k] + 0.25), 2);
      if (p <= 0) return;
      const y = 1165 + k * 70, sz = fit(ctx, it, SAFE.w - 120, 42, 500), w = G.measure(ctx, it, sz, FONT, 500);
      ctx.save(); ctx.globalAlpha = clamp(p); ctx.translate(CX, y); ctx.scale(0.85 + 0.15 * p, 0.85 + 0.15 * p);
      ctx.fillStyle = GOLD; ctx.save(); ctx.translate(-w / 2 - 28, -14); ctx.rotate(Math.PI / 4); ctx.fillRect(-7, -7, 14, 14); ctx.restore();
      G.text(ctx, it, 0, 0, { fam: FONT, weight: 500, size: sz, color: INK, align: 'center', boil: 0 });
      ctx.restore();
    });
    // progress
    const pw = 54, gap = 10, x0 = CX - (7 * pw + 6 * gap) / 2;
    for (let k = 0; k < 7; k++) { ctx.fillStyle = k < s.i ? GOLD : k === s.i ? GOLD2 : 'rgba(36,38,45,0.15)'; ctx.fillRect(x0 + k * (pw + gap), 1478, k === s.i ? pw * ease.outCubic(lin(lt, 0, 0.4)) : pw, 6); }
    flash(ctx, t, s.t, 0.45);
  }

  // ---------- outro ----------
  function outro(ctx, t) {
    const lt = t - ev.outro;
    drawIcon(ctx, 'skyline', CX, 760, 330, 1, { lw: 6, alpha: 0.12, color: GOLD });
    const lp = ease.outBack(lin(lt, 0, 0.4), 2);
    logo(ctx, CX, 600, 220 * lp, 1, lp);
    shine(ctx, CX, 600, 220, lin(lt, 0.5, 1.2));
    const a = ease.outCubic(lin(lt, 0.2, 0.6));
    txt(ctx, 'MEH-İNŞAAT MMC', CX, 915 + (1 - a) * 30, { size: fit(ctx, 'MEH-İNŞAAT MMC', SAFE.w - 40, 76), color: GOLD2, alpha: a });
    txt(ctx, 'Tikinti və təmir xidmətləri', CX, 975, { size: 34, weight: 500, color: INK, alpha: ease.outCubic(lin(lt, 0.45, 0.8)) });
    const a2 = ease.outCubic(lin(lt, 0.7, 1.1));
    const L1 = 'Tikinti · Təmir · Havalandırma · Kondisioner', L2 = 'Elektrik · Taxta işləri · İşıq dirəkləri';
    txt(ctx, L1, CX, 1050, { size: fit(ctx, L1, SAFE.w - 40, 28, 500), weight: 500, color: MUTED, alpha: a2 });
    txt(ctx, L2, CX, 1092, { size: fit(ctx, L2, SAFE.w - 40, 28, 500), weight: 500, color: MUTED, alpha: a2 });
    // phone on the next downbeat
    const pp = ease.outBack(lin(t, ev.phone, ev.phone + 0.3), 2);
    if (pp > 0) {
      ctx.save(); ctx.globalAlpha = clamp(pp);
      const bw = 640, bh = 170, by = 1200;
      ctx.fillStyle = 'rgba(184,145,63,0.10)'; ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(CX - bw / 2, by, bw, bh, 28); ctx.fill(); ctx.stroke(); ctx.restore();
      txt(ctx, 'Əlaqə və sifariş', CX, by + 55, { size: 32, weight: 500, color: INK, alpha: clamp(pp) });
      ctx.save(); ctx.translate(CX, by + 130); ctx.scale(0.8 + 0.2 * pp, 0.8 + 0.2 * pp);
      txt(ctx, S.PHONE, 0, 0, { size: fit(ctx, S.PHONE, bw - 60, 62), color: GOLD2, alpha: clamp(pp) }); ctx.restore();
    }
    flash(ctx, t, ev.outro, 0.7);
  }

  // ---------- subtitles = the voiceover script ----------
  function subtitle(ctx, t) {
    const l = S.VO.find((v) => t >= v.t && t < v.end); if (!l || l.hide) return;
    const a = Math.min(clamp((t - l.t) / 0.15), clamp((l.end - t) / 0.15));
    const size = fit(ctx, l.text, SAFE.w - 80, 38, 500), w = G.measure(ctx, l.text, size, FONT, 500), y = t >= ev.outro ? 1435 : 1395;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(36,38,45,0.86)';
    ctx.beginPath(); ctx.roundRect(CX - w / 2 - 26, y - size - 6, w + 52, size + 30, 16); ctx.fill(); ctx.restore();
    G.text(ctx, l.text, CX, y, { fam: FONT, weight: 500, size, color: WHITE, align: 'center', alpha: a, boil: 0 });
  }

  Studio.film({
    async init() { LOGO = (Studio.brand && Studio.brand.logoImg) || (await Studio.loadImage('assets/logo.png')); },
    draw(ctx, t) {
      background(ctx, t);
      if (t < S.SERVICES[0].t) intro(ctx, t);
      else if (t < ev.outro) { const s = SERVICES.find((q) => t >= q.t && t < q.end); service(ctx, t, s); }
      else outro(ctx, t);
      subtitle(ctx, t);
    },
    post: { paper: 0, vignette: 0.08, grain: 0.02 },
    fadeOut: 1.2,
  });
})();
