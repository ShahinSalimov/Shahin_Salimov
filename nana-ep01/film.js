// NANA, Episode 1: The Red Scarf. Every frame is a pure function of t.
// Scenes are drawn on a 1920x1080 "stage"; a per-shot camera frames it for 16:9 or 9:16.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, clock, BEAT } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, VERT = W / H < 1;
  const slipT = ev.drop - 0.45, look2 = ev.drop + 1.2;

  // ---------- palette: grey world, one red ----------
  // warm sepia paper world after the master reference (nana-reference/master-reference.jpg)
  const INK = '#2A2520', SKIN = '#EBE0CE', HAIR = '#ABA397', SHAWL = '#4B4640', PATCH = '#8F877B', DRESS = '#5A534A',
    WALL = '#C2B39A', FLOOR = '#8A7A62', DARK = '#3F3830', SNOW = '#EDE5D6', CARD = '#A8987F', RED = '#C21F1F';
  const hatch = (c, gap = 8, angle = 0.8) => ({ color: c, gap, angle });

  // ---------- camera ----------
  function withCam(ctx, cam, fn) {
    const base = VERT ? H / 1080 : W / 1920;
    const k = base * (cam.z || 1);
    const vw = W / k, vh = H / k;
    const cx = VERT && cam.vx !== undefined ? cam.vx : cam.x;
    const fx = vw >= 1920 ? 960 : clamp(cx, vw / 2, 1920 - vw / 2);
    const fy = vh >= 1080 ? 540 : clamp(cam.y, vh / 2, 1080 - vh / 2);
    ctx.save();
    ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-fx, -fy);
    fn();
    ctx.restore();
  }
  const fill = (ctx, c, x = -50, y = -50, w = 2020, h = 1180) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const dot = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };

  function snowfall(ctx, t, n = 140, seed = 1, box = [0, 0, 1920, 1080], alpha = 0.85) {
    const [x0, y0, w, h] = box;
    ctx.save(); ctx.globalAlpha = alpha;
    for (let i = 0; i < n; i++) {
      const sp = 30 + U.hash(seed, i, 1) * 70;
      const y = y0 + ((U.hash(seed, i, 2) * (h + 40) + t * sp) % (h + 40)) - 20;
      const x = x0 + U.hash(seed, i, 3) * w + Math.sin(t * 0.7 + i) * 14;
      dot(ctx, x, y, 1.5 + U.hash(seed, i, 4) * 2.5, '#F4F2EE');
    }
    ctx.restore();
  }

  // ---------- NANA ----------
  // origin at the floor between her feet; pose 'sit' (with her chair) or 'stand'
  function nana(ctx, o) {
    const { x, y, s = 1, pose = 'sit', look = 0, lookY = 0, blink = false, tilt = 0, arms = 'knit',
      knit = 0, scarf = 0, ball = false, tremble = 0, walk = null, box = null, spoon = 0 } = o;
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    const sit = pose === 'sit';
    const bob = walk !== null ? -Math.abs(Math.sin(walk * Math.PI)) * 7 : 0;
    ctx.translate(0, bob);
    const SH = sit ? -440 : -560, headY = SH - 120, lapY = -200;
    const tr = tremble ? Math.sin(G.t * 60) * 3 * tremble : 0;

    if (sit && o.chair !== false) {
      G.rrect(ctx, -150, -580, 300, 400, 30, { fill: '#6F665C', seed: 401, hatch: hatch('rgba(0,0,0,0.18)', 9) });
      G.rrect(ctx, -190, -330, 46, 150, 14, { fill: '#655D54', seed: 402 });
      G.rrect(ctx, 144, -330, 46, 150, 14, { fill: '#655D54', seed: 403 });
      G.rrect(ctx, -175, -225, 350, 45, 12, { fill: '#5E564E', seed: 404 });
      G.line(ctx, [[-160, -180], [-165, 0]], { lw: 7, seed: 405 });
      G.line(ctx, [[160, -180], [165, 0]], { lw: 7, seed: 406 });
    }
    // dress
    if (sit) {
      G.poly(ctx, [[-95, -330], [95, -330], [132, lapY + 5], [142, -18], [-142, -18], [-132, lapY + 5]], { fill: DRESS, seed: 410, hatch: hatch('rgba(0,0,0,0.2)', 8) });
    } else {
      const sw = walk !== null ? Math.sin(walk * Math.PI) * 10 : 0;
      G.poly(ctx, [[-85, SH + 30], [85, SH + 30], [125 + sw, -18], [-125 + sw, -18]], { fill: DRESS, seed: 410, hatch: hatch('rgba(0,0,0,0.2)', 8) });
    }
    const hem = [];
    for (let i = 0; i <= 14; i++) hem.push([-138 + i * 19.7, -14 + (i % 2 ? 9 : 0)]);
    G.line(ctx, hem, { lw: 3, seed: 411 });
    const st = walk !== null ? Math.sin(walk * Math.PI) * 16 : 0;
    G.ellipse(ctx, -48 + st, -6, 34, 12, { fill: '#2F2C29', seed: 412, lw: 3 });
    G.ellipse(ctx, 48 - st, -6, 34, 12, { fill: '#2F2C29', seed: 413, lw: 3 });
    G.poly(ctx, [[-80, SH], [80, SH], [94, SH + 120], [-94, SH + 120]], { fill: DRESS, seed: 414 });

    let hl, hr;
    if (arms === 'knit') { hl = [-36 + tr, lapY - 38]; hr = [36 - tr, lapY - 38 + Math.sin(knit * Math.PI * 2) * 6]; }
    else if (arms === 'box') { hl = [-62, SH + 150]; hr = [62, SH + 150]; }
    else if (arms === 'wave') { hl = [-70, SH + 320]; hr = [150, SH - 90 + Math.sin(G.t * 6) * 15]; }
    else if (arms === 'eat') { hl = [-60, SH + 190]; hr = [40, lerp(SH + 190, SH + 60, spoon)]; }
    else { hl = [-72, SH + 320]; hr = [72, SH + 320]; }
    if (arms === 'knit' && scarf > 0) {
      G.rrect(ctx, -32, hl[1] - 6, 64, scarf, 6, { fill: RED, seed: 420, lw: 3, hatch: hatch('rgba(60,0,0,0.35)', 6, 0.35) });
    }
    // thick fuzzy charcoal shawl with cross-stitched patches
    const shawlPts = [[-30, SH - 28], [-112, SH + 4], [-124, SH + 138], [0, SH + 200], [124, SH + 138], [112, SH + 4], [30, SH - 28]];
    G.poly(ctx, shawlPts, { fill: SHAWL, seed: 430, hatch: hatch('rgba(0,0,0,0.28)', 5, -0.7) });
    for (let i = 0; i < 46; i++) { // fuzz along the edge
      const seg = i % 6, u = (i / 46 * 6) % 1, a = shawlPts[seg], b = shawlPts[seg + 1];
      const fx = lerp(a[0], b[0], u), fy = lerp(a[1], b[1], u), ang = U.hash(430, i) * 6.28;
      G.line(ctx, [[fx, fy], [fx + Math.cos(ang) * 7, fy + Math.sin(ang) * 7]], { lw: 1.6, color: '#2E2A26', seed: 600 + i, amp: 0.3 });
    }
    const patch = (px, py, pw, ph, sd) => {
      G.rrect(ctx, px, py, pw, ph, 3, { fill: PATCH, seed: sd, lw: 2.2, hatch: hatch('rgba(0,0,0,0.15)', 6, 0.6) });
      const n = 4;
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) / n;
        for (const [x0, y0, dx, dy] of [[px + u * pw, py, 0, 1], [px + u * pw, py + ph, 0, -1], [px, py + u * ph, 1, 0], [px + pw, py + u * ph, -1, 0]])
          G.line(ctx, [[x0 - dy * 3 - dx * 4, y0 - dx * 3 - dy * 4], [x0 + dy * 3 + dx * 4, y0 + dx * 3 + dy * 4]], { lw: 1.6, color: '#25211D', seed: sd + j * 7 + x0, amp: 0.2 });
      }
    };
    patch(-96, SH + 30, 42, 38, 431);
    patch(44, SH + 78, 40, 44, 432);
    patch(-30, SH + 132, 36, 32, 433);
    G.limb(ctx, [[-98, SH + 60], [-122, SH + 170], hl], { color: DRESS, lw: 28, seed: 470 });
    G.limb(ctx, [[98, SH + 60], [122, SH + 170], hr], { color: DRESS, lw: 28, seed: 471 });
    if (box) drawBox(ctx, -66, SH + 100, 132, 96, box);
    if (arms === 'knit') {
      const k = Math.sin(knit * Math.PI * 2) * 8;
      G.line(ctx, [hl, [hl[0] + 52 + k, hl[1] - 72]], { lw: 3.5, color: '#55504A', seed: 480 });
      G.line(ctx, [hr, [hr[0] - 52 - k, hr[1] - 72]], { lw: 3.5, color: '#55504A', seed: 481 });
    }
    if (arms === 'eat') G.line(ctx, [hr, [hr[0] + 6, hr[1] - 40]], { lw: 4, color: '#55504A', seed: 482 });
    for (const [h, sd] of [[hl, 485], [hr, 486]]) { // thin bony hands, long fingers curled over
      G.ellipse(ctx, h[0], h[1] - 4, 12, 18, { fill: SKIN, seed: sd, lw: 2.6 });
      for (let f = -1; f <= 1; f++) G.line(ctx, [[h[0] + f * 5, h[1] - 18], [h[0] + f * 5.5, h[1] + 2]], { lw: 1.2, color: '#6B5E50', seed: sd + 10 + f, amp: 0.2 });
    }
    if (ball) {
      G.line(ctx, [[0, hl[1] - 10], [60, lapY - 30], [96, lapY - 22]], { color: RED, lw: 2.5, seed: 487 });
      yarn(ctx, 96, lapY - 22, 22, 0);
    }
    G.rrect(ctx, -12, SH - 50, 24, 46, 6, { fill: SKIN, seed: 490, lw: 3 });
    ctx.save();
    ctx.translate(0, SH - 30); ctx.rotate(tilt); ctx.translate(0, -(SH - 30));
    head(ctx, headY, { look, lookY, blink, mood: o.mood });
    ctx.restore();
    ctx.restore();
  }

  // after the master reference: long narrow face, long nose, big ears, dot eyes ABOVE low round glasses,
  // sad raised brows, forehead wrinkles, gentle smile, middle-parted hair and a wild messy bun
  function head(ctx, hy, { look = 0, lookY = 0, blink = false, mood = 'smile' }) {
    const curl = (x, y, ang, len, turn, sd) => { // a wild curly strand
      const pts = []; let a = ang, px = x, py = y;
      for (let i = 0; i <= 8; i++) { pts.push([px, py]); a += turn; px += Math.cos(a) * len / 8; py += Math.sin(a) * len / 8; }
      G.line(ctx, pts, { lw: 1.5, color: '#3B3631', seed: sd, amp: 0.6, step: 6 });
    };
    // strands behind the head
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI * (0.05 + 0.9 * (i / 13)), r = 64 + U.hash(9, i) * 10;
      curl(Math.cos(a) * r * 0.9, hy - 40 + Math.sin(a) * r, a + (U.hash(10, i) - 0.5), 46 + U.hash(11, i) * 40, (U.hash(12, i) - 0.5) * 0.9, 700 + i);
    }
    // hair mass at the back, falling past the ears
    G.poly(ctx, [[-60, hy - 70], [-70, hy - 10], [-66, hy + 34], [-50, hy + 30], [50, hy + 30], [66, hy + 34], [70, hy - 10], [60, hy - 70], [0, hy - 104]], { fill: HAIR, seed: 501, hatch: hatch('rgba(0,0,0,0.25)', 5, 1.3) });
    // messy top bun
    G.ellipse(ctx, 0, hy - 128, 40, 28, { fill: HAIR, seed: 502, hatch: hatch('rgba(0,0,0,0.3)', 4, 0.4) });
    for (let i = 0; i < 4; i++) G.line(ctx, [[-30 + i * 6, hy - 130 + i * 3], [-8, hy - 150 + i * 2], [22 - i * 4, hy - 140 + i * 6], [34 - i * 6, hy - 118 + i * 2]], { lw: 1.4, color: '#4A443E', seed: 720 + i, amp: 0.5 });
    for (let i = 0; i < 9; i++) curl(-30 + i * 7.5, hy - 140 - U.hash(13, i) * 10, -Math.PI / 2 + (i - 4) * 0.32, 34 + U.hash(14, i) * 30, (U.hash(15, i) - 0.5) * 1.1, 730 + i);
    // long narrow face tapering to a small chin
    const face = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2, y = -Math.cos(a) * 98, k = y > 0 ? 1 - 0.5 * Math.pow(y / 98, 1.6) : 1 - 0.08 * Math.pow(-y / 98, 3);
      face.push([Math.sin(a) * 52 * k, hy + y]);
    }
    G.shape(ctx, face, { fill: SKIN, seed: 505, lw: 3 });
    // middle-parted hair swept down past the temples
    for (const sx of [-1, 1]) {
      G.poly(ctx, [[0, hy - 99], [sx * 30, hy - 96], [sx * 54, hy - 74], [sx * 62, hy - 34], [sx * 62, hy + 6], [sx * 52, hy + 2], [sx * 46, hy - 36], [sx * 32, hy - 70], [sx * 6, hy - 84]], { fill: HAIR, seed: 508 + (sx > 0), lw: 2.6, hatch: hatch('rgba(0,0,0,0.3)', 4, sx > 0 ? 1.1 : -1.1) });
    }
    // big ears
    for (const sx of [-1, 1]) {
      G.ellipse(ctx, sx * 60, hy + 10, 15, 24, { fill: SKIN, seed: 503 + (sx > 0), lw: 2.8 });
      G.line(ctx, [[sx * 57, hy - 2], [sx * 64, hy + 8], [sx * 58, hy + 22]], { lw: 1.6, color: '#6B5E50', seed: 506 + (sx > 0), amp: 0.3 });
    }
    // forehead wrinkles
    for (let i = 0; i < 3; i++) G.line(ctx, [[-24 + i * 3, hy - 66 + i * 8], [0, hy - 70 + i * 8], [24 - i * 3, hy - 66 + i * 8]], { lw: 1.4, color: '#7A6A58', seed: 740 + i, amp: 0.4 });
    // sad raised brows (inner ends up)
    G.line(ctx, [[-38, hy - 30], [-24, hy - 36], [-12, hy - 44]], { lw: 2.2, color: '#4A433C', seed: 520, amp: 0.3 });
    G.line(ctx, [[38, hy - 30], [24, hy - 36], [12, hy - 44]], { lw: 2.2, color: '#4A433C', seed: 521, amp: 0.3 });
    // tiny dot eyes above the glasses
    const ex = look * 5, ey = hy - 22 + lookY * 4;
    if (blink) {
      G.line(ctx, [[-24, ey], [-14, ey + 1]], { lw: 2.6, seed: 522 });
      G.line(ctx, [[14, ey + 1], [24, ey]], { lw: 2.6, seed: 523 });
    } else { dot(ctx, -19 + ex, ey, 4.2, INK); dot(ctx, 19 + ex, ey, 4.2, INK); }
    // long pointed nose
    G.line(ctx, [[-2, hy - 20], [-4, hy + 20], [-10, hy + 34], [-3, hy + 40], [5, hy + 36]], { lw: 2.4, color: '#3E3630', seed: 528, amp: 0.3, step: 8 });
    // large round thin-wire glasses sitting low on the nose, right lens cracked
    ctx.save(); ctx.strokeStyle = '#2F2A25'; ctx.lineWidth = 2.4;
    for (const cx of [-27, 27]) { ctx.beginPath(); ctx.arc(cx, hy + 12, 25, 0, Math.PI * 2); ctx.stroke(); }
    ctx.globalAlpha = 0.12; ctx.fillStyle = '#FFFFFF';
    for (const cx of [-27, 27]) { ctx.beginPath(); ctx.arc(cx, hy + 12, 24, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    G.line(ctx, [[-4, hy + 8], [0, hy + 5], [4, hy + 8]], { lw: 2, seed: 524, amp: 0.2 });
    G.line(ctx, [[-52, hy + 8], [-56, hy + 2]], { lw: 2, seed: 525, amp: 0.2 });
    G.line(ctx, [[52, hy + 8], [56, hy + 2]], { lw: 2, seed: 526, amp: 0.2 });
    G.line(ctx, [[34, hy - 11], [28, hy + 4], [38, hy + 12], [31, hy + 24], [36, hy + 35]], { lw: 1.3, color: '#2F2A25', seed: 527, amp: 0.2, step: 5 });
    G.line(ctx, [[28, hy + 4], [16, hy + 10]], { lw: 1.1, color: '#2F2A25', seed: 532, amp: 0.2 });
    G.line(ctx, [[38, hy + 12], [50, hy + 16]], { lw: 1.1, color: '#2F2A25', seed: 533, amp: 0.2 });
    // smile lines and the mouth
    G.line(ctx, [[-20, hy + 40], [-24, hy + 54]], { lw: 1.3, alpha: 0.55, seed: 530 });
    G.line(ctx, [[20, hy + 40], [24, hy + 54]], { lw: 1.3, alpha: 0.55, seed: 531 });
    if (mood === 'sad') G.line(ctx, [[-12, hy + 62], [0, hy + 58], [12, hy + 62]], { lw: 2.3, seed: 529, amp: 0.3 });
    else G.line(ctx, [[-15, hy + 56], [-6, hy + 61], [6, hy + 61], [15, hy + 55]], { lw: 2.3, seed: 529, amp: 0.3 });
    G.line(ctx, [[-6, hy + 80], [6, hy + 80]], { lw: 1.2, alpha: 0.4, seed: 534 });
  }

  function yarn(ctx, x, y, r, rot) {
    G.ellipse(ctx, x, y, r, r, { fill: RED, seed: 540, lw: 3, hatch: hatch('rgba(60,0,0,0.4)', 4, 0.5 + rot) });
    G.line(ctx, [[x - r * 0.7, y - r * 0.2], [x + r * 0.6, y + r * 0.5]], { lw: 1.5, color: '#7A1010', seed: 541 });
  }

  // a string-tied box with a red scarf corner; o = {open, string (0..1), stamp}
  function drawBox(ctx, x, y, w, h, o = {}) {
    G.rrect(ctx, x, y, w, h, 4, { fill: CARD, seed: 550, hatch: hatch('rgba(0,0,0,0.15)', 9) });
    if (o.open) { G.rrect(ctx, x + 8, y - 12, w - 16, 26, 4, { fill: RED, seed: 551, lw: 3, hatch: hatch('rgba(60,0,0,0.35)', 5, 0.3) }); return; }
    G.rrect(ctx, x - 4, y - 6, w + 8, 20, 3, { fill: '#A89F90', seed: 552 });
    G.poly(ctx, [[x + w * 0.62, y - 6], [x + w * 0.84, y - 6], [x + w * 0.78, y - 22]], { fill: RED, seed: 553, lw: 2.5 });
    const sp = o.string ?? 1;
    if (sp > 0) {
      G.line(ctx, [[x + w / 2, y - 6], [x + w / 2, y - 6 + (h + 6) * sp]], { lw: 2.5, color: '#5A544C', seed: 554 });
      G.line(ctx, [[x, y + h / 2], [x + w * sp, y + h / 2]], { lw: 2.5, color: '#5A544C', seed: 555 });
      if (sp >= 1) { G.ellipse(ctx, x + w / 2 - 10, y - 10, 10, 6, { lw: 2.5, seed: 556 }); G.ellipse(ctx, x + w / 2 + 10, y - 10, 10, 6, { lw: 2.5, seed: 557 }); }
    }
    if (o.stamp) {
      ctx.save(); ctx.globalAlpha = 0.7;
      G.line(ctx, [[x + 14, y + 16], [x + w - 14, y + h - 12]], { lw: 7, color: '#3A3632', seed: 558 });
      G.line(ctx, [[x + w - 14, y + 16], [x + 14, y + h - 12]], { lw: 7, color: '#3A3632', seed: 559 });
      ctx.restore();
    }
  }

  // ---------- the house interior ----------
  function room(ctx, t, o = {}) {
    fill(ctx, WALL);
    ctx.save(); ctx.strokeStyle = 'rgba(70,60,50,0.12)'; ctx.lineWidth = 6;
    for (let x = 40; x < 1920; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 820); ctx.stroke(); }
    ctx.restore();
    G.ellipse(ctx, 1000, 120, 70, 34, { fill: '#C9C2B6', seed: 600, lw: 2 });
    G.poly(ctx, [[-50, 820], [1970, 820], [1970, 1130], [-50, 1130]], { fill: FLOOR, seed: 601, hatch: hatch('rgba(0,0,0,0.12)', 10, 0.1) });
    for (let i = 0; i < 6; i++) G.line(ctx, [[-50, 850 + i * 45], [1970, 850 + i * 45]], { lw: 2, alpha: 0.4, seed: 602 + i });
    G.rrect(ctx, 560, 905, 760, 110, 10, { fill: '#9A9183', seed: 610, hatch: hatch('rgba(0,0,0,0.15)', 12, 1.57) });
    // stove
    G.rrect(ctx, 245, 160, 40, 420, 4, { fill: DARK, seed: 611 });
    G.rrect(ctx, 165, 560, 200, 270, 12, { fill: DARK, seed: 612, hatch: hatch('rgba(255,255,255,0.06)', 7) });
    const fl = 0.75 + 0.25 * U.noise1(t * 6, 3);
    G.rrect(ctx, 210, 690, 110, 70, 6, { fill: `rgb(${Math.round(200 + 40 * fl)},${Math.round(190 + 30 * fl)},${Math.round(160 + 20 * fl)})`, seed: 613 });
    const g = ctx.createRadialGradient(265, 725, 10, 265, 725, 420);
    g.addColorStop(0, `rgba(245,235,205,${0.35 * fl})`); g.addColorStop(1, 'rgba(245,235,205,0)');
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(-150, 300, 900, 900); ctx.restore();
    // window with snow
    G.rrect(ctx, 450, 220, 270, 300, 6, { fill: '#E2DED6', seed: 620 });
    ctx.save(); ctx.beginPath(); ctx.rect(470, 240, 230, 260); ctx.clip();
    fill(ctx, o.night ? '#3E4048' : '#6F7176', 470, 240, 230, 260);
    G.poly(ctx, [[460, 440], [720, 410], [720, 520], [460, 520]], { fill: SNOW, seed: 621, lw: 2 });
    snowfall(ctx, t, 30, 7, [470, 240, 230, 260]);
    ctx.restore();
    G.line(ctx, [[585, 240], [585, 500]], { lw: 6, seed: 622 });
    G.line(ctx, [[470, 370], [700, 370]], { lw: 6, seed: 623 });
    // three photos with smudged faces
    [[1060, 230], [1190, 255], [1320, 230]].forEach(([px, py], i) => {
      G.rrect(ctx, px, py, 100, 124, 4, { fill: '#6B6157', seed: 630 + i });
      G.rrect(ctx, px + 12, py + 12, 76, 100, 2, { fill: '#D6D0C3', seed: 640 + i, lw: 2 });
      G.ellipse(ctx, px + 50, py + 50, 18, 22, { fill: '#BDB6A9', seed: 650 + i, lw: 2 });
      G.rrect(ctx, px + 28, py + 74, 44, 38, 10, { fill: '#BDB6A9', seed: 655 + i, lw: 2 });
      ctx.save(); ctx.globalAlpha = 0.55;
      for (let k = 0; k < 5; k++) G.line(ctx, [[px + 32, py + 38 + k * 6], [px + 68, py + 42 + k * 5]], { lw: 3, color: '#8E877C', seed: 660 + i * 5 + k });
      ctx.restore();
    });
    // clock, pendulum on the beat
    const ph = clock.beatPos(t) * Math.PI;
    G.rrect(ctx, 1505, 300, 72, 170, 8, { fill: '#6B6157', seed: 670 });
    const ang = Math.sin(ph) * 0.35;
    G.line(ctx, [[1541, 312], [1541 + Math.sin(ang) * 120, 312 + Math.cos(ang) * 120]], { lw: 3, seed: 671 });
    dot(ctx, 1541 + Math.sin(ang) * 120, 312 + Math.cos(ang) * 120, 12, '#8E877C');
    G.ellipse(ctx, 1541, 260, 58, 58, { fill: '#E3DED4', seed: 672 });
    const spin = o.clockSpin || 0;
    const hm = (t * 0.05 + spin) * Math.PI * 2, hh = hm / 12;
    G.line(ctx, [[1541, 260], [1541 + Math.sin(hm) * 42, 260 - Math.cos(hm) * 42]], { lw: 3, seed: 673 });
    G.line(ctx, [[1541, 260], [1541 + Math.sin(hh) * 28, 260 - Math.cos(hh) * 28]], { lw: 4.5, seed: 674 });
    calendar(ctx, 1575, 500, o.crossed ?? 6, o.circle || 0);
    // door, half open
    G.rrect(ctx, 1690, 250, 210, 590, 4, { fill: '#5C554D', seed: 680 });
    G.rrect(ctx, 1705, 265, 180, 575, 2, { fill: o.night ? '#24252C' : '#3B3B40', seed: 681 });
    G.poly(ctx, [[1760, 265], [1885, 230], [1885, 870], [1760, 840]], { fill: '#7A7066', seed: 682, hatch: hatch('rgba(0,0,0,0.18)', 9) });
  }

  function calendar(ctx, x, y, crossed, circle) {
    G.rrect(ctx, x, y, 110, 140, 3, { fill: '#E6E1D7', seed: 690 });
    G.rrect(ctx, x, y, 110, 26, 3, { fill: '#8E877C', seed: 691 });
    for (let i = 0; i < 20; i++) {
      const cx = x + 12 + (i % 5) * 21, cy = y + 40 + Math.floor(i / 5) * 24;
      if (i < crossed) { G.line(ctx, [[cx - 6, cy - 6], [cx + 6, cy + 6]], { lw: 2, seed: 700 + i }); G.line(ctx, [[cx + 6, cy - 6], [cx - 6, cy + 6]], { lw: 2, seed: 720 + i }); }
      else dot(ctx, cx, cy, 2.2, '#6B6157');
    }
    if (circle > 0) {
      const i = crossed, cx = x + 12 + (i % 5) * 21, cy = y + 40 + Math.floor(i / 5) * 24;
      const pts = [];
      const n = Math.max(2, Math.floor(28 * circle));
      for (let k = 0; k <= n; k++) { const a = -1.2 + (k / 28) * Math.PI * 2.25; pts.push([cx + Math.cos(a) * 13, cy + Math.sin(a) * 11]); }
      G.line(ctx, pts, { lw: 3, color: RED, seed: 740, step: 4 });
    }
  }

  // ---------- outside ----------
  function village(ctx, t, o = {}) {
    const g = ctx.createLinearGradient(0, 0, 0, 760);
    g.addColorStop(0, o.night ? '#3B3D44' : '#7C7A77'); g.addColorStop(1, o.night ? '#6A6A6E' : '#ABA69F');
    ctx.fillStyle = g; ctx.fillRect(-50, -50, 2020, 860);
    G.poly(ctx, [[-50, 640], [400, 560], [900, 610], [1400, 545], [1970, 600], [1970, 760], [-50, 760]], { fill: o.night ? '#77767A' : '#BDB8B0', seed: 800, lw: 2 });
    G.poly(ctx, [[-50, 720], [1970, 700], [1970, 1130], [-50, 1130]], { fill: SNOW, seed: 801, hatch: hatch('rgba(0,0,0,0.06)', 14, 0.15) });
    const houses = [[180, 250, 210], [520, 220, 180], [960, 280, 240], [1390, 230, 190], [1720, 260, 220]];
    houses.forEach(([hx, hw, hh], i) => {
      const lit = i === 2, by = 730;
      G.rrect(ctx, hx - hw / 2, by - hh, hw, hh, 4, { fill: '#6D655C', seed: 810 + i, hatch: hatch('rgba(0,0,0,0.2)', 8) });
      G.poly(ctx, [[hx - hw / 2 - 25, by - hh + 5], [hx, by - hh - 95], [hx + hw / 2 + 25, by - hh + 5]], { fill: '#D9D4CB', seed: 820 + i });
      const wx = hx - 32, wy = by - hh + 55;
      if (lit) {
        G.rrect(ctx, hx + hw / 2 - 70, by - hh - 70, 34, 70, 2, { fill: '#5E574F', seed: 830 });
        for (let k = 0; k < 5; k++) {
          const a = ((t * 0.25 + k / 5) % 1);
          ctx.save(); ctx.globalAlpha = 0.4 * (1 - a);
          dot(ctx, hx + hw / 2 - 53 + Math.sin(a * 6 + k) * 18, by - hh - 80 - a * 220, 16 + a * 34, '#D6D2CC');
          ctx.restore();
        }
        const gl = ctx.createRadialGradient(hx, wy + 34, 5, hx, wy + 34, 170);
        gl.addColorStop(0, 'rgba(245,232,190,0.55)'); gl.addColorStop(1, 'rgba(245,232,190,0)');
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = gl; ctx.fillRect(hx - 200, wy - 150, 400, 400); ctx.restore();
        G.rrect(ctx, wx, wy, 64, 70, 3, { fill: '#EFE4C4', seed: 831 });
        dot(ctx, hx, wy + 30, 11, '#4A4540'); dot(ctx, hx, wy + 15, 6, '#4A4540');
        ctx.fillStyle = '#4A4540'; ctx.fillRect(hx - 14, wy + 40, 28, 30);
        G.line(ctx, [[hx, wy], [hx, wy + 70]], { lw: 3, seed: 832 });
        G.rrect(ctx, hx + 50, by - 90, 50, 90, 3, { fill: '#4E4740', seed: 833 });
      } else {
        G.rrect(ctx, wx, wy, 64, 70, 3, { fill: '#3F3A35', seed: 840 + i });
        G.line(ctx, [[wx, wy], [wx + 64, wy + 70]], { lw: 5, color: '#8A7F72', seed: 850 + i });
        G.line(ctx, [[wx + 64, wy], [wx, wy + 70]], { lw: 5, color: '#8A7F72', seed: 860 + i });
      }
    });
    if (o.thread) {
      const p = clamp(o.thread);
      const pts = [[1035, 728], [1150, 760], [1300, 800], [1500, 790], [1700, 830], [2000, 850]];
      const n = Math.max(2, Math.ceil(pts.length * p));
      G.line(ctx, pts.slice(0, n), { color: RED, lw: 4, seed: 870 });
    }
    snowfall(ctx, t, 160, o.night ? 9 : 3);
  }

  function road(ctx, t, o = {}) {
    const g = ctx.createLinearGradient(0, 0, 0, 700);
    g.addColorStop(0, '#7E7C79'); g.addColorStop(1, '#B0ABA3');
    ctx.fillStyle = g; ctx.fillRect(-50, -50, 2020, 800);
    G.poly(ctx, [[-50, 600], [500, 540], [1100, 580], [1970, 530], [1970, 700], [-50, 700]], { fill: '#C4BFB7', seed: 900, lw: 2 });
    [[260, 560], [1500, 545]].forEach(([hx, by], i) => {
      G.rrect(ctx, hx - 70, by - 90, 140, 90, 3, { fill: '#6D655C', seed: 901 + i });
      G.poly(ctx, [[hx - 85, by - 88], [hx, by - 140], [hx + 85, by - 88]], { fill: '#D9D4CB', seed: 905 + i });
    });
    G.poly(ctx, [[-50, 690], [1970, 680], [1970, 1130], [-50, 1130]], { fill: SNOW, seed: 910, hatch: hatch('rgba(0,0,0,0.05)', 14, 0.15) });
    G.poly(ctx, [[-50, 790], [1970, 780], [1970, 900], [-50, 910]], { fill: o.slush ? '#9D978E' : '#D2CDC4', seed: 911, lw: 2 });
    for (let i = 0; i < 12; i++) {
      const fx = 60 + i * 170;
      G.line(ctx, [[fx, 690], [fx + 4, 610]], { lw: 6, color: '#5A534B', seed: 920 + i });
    }
    G.line(ctx, Array.from({ length: 12 }, (_, i) => [60 + i * 170, 635 + (i % 2) * 6]), { lw: 3, color: '#5A534B', seed: 935 });
  }

  function busStop(ctx) {
    G.line(ctx, [[1190, 790], [1190, 520]], { lw: 7, seed: 950 });
    G.ellipse(ctx, 1190, 505, 34, 34, { fill: '#8E877C', seed: 951 });
    G.rrect(ctx, 1260, 520, 330, 30, 4, { fill: '#6B6157', seed: 952, hatch: hatch('rgba(80,40,20,0.3)', 6) });
    G.rrect(ctx, 1275, 550, 300, 200, 3, { fill: '#8A8178', seed: 953, hatch: hatch('rgba(0,0,0,0.12)', 10) });
    G.line(ctx, [[1270, 550], [1270, 790]], { lw: 6, seed: 954 });
    G.line(ctx, [[1580, 550], [1580, 790]], { lw: 6, seed: 955 });
    G.rrect(ctx, 1300, 700, 250, 20, 3, { fill: '#5E564E', seed: 956 });
  }

  function bus(ctx, x) {
    G.rrect(ctx, x, 500, 660, 270, 30, { fill: '#7A756E', seed: 960, hatch: hatch('rgba(0,0,0,0.15)', 9) });
    for (let i = 0; i < 5; i++) G.rrect(ctx, x + 30 + i * 105, 530, 88, 90, 6, { fill: '#4C4A49', seed: 961 + i, lw: 3 });
    G.rrect(ctx, x + 560, 530, 70, 200, 4, { fill: '#3E3C3A', seed: 967 });
    G.ellipse(ctx, x + 130, 775, 46, 46, { fill: '#2A2826', seed: 968 });
    G.ellipse(ctx, x + 500, 775, 46, 46, { fill: '#2A2826', seed: 969 });
    dot(ctx, x + 650, 700, 10, '#E9E2CF');
  }

  function shelves(ctx) {
    fill(ctx, '#A89F92');
    G.poly(ctx, [[-50, 950], [1970, 950], [1970, 1130], [-50, 1130]], { fill: FLOOR, seed: 980 });
    for (let r = 0; r < 6; r++) {
      const sy = 120 + r * 140;
      G.rrect(ctx, 250, sy + 112, 1420, 16, 2, { fill: '#5C554D', seed: 981 + r });
      for (let c = 0; c < 10; c++) {
        if (r === 5 && c === 5) continue;
        drawBoxAt(ctx, 268 + c * 140, sy + 22, 120, 90, 1000 + r * 10 + c);
      }
    }
    G.line(ctx, [[245, 100], [245, 960]], { lw: 10, seed: 990 });
    G.line(ctx, [[1675, 100], [1675, 960]], { lw: 10, seed: 991 });
  }
  function drawBoxAt(ctx, x, y, w, h, seed) {
    G.rrect(ctx, x, y, w, h, 3, { fill: U.hash(seed) > 0.5 ? CARD : '#938A7B', seed, lw: 3 });
    G.line(ctx, [[x + w / 2, y], [x + w / 2, y + h]], { lw: 2, color: '#5A544C', seed: seed + 1 });
    G.poly(ctx, [[x + w * 0.6, y + 2], [x + w * 0.85, y + 2], [x + w * 0.78, y - 14]], { fill: RED, seed: seed + 2, lw: 2 });
  }

  function tableScene(ctx, t, o) {
    fill(ctx, WALL);
    G.poly(ctx, [[-50, 760], [1970, 760], [1970, 1130], [-50, 1130]], { fill: FLOOR, seed: 1200 });
    [[470, 0.85], [1450, 0.85]].forEach(([cx, s], i) => {
      G.rrect(ctx, cx - 90 * s, 380, 180 * s, 330, 20, { fill: '#6F665C', seed: 1210 + i, hatch: hatch('rgba(0,0,0,0.18)', 9) });
    });
    nana(ctx, { x: 960, y: 900, s: 0.95, pose: 'sit', arms: 'eat', spoon: o.spoon, blink: o.blink, tilt: 0.05, mood: 'sad' });
    G.rrect(ctx, 380, 640, 1160, 60, 10, { fill: '#7D7064', seed: 1220, hatch: hatch('rgba(0,0,0,0.18)', 12, 0.1) });
    G.poly(ctx, [[400, 700], [1520, 700], [1560, 760], [360, 760]], { fill: '#D9D3C8', seed: 1221 });
    G.line(ctx, [[430, 760], [430, 1000]], { lw: 12, seed: 1222 });
    G.line(ctx, [[1490, 760], [1490, 1000]], { lw: 12, seed: 1223 });
    [[960, false], [560, true], [1360, true], [760, true]].forEach(([px, nap], i) => {
      G.ellipse(ctx, px, 668, 70, 18, { fill: '#ECE8E0', seed: 1230 + i, lw: 3 });
      if (nap) G.poly(ctx, [[px - 30, 664], [px + 30, 660], [px + 10, 648], [px - 18, 650]], { fill: RED, seed: 1240 + i, lw: 2 });
    });
    G.rrect(ctx, 700, 820, 520, 300, 24, { fill: '#5E564E', seed: 1250, hatch: hatch('rgba(0,0,0,0.2)', 9) });
  }

  // ---------- shots ----------
  const blinkAt = (t, seed) => ((t + U.hash(seed) * 3) % 3.7) < 0.13;

  function shot(ctx, t, sh) {
    const u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), lt = t - sh.t0;
    switch (sh.name) {
      case 'village': {
        const z = lerp(1, 1.45, ease.inOutQuad(u));
        withCam(ctx, { x: 960, y: lerp(540, 600, u), z, vx: 960 }, () => village(ctx, t));
        break;
      }
      case 'knit': {
        const z = lerp(1, 1.22, ease.inOutQuad(u));
        withCam(ctx, { x: lerp(960, 900, u), y: 600, z, vx: 900 }, () => {
          room(ctx, t);
          nana(ctx, { x: 900, y: 900, arms: 'knit', knit: t * 0.9, scarf: 120 + lt * 8, ball: true, blink: blinkAt(t, 1) });
        });
        break;
      }
      case 'photos': {
        const k = ease.inOutCubic(clamp((t - ev.lookUp) / 2.2));
        withCam(ctx, { x: lerp(900, 1190, k), y: lerp(600, 330, k), z: lerp(1.22, 2.0, k), vx: lerp(900, 1190, k) }, () => {
          room(ctx, t);
          const up = clamp((t - ev.lookUp) / 0.6);
          nana(ctx, { x: 900, y: 900, arms: 'knit', knit: t * 0.9 * (1 - up), scarf: 175 + lt * 8, ball: true, look: up, lookY: -up, tilt: 0.08 * up, blink: blinkAt(t, 2) });
        });
        break;
      }
      case 'boxing': {
        const sp = clamp((t - (ev.tie - BEAT * 2.5)) / (BEAT * 2.5));
        const closed = t > ev.tie - BEAT * 3;
        withCam(ctx, { x: 960, y: 560, z: 1.35, vx: 960 }, () => {
          fill(ctx, WALL);
          G.poly(ctx, [[-50, 820], [1970, 820], [1970, 1130], [-50, 1130]], { fill: FLOOR, seed: 1300 });
          nana(ctx, { x: 960, y: 1000, pose: 'stand', arms: 'down', lookY: 1, tilt: 0.12, blink: blinkAt(t, 3), mood: 'sad' });
          G.rrect(ctx, 520, 640, 880, 50, 8, { fill: '#7D7064', seed: 1301, hatch: hatch('rgba(0,0,0,0.18)', 12, 0.1) });
          G.rrect(ctx, 560, 690, 800, 300, 4, { fill: '#6F6358', seed: 1302 });
          ctx.save(); ctx.translate(960, 640); ctx.scale(1.6, 1.6);
          drawBox(ctx, -66, -96, 132, 96, closed ? { string: sp } : { open: true });
          ctx.restore();
          const hx = sp > 0 && sp < 1 ? Math.sin(t * 9) * 20 : 0;
          G.ellipse(ctx, 840 + hx, 600, 22, 17, { fill: SKIN, seed: 1303, lw: 3 });
          G.ellipse(ctx, 1080 - hx, 600, 22, 17, { fill: SKIN, seed: 1304, lw: 3 });
        });
        break;
      }
      case 'walk': {
        const nx = lerp(250, 1650, u);
        withCam(ctx, { x: nx, y: 560, z: 1.3, vx: nx }, () => {
          road(ctx, t);
          for (let i = 0; i < 40; i++) {
            const fx = 250 + i * 38;
            if (fx > nx - 40) break;
            G.ellipse(ctx, fx, 846 + (i % 2) * 14, 11, 5, { fill: '#B9B3A9', seed: 1400 + i, lw: 1.5, alpha: 0.8 });
          }
          nana(ctx, { x: nx, y: 860, s: 0.62, pose: 'stand', arms: 'box', box: { string: 1 }, walk: lt / BEAT, blink: blinkAt(t, 4) });
          snowfall(ctx, t, 150, 5);
        });
        break;
      }
      case 'send': {
        const bx = t < ev.busArrive ? lerp(-800, 360, ease.outCubic(clamp((t - (ev.busArrive - 1.6)) / 1.6))) : t < ev.busLeave ? 360 : lerp(360, 2300, ease.inQuad(clamp((t - ev.busLeave) / 2.2)));
        withCam(ctx, { x: 960, y: 560, z: 1.05, vx: 1100 }, () => {
          road(ctx, t, { slush: true }); busStop(ctx);
          bus(ctx, bx);
          const gave = t >= ev.handOver - 0.5;
          const boxFly = clamp((t - (ev.handOver - 0.5)) / 0.5);
          nana(ctx, { x: 1150, y: 840, s: 0.62, pose: 'stand', arms: gave ? (t > ev.busLeave ? 'wave' : 'down') : 'box', box: gave ? null : { string: 1 }, look: t > ev.busLeave ? 1 : -1, blink: blinkAt(t, 5) });
          if (gave && t < ev.handOver) {
            ctx.save(); ctx.translate(lerp(1150, 960, boxFly), lerp(840 - 0.62 * 400, 640, boxFly)); ctx.scale(0.62, 0.62); drawBox(ctx, -66, -48, 132, 96, {}); ctx.restore();
          }
          snowfall(ctx, t, 120, 6);
        });
        break;
      }
      case 'table': {
        withCam(ctx, { x: 960, y: 560, z: lerp(1, 1.12, u), vx: 960 }, () => tableScene(ctx, t, { spoon: 0.5 + 0.5 * Math.sin(t * 1.4), blink: blinkAt(t, 6) }));
        break;
      }
      case 'montage': {
        const cut = [...S.montageCuts].reverse().find((c) => t >= c.t) || S.montageCuts[0];
        const k = cut.k, f = k % 4, crossed = 6 + Math.floor(k / 1.2);
        if (f === 0) withCam(ctx, { x: 900, y: 690, z: 2.4, vx: 900 }, () => { room(ctx, t, { crossed }); nana(ctx, { x: 900, y: 900, arms: 'knit', knit: t * 3, scarf: 60 + (k * 13) % 140, ball: true }); });
        else if (f === 1) withCam(ctx, { x: 585, y: 370, z: 2.8, vx: 585 }, () => room(ctx, t, { night: k % 2 === 1, crossed }));
        else if (f === 2) withCam(ctx, { x: 1541, y: 300, z: 3.2, vx: 1541 }, () => room(ctx, t, { clockSpin: (t - sh.t0) * 2.5, crossed }));
        else withCam(ctx, { x: 1630, y: 570, z: 4.2, vx: 1630 }, () => room(ctx, t, { crossed }));
        break;
      }
      case 'returned': {
        const bx = t < ev.returnBus ? lerp(-800, 360, ease.outCubic(clamp((t - (ev.returnBus - 1.6)) / 1.6))) : t < ev.returnBox + BEAT * 2 ? 360 : lerp(360, 2300, ease.inQuad(clamp((t - ev.returnBox - BEAT * 2) / 2.2)));
        const got = t >= ev.returnBox;
        const k = ease.inOutQuad(clamp((t - ev.returnBox) / 2.5));
        withCam(ctx, { x: lerp(960, 1150, k), y: lerp(560, 640, k), z: lerp(1.05, 1.7, k), vx: 1150 }, () => {
          road(ctx, t, { slush: true }); busStop(ctx);
          bus(ctx, bx);
          nana(ctx, { x: 1150, y: 840, s: 0.62, pose: 'stand', arms: got ? 'box' : 'down', box: got ? { string: 1, stamp: true } : null, look: got ? 0 : -1, lookY: got ? 1 : 0, tilt: got ? 0.15 : 0, blink: blinkAt(t, 7), mood: got ? 'sad' : 'smile' });
          const fly = clamp((t - (ev.returnBox - 0.5)) / 0.5);
          if (t >= ev.returnBox - 0.5 && !got) { ctx.save(); ctx.translate(lerp(960, 1150, fly), lerp(640, 840 - 0.62 * 400, fly)); ctx.scale(0.62, 0.62); drawBox(ctx, -66, -48, 132, 96, { stamp: true }); ctx.restore(); }
          snowfall(ctx, t, 120, 8);
        });
        break;
      }
      case 'shelves': {
        const wide = t >= ev.shelfPut;
        const cam = wide ? { x: 960, y: 540, z: 1.0, vx: 960 } : { x: 960, y: 820, z: 2.3, vx: 960 };
        withCam(ctx, cam, () => {
          shelves(ctx);
          if (wide) drawBoxAt(ctx, 268 + 5 * 140, 820 + 22, 120, 90, 1999);
          nana(ctx, { x: 960, y: 1060, s: 0.5, pose: 'stand', arms: wide ? 'down' : 'box', box: wide ? null : { string: 1, stamp: true }, lookY: wide ? -1 : 0, tilt: wide ? -0.1 : 0.1, blink: blinkAt(t, 8), mood: 'sad' });
        });
        break;
      }
      case 'night': {
        const fall = clamp((t - slipT) / (ev.drop - slipT));
        const roll = ease.outCubic(clamp((t - ev.drop) / (ev.rollEnd - ev.drop)));
        const bxp = t < ev.drop ? lerp(996, 1010, fall) : lerp(1010, 1730, roll);
        const byp = t < slipT ? 678 : t < ev.drop ? lerp(678, 878, ease.inQuad(fall)) : 878 - Math.abs(Math.sin(Math.min(roll * 3, 1) * Math.PI)) * 30 * (1 - roll);
        withCam(ctx, { x: lerp(900, 1100, roll), y: 620, z: 1.15, vx: t < ev.drop ? 900 : lerp(900, 1500, roll) }, () => {
          room(ctx, t, { night: true });
          const lookDoor = clamp((t - look2) / 0.8);
          nana(ctx, { x: 900, y: 900, arms: 'knit', knit: t < ev.tremble ? t * 0.8 : 0, scarf: 300, ball: t < slipT, tremble: t > ev.tremble ? 1 : 0, look: t < ev.drop ? 0 : lerp(0.3, 1, lookDoor), lookY: t < ev.drop ? 0 : 0.6, tilt: t < ev.drop ? 0 : 0.06 * lookDoor, blink: blinkAt(t, 9), mood: t > ev.tremble ? 'sad' : 'smile' });
          fill(ctx, 'rgba(18,20,32,0.42)');
          const g = ctx.createRadialGradient(265, 725, 10, 265, 725, 520);
          g.addColorStop(0, 'rgba(245,230,200,0.3)'); g.addColorStop(1, 'rgba(245,230,200,0)');
          ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(-150, 200, 1100, 1000); ctx.restore();
          if (t >= slipT) {
            const pts = t < ev.drop ? [[900, 650], [bxp, byp]] : [[900, 650], [1000, 870], [bxp, 892]];
            G.line(ctx, pts, { color: RED, lw: 3, seed: 1500 });
            yarn(ctx, bxp, byp, 22, t * 3);
          }
        });
        break;
      }
      case 'thread': {
        const k = ease.inOutCubic(clamp(u * 1.2));
        withCam(ctx, { x: lerp(1080, 960, k), y: lerp(760, 470, k), z: lerp(2.2, 1.0, k), vx: lerp(1080, 1000, k) }, () => {
          village(ctx, t, { night: true, thread: 0.35 + 0.65 * k });
        });
        break;
      }
      case 'calendar': {
        const k = ease.inOutCubic(clamp(lt / 2.5));
        withCam(ctx, { x: lerp(1300, 1630, k), y: lerp(520, 570, k), z: lerp(1.6, 4.4, k), vx: lerp(1300, 1630, k) }, () => {
          room(ctx, t, { crossed: 13, circle: clamp((t - ev.calendarRing) / 0.9) });
        });
        break;
      }
    }
    // dip to black at soft cuts (hard cuts: montage, the shelves reveal)
    const hardIn = sh.name === 'shelves' || sh.name === 'montage';
    let a = hardIn ? 0 : 1 - clamp(lt / 0.45);
    if (sh.name !== 'returned' && sh.name !== 'calendar') a = Math.max(a, clamp((t - (sh.t1 - 0.35)) / 0.35));
    if (a > 0.001) { ctx.fillStyle = `rgba(14,12,10,${a})`; ctx.fillRect(0, 0, W, H); }
  }

  Studio.film({
    draw(ctx, t) {
      ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H);
      shot(ctx, t, S.shotAt(t));
    },
    post: { paper: 0.55, vignette: 0.42, grain: 0.07 },
    fadeOut: 2,
  });
})();
