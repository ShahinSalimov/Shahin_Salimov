// NANA, Episode 2: Table for Four. Every frame is a pure function of t.
// Scenes are drawn on a 1920x1080 "stage"; a per-shot camera frames it for 16:9 or 9:16.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, clock, BEAT } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, VERT = W / H < 1;
  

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
    fill(ctx, o.sky || (o.night ? '#3E4048' : '#6F7176'), 470, 240, 230, 260);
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
    calendar(ctx, 1575, 500, o.crossed ?? 13, o.circle ?? 1, o.circleAt ?? 13);
    phone(ctx, t, o);
    // door: o.door 0 = shut, 1 = wide open (hinge on the right)
    const dOpen = o.door ?? 0.5;
    G.rrect(ctx, 1690, 250, 210, 590, 4, { fill: '#5C554D', seed: 680 });
    G.rrect(ctx, 1705, 265, 180, 575, 2, { fill: o.night ? '#24252C' : '#3B3B40', seed: 681 });
    if (dOpen > 0.05) {
      ctx.save(); ctx.beginPath(); ctx.rect(1705, 265, 180, 575); ctx.clip();
      G.poly(ctx, [[1700, 700], [1890, 680], [1890, 845], [1700, 845]], { fill: o.night ? '#8E8E96' : SNOW, seed: 683, lw: 2 });
      snowfall(ctx, t, 25, 17, [1705, 265, 180, 575]);
      ctx.restore();
    }
    const lx = lerp(1705, 1840, dOpen), sk = dOpen * 40;
    G.poly(ctx, [[lx, 265 + sk * 0.9], [1885, 265 - sk * 0.9], [1885, 840 + sk * 0.8], [lx, 840 - sk * 0.2]], { fill: '#7A7066', seed: 682, hatch: hatch('rgba(0,0,0,0.18)', 9) });
    if (dOpen < 0.2) dot(ctx, lx + 24, 560, 7, '#3A342E');
  }

  function calendar(ctx, x, y, crossed, circle, ci = crossed) {
    G.rrect(ctx, x, y, 110, 140, 3, { fill: '#E6E1D7', seed: 690 });
    G.rrect(ctx, x, y, 110, 26, 3, { fill: '#8E877C', seed: 691 });
    for (let i = 0; i < 20; i++) {
      const cx = x + 12 + (i % 5) * 21, cy = y + 40 + Math.floor(i / 5) * 24;
      if (i < crossed) { G.line(ctx, [[cx - 6, cy - 6], [cx + 6, cy + 6]], { lw: 2, seed: 700 + i }); G.line(ctx, [[cx + 6, cy - 6], [cx - 6, cy + 6]], { lw: 2, seed: 720 + i }); }
      else dot(ctx, cx, cy, 2.2, '#6B6157');
    }
    if (circle > 0) {
      const i = ci, cx = x + 12 + (i % 5) * 21, cy = y + 40 + Math.floor(i / 5) * 24;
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
  // ---------- Episode 2 props ----------
  // the old rotary phone on a little wall shelf (silent; it rings in Episode 3)
  function phone(ctx, t, o) {
    G.rrect(ctx, 1150, 560, 240, 18, 3, { fill: '#5C554D', seed: 1600 });
    G.line(ctx, [[1170, 578], [1190, 610]], { lw: 4, seed: 1601 });
    G.line(ctx, [[1370, 578], [1350, 610]], { lw: 4, seed: 1602 });
    G.poly(ctx, [[1205, 560], [1335, 560], [1320, 500], [1220, 500]], { fill: '#4E4842', seed: 1603, hatch: hatch('rgba(0,0,0,0.25)', 6) });
    G.ellipse(ctx, 1270, 520, 30, 16, { fill: '#BDB5A8', seed: 1604, lw: 2.5 });
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; dot(ctx, 1270 + Math.cos(a) * 20, 520 + Math.sin(a) * 9, 2.6, '#3A342E'); }
    G.rrect(ctx, 1200, 474, 140, 24, 12, { fill: '#3E3934', seed: 1605 });
    G.line(ctx, [[1210, 494], [1180, 540], [1170, 600], [1185, 640]], { lw: 2.5, color: '#3A342E', seed: 1606, amp: 0.6 });
  }

  // the birthday cake: o = {candle: 0..1 height, flame, cut: 0..1, smoke: seconds since blown}
  function cake(ctx, x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.ellipse(ctx, 0, 6, 120, 26, { fill: '#ECE6DA', seed: 1700, lw: 3 });
    G.rrect(ctx, -92, -70, 184, 76, 8, { fill: '#D9CDB8', seed: 1701, hatch: hatch('rgba(90,70,50,0.16)', 7, 0.3) });
    G.ellipse(ctx, 0, -70, 92, 22, { fill: '#EFE6D6', seed: 1702, lw: 3 });
    for (let k = 0; k < 9; k++) G.ellipse(ctx, -80 + k * 20, -60 + Math.sin(k) * 2, 9, 7, { fill: '#F3ECE0', seed: 1710 + k, lw: 1.6 });
    if (o.cut > 0) {
      const c = clamp(o.cut);
      G.line(ctx, [[-88 * c, -70], [88 * c, -70]], { lw: 2.2, color: '#6B5E50', seed: 1720 });
      G.line(ctx, [[0, -90 * c + -70 * (1 - c)], [0, -50]], { lw: 2.2, color: '#6B5E50', seed: 1721 });
    }
    const h = clamp(o.candle ?? 1);
    if (h > 0.02) {
      const ch = 12 + 78 * h;
      G.rrect(ctx, -8, -70 - ch, 16, ch, 3, { fill: RED, seed: 1730, lw: 2.5, hatch: hatch('rgba(60,0,0,0.35)', 5, 0.6) });
      G.line(ctx, [[0, -70 - ch], [0, -80 - ch]], { lw: 2, seed: 1731 });
      if (o.flame) {
        const fl = 1 + 0.12 * Math.sin(G.t * 23) + 0.08 * Math.sin(G.t * 37);
        const fy = -94 - ch;
        const g = ctx.createRadialGradient(0, fy, 4, 0, fy, 150);
        g.addColorStop(0, 'rgba(250,236,196,0.55)'); g.addColorStop(1, 'rgba(250,236,196,0)');
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(-160, fy - 160, 320, 320); ctx.restore();
        ctx.save(); ctx.translate(0, fy); ctx.scale(1, fl);
        ctx.fillStyle = '#F6E7BE'; ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(11, -2, 0, 12); ctx.quadraticCurveTo(-11, -2, 0, -22); ctx.fill();
        ctx.fillStyle = '#FFF8E6'; ctx.beginPath(); ctx.ellipse(0, 3, 3.5, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      if (o.smoke !== undefined && o.smoke >= 0 && o.smoke < 6) {
        const sm = o.smoke, pts = [];
        for (let k = 0; k < 14; k++) { const yy = -82 - ch - k * 12 * Math.min(1, sm * 1.5); pts.push([Math.sin(k * 0.7 + sm * 2) * (4 + k * 2), yy]); }
        ctx.save(); ctx.globalAlpha = 0.55 * (1 - sm / 6);
        G.line(ctx, pts, { lw: 2.5, color: '#9A938A', seed: 1740, amp: 0.4, step: 6 });
        ctx.restore();
      }
    }
    ctx.restore();
  }
  // a slice on a plate
  function slice(ctx, x, y, seed) {
    G.poly(ctx, [[x - 30, y - 4], [x + 26, y - 10], [x + 30, y - 30], [x - 26, y - 24]], { fill: '#D9CDB8', seed, lw: 2.5, hatch: hatch('rgba(90,70,50,0.16)', 6, 0.3) });
    G.line(ctx, [[x - 26, y - 24], [x + 30, y - 30]], { lw: 3, color: '#EFE6D6', seed: seed + 1 });
  }
  const PLATES = [600, 780, 1140, 1320];
  // the table for four, in the room; o = {plates: n shown, slices: n served, cake: {...}, nana: {...}, boxes: fn}
  function bdayTable(ctx, t, o) {
    // the two side chairs and NANA (behind the table)
    [[470, 0.85], [1450, 0.85]].forEach(([cx, s], i) => {
      G.rrect(ctx, cx - 90 * s, 380, 180 * s, 330, 20, { fill: '#6F665C', seed: 1210 + i, hatch: hatch('rgba(0,0,0,0.18)', 9) });
    });
    if (o.nana) nana(ctx, Object.assign({ x: 960, y: 900, s: 0.95, pose: 'sit', arms: 'down' }, o.nana));
    G.rrect(ctx, 380, 640, 1160, 60, 10, { fill: '#7D7064', seed: 1220, hatch: hatch('rgba(0,0,0,0.18)', 12, 0.1) });
    G.poly(ctx, [[400, 700], [1520, 700], [1560, 760], [360, 760]], { fill: '#D9D3C8', seed: 1221 });
    G.line(ctx, [[430, 760], [430, 1000]], { lw: 12, seed: 1222 });
    G.line(ctx, [[1490, 760], [1490, 1000]], { lw: 12, seed: 1223 });
    const np = o.plates ?? 4;
    PLATES.forEach((px, i) => { if (i < np) G.ellipse(ctx, px, 668, 66, 17, { fill: '#ECE8E0', seed: 1230 + i, lw: 3 }); });
    const served = o.slices ?? 0;
    [0, 2, 3].forEach((pi, k) => { if (k < served) slice(ctx, PLATES[pi], 668, 1250 + k * 3); });
    if (o.cake) cake(ctx, 960, 676, 0.9, o.cake);
    if (o.boxes) o.boxes(ctx);
    // the empty front chair
    G.rrect(ctx, 700, 820, 520, 300, 24, { fill: '#5E564E', seed: 1250, hatch: hatch('rgba(0,0,0,0.2)', 9) });
  }
  const darken = (ctx, a, c = '18,20,32') => { if (a > 0.001) { ctx.fillStyle = `rgba(${c},${a})`; ctx.fillRect(-100, -100, 2200, 1300); } };
  const glowAt = (ctx, x, y, r, a) => {
    const g = ctx.createRadialGradient(x, y, 6, x, y, r);
    g.addColorStop(0, `rgba(250,234,196,${a})`); g.addColorStop(1, 'rgba(250,234,196,0)');
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  };

  // ---------- shots ----------
  const blinkAt = (t, seed) => ((t + U.hash(seed) * 3) % 3.7) < 0.13;
  const waitProg = (t) => clamp((t - S.S.wait[0]) / (S.S.wait[1] - S.S.wait[0]));
  const candleH = (t) => t < S.S.wait[0] ? 1 : t < S.S.wait[1] ? lerp(1, 0.3, waitProg(t)) : lerp(0.3, 0.16, clamp((t - S.S.wait[1]) / (ev.blow - S.S.wait[1])));
  const duskSky = (p) => { const a = [111, 113, 118], b = [150, 120, 100], c = [52, 54, 64]; const mix = (x, y, k) => x.map((v, i) => Math.round(lerp(v, y[i], k))); const col = p < 0.5 ? mix(a, b, p * 2) : mix(b, c, (p - 0.5) * 2); return `rgb(${col.join(',')})`; };

  function shot(ctx, t, sh) {
    const u = clamp((t - sh.t0) / (sh.t1 - sh.t0)), lt = t - sh.t0;
    switch (sh.name) {
      case 'dawn': {
        const z = lerp(1, 1.5, ease.inOutQuad(u));
        withCam(ctx, { x: 960, y: lerp(540, 590, u), z, vx: 960 }, () => village(ctx, t));
        break;
      }
      case 'calendar': {
        const k = ease.inOutCubic(clamp(lt / 2.0));
        withCam(ctx, { x: lerp(1500, 1630, k), y: lerp(480, 570, k), z: lerp(2.2, 4.4, k), vx: lerp(1500, 1630, k) }, () => {
          room(ctx, t, { crossed: t < ev.crossYest ? 12 : 13, circle: 1, circleAt: 13 });
        });
        break;
      }
      case 'bake': {
        const out = t >= ev.cakeOut;
        withCam(ctx, { x: 800, y: 600, z: 1.35, vx: 780 }, () => {
          room(ctx, t, { door: 0 });
          nana(ctx, { x: 780, y: 1000, pose: 'stand', arms: out ? 'down' : 'eat', spoon: out ? 0 : 0.5 + 0.5 * Math.sin(t * 9), lookY: 0.8, blink: blinkAt(t, 21), mood: 'smile' });
          G.rrect(ctx, 500, 690, 560, 40, 8, { fill: '#7D7064', seed: 1800, hatch: hatch('rgba(0,0,0,0.18)', 12, 0.1) });
          G.rrect(ctx, 530, 730, 500, 300, 4, { fill: '#6F6358', seed: 1801 });
          if (!out) {
            G.poly(ctx, [[710, 640], [850, 640], [830, 694], [730, 694]], { fill: '#A79C8C', seed: 1802, hatch: hatch('rgba(0,0,0,0.2)', 6) });
            G.ellipse(ctx, 780, 640, 70, 14, { fill: '#E6DCCB', seed: 1803, lw: 2.5 });
          } else cake(ctx, 780, 696, 0.8, { candle: 0 });
        });
        break;
      }
      case 'candle': {
        const d = clamp((t - (ev.candleIn - 0.7)) / 0.7);
        withCam(ctx, { x: 780, y: 560, z: 3.0, vx: 780 }, () => {
          room(ctx, t, { door: 0 });
          G.rrect(ctx, 500, 690, 560, 40, 8, { fill: '#7D7064', seed: 1800, hatch: hatch('rgba(0,0,0,0.18)', 12, 0.1) });
          if (t < ev.candleIn) {
            cake(ctx, 780, 696, 0.8, { candle: 0 });
            const cy = lerp(420, 548, ease.inQuad(d));
            G.rrect(ctx, 774, cy, 13, 62, 3, { fill: RED, seed: 1730, lw: 2.2 });
            G.ellipse(ctx, 781, cy - 6, 15, 18, { fill: SKIN, seed: 1810, lw: 2.4 });
          } else cake(ctx, 780, 696, 0.8, { candle: 1 });
        });
        break;
      }
      case 'setTable': {
        const sat = t >= ev.sit;
        const np = ev.plates.filter((p) => t >= p).length;
        withCam(ctx, { x: 960, y: 560, z: lerp(1.1, 1.2, u), vx: 960 }, () => {
          room(ctx, t, { door: 0 });
          bdayTable(ctx, t, {
            plates: np, cake: { candle: 1 },
            nana: sat ? { blink: blinkAt(t, 22), mood: 'smile', look: 0.2 } : { pose: 'stand', y: 1000, arms: 'eat', spoon: 0.3, lookY: 1, look: lerp(-0.8, 0.8, np / 4), blink: blinkAt(t, 23), mood: 'smile' },
          });
        });
        break;
      }
      case 'light': {
        const lit = t >= ev.light;
        const mx = lerp(1180, 990, ease.outCubic(clamp((t - S.S.light[0]) / (ev.light - S.S.light[0] - 0.1))));
        withCam(ctx, { x: 960, y: 520, z: 3.0, vx: 960 }, () => {
          room(ctx, t, { door: 0 });
          bdayTable(ctx, t, { plates: 4, cake: { candle: 1, flame: lit }, nana: { blink: blinkAt(t, 24), mood: 'smile', lookY: 0.8 } });
          if (t < ev.light + 0.8) {
            const my = 520 - (lit ? (t - ev.light) * 60 : 0);
            G.line(ctx, [[mx + 70, my + 30], [mx + 4, my]], { lw: 3.5, color: '#8A7A62', seed: 1820 });
            dot(ctx, mx, my - 2, 5, '#3A342E');
            if (lit) { glowAt(ctx, mx, my - 6, 60, 0.6 * (1 - (t - ev.light) / 0.8)); dot(ctx, mx, my - 8, 6, '#F6E7BE'); }
            G.ellipse(ctx, mx + 82, my + 36, 16, 14, { fill: SKIN, seed: 1821, lw: 2.4 });
          }
          if (t >= ev.light && t < ev.light + 0.12) { ctx.fillStyle = 'rgba(255,245,220,0.35)'; ctx.fillRect(0, 0, 1920, 1080); }
        });
        break;
      }
      case 'wait': {
        const cut = [...S.waitCuts].reverse().find((c) => t >= c.t) || S.waitCuts[0];
        const k = cut.k, f = k % 5, p = waitProg(t);
        const ro = { door: 0, sky: duskSky(p), night: p > 0.75 };
        const dk = p * 0.45;
        const tab = (z, x, y, vx, extra = {}) => withCam(ctx, { x, y, z, vx }, () => {
          room(ctx, t, ro);
          bdayTable(ctx, t, Object.assign({ plates: 4, cake: { candle: candleH(t), flame: true }, nana: { blink: blinkAt(t, 30 + k), mood: k > 5 ? 'sad' : 'smile', look: f === 0 ? 0.9 : 0, tilt: k > 5 ? 0.06 : 0 } }, extra));
          darken(ctx, dk); glowAt(ctx, 960, 540, 320, 0.25 + p * 0.25);
        });
        if (f === 0) tab(1.1, 960, 560, 960);
        else if (f === 1) withCam(ctx, { x: 1541, y: 290, z: 3.2, vx: 1541 }, () => { room(ctx, t, Object.assign({ clockSpin: (t - sh.t0) * 2.2 }, ro)); darken(ctx, dk); });
        else if (f === 2) withCam(ctx, { x: 585, y: 370, z: 2.8, vx: 585 }, () => { room(ctx, t, ro); darken(ctx, dk * 0.6); });
        else if (f === 3) tab(3.0, 960, 520, 960);
        else withCam(ctx, { x: 1795, y: 560, z: 2.6, vx: 1795 }, () => { room(ctx, t, ro); darken(ctx, dk); });
        break;
      }
      case 'door': {
        const open = ease.outCubic(clamp((t - (ev.knock + 0.25)) / 0.6));
        const swing = open * (0.85 + 0.12 * Math.sin((t - ev.knock) * 2.5) * clamp(1 - (t - ev.knock) / 5));
        const hope = clamp((t - ev.knock) / 0.35) * (1 - clamp((t - ev.hopeEnd) / 0.8));
        const k = ease.inOutQuad(clamp((t - ev.knock) / 1.6));
        withCam(ctx, { x: lerp(1100, 1250, k), y: 560, z: 1.05, vx: lerp(960, 1700, k) }, () => {
          room(ctx, t, { door: swing, night: true, sky: '#34363F' });
          bdayTable(ctx, t, { plates: 4, cake: { candle: candleH(t), flame: true }, nana: { look: t > ev.knock ? 1 : 0, lookY: t > ev.hopeEnd ? 0.8 : -0.2 * hope, tilt: hope * -0.05, mood: hope > 0.3 ? 'smile' : 'sad', blink: blinkAt(t, 40) } });
          if (open > 0) snowfall(ctx, t, Math.round(60 * open), 41, [1350, 260, 560, 700], 0.9);
          darken(ctx, 0.42); glowAt(ctx, 960, 560, 360, 0.45);
        });
        break;
      }
      case 'blow': {
        const out = t >= ev.blow;
        const lean = clamp((t - (ev.blow - 0.6)) / 0.4) * (1 - clamp((t - ev.blow - 0.4) / 0.6));
        const wish = t >= ev.wish && t < ev.blow + 0.9;
        withCam(ctx, { x: 960, y: 470, z: 2.1, vx: 960 }, () => {
          room(ctx, t, { door: 0, night: true, sky: '#34363F' });
          bdayTable(ctx, t, { plates: 4, cake: { candle: candleH(Math.min(t, ev.blow)), flame: !out, smoke: out ? t - ev.blow : undefined }, nana: { blink: wish || blinkAt(t, 50), mood: out ? 'sad' : 'smile', tilt: lean * 0.12, lookY: 0.6 } });
          if (t > ev.blow - 0.15 && t < ev.blow + 0.35) {
            const b = clamp((t - (ev.blow - 0.15)) / 0.5);
            ctx.save(); ctx.globalAlpha = 0.5 * (1 - b);
            for (let i = -1; i <= 1; i++) G.line(ctx, [[960 + i * 14, 440], [960 + i * 22, 440 + 50 * b]], { lw: 2, color: '#E8E1D4', seed: 1830 + i });
            ctx.restore();
          }
          darken(ctx, out ? 0.62 : 0.45);
          if (!out) glowAt(ctx, 960, 520, 380, 0.5);
          else glowAt(ctx, 585, 370, 300, 0.12);
        });
        break;
      }
      case 'slices': {
        const cutK = clamp((t - ev.knife) / 0.5);
        const served = ev.slices.filter((p) => t >= p).length;
        withCam(ctx, { x: 960, y: 580, z: 1.3, vx: 960 }, () => {
          room(ctx, t, { door: 0, night: true, sky: '#34363F' });
          bdayTable(ctx, t, { plates: 4, slices: served, cake: { candle: 0.16, cut: cutK }, nana: { arms: 'eat', spoon: 0.4 + 0.3 * Math.sin(t * 3), lookY: 0.9, look: lerp(-0.7, 0.8, served / 3), mood: 'sad', blink: blinkAt(t, 60) } });
          darken(ctx, 0.5); glowAt(ctx, 960, 600, 420, 0.35);
        });
        break;
      }
      case 'boxes': {
        const tied = ev.ties.map((p) => clamp((t - (p - 0.5)) / 0.5));
        withCam(ctx, { x: 960, y: 600, z: 1.55, vx: 960 }, () => {
          room(ctx, t, { door: 0, sky: '#8A8C90' });
          bdayTable(ctx, t, {
            plates: 1, cake: { candle: 0.16, cut: 1 },
            nana: { arms: 'down', lookY: 1, mood: 'smile', tilt: 0.06, blink: blinkAt(t, 70) },
            boxes: (c) => tied.forEach((sp, i) => {
              if (t < ev.ties[i] - 0.5) return;
              c.save(); c.translate([600, 1140, 1320][i], 668); c.scale(0.6, 0.6);
              drawBox(c, -66, -96, 132, 96, { string: sp }); c.restore();
            }),
          });
        });
        break;
      }
      case 'phone': {
        const k = ease.inOutCubic(clamp(lt / 3.2));
        withCam(ctx, { x: lerp(960, 1420, k), y: lerp(560, 520, k), z: lerp(1.3, 2.6, k), vx: lerp(960, 1360, k) }, () => {
          room(ctx, t, { door: 0, sky: '#8A8C90', crossed: t < ev.crossToday ? 13 : 14, circle: 1, circleAt: 13 });
          bdayTable(ctx, t, { plates: 1, cake: { candle: 0.16, cut: 1 }, nana: { look: 1, lookY: -0.6, mood: 'sad', tilt: -0.05, blink: blinkAt(t, 80) },
            boxes: (c) => [600, 1140, 1320].forEach((bx, i) => { c.save(); c.translate(bx, 668); c.scale(0.6, 0.6); drawBox(c, -66, -96, 132, 96, { string: 1 }); c.restore(); }) });
        });
        break;
      }
    }
    // dip to black at soft cuts (hard cuts into the waiting montage and the close-ups on the cake)
    const hardIn = sh.name === 'wait' || sh.name === 'candle' || sh.name === 'light';
    let a = hardIn ? 0 : 1 - clamp(lt / 0.45);
    if (!['bake', 'setTable', 'phone'].includes(sh.name)) a = Math.max(a, clamp((t - (sh.t1 - 0.35)) / 0.35));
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
