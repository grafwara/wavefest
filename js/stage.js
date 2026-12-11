/* Festival-Hintergrund: Bühne mit LED-Wand, Laser, Crowd – Pixel-Look in niedriger Auflösung */
window.Stage = (() => {
  const cv = document.getElementById('stage');
  if (!cv) return { set() {}, flash() {}, get level() { return 0; } };
  const ctx = cv.getContext('2d');
  const PX = 3;
  let W = 0, H = 0, stars = [], crowd = [], tents = [], sparks = [];
  const st = { level: 0, hype: 70, mode: 'normal', flash: 0, flashCol: '#35f0ff', villain: 'flatline' };
  const COLS = ['#ff3dbb', '#35f0ff', '#3dff8b', '#ffd23d', '#9b5cff'];
  const rand = (a, b) => a + Math.random() * (b - a);

  function resize() {
    W = Math.ceil(window.innerWidth / PX); H = Math.ceil(window.innerHeight / PX);
    cv.width = W; cv.height = H;
    stars = Array.from({ length: Math.round(W * H / 260) }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.6, p: Math.random() * 6, s: Math.random() < 0.15 ? 2 : 1 }));
    tents = [];
    for (let x = -10; x < W + 10; x += rand(14, 30)) tents.push({ x, w: rand(10, 22), h: rand(5, 11), flag: Math.random() < 0.35 });
    crowd = [];
    const rows = [{ y: 0.80, n: W / 4.2, sc: 0.75, c: '#1a0f33' }, { y: 0.88, n: W / 5, sc: 0.9, c: '#120a26' }, { y: 0.97, n: W / 6, sc: 1.1, c: '#09051a' }];
    rows.forEach((r, ri) => {
      for (let i = 0; i < r.n; i++) crowd.push({ x: (i + Math.random() * 0.8) * (W / r.n), y: H * r.y, sc: r.sc, c: r.c, ph: Math.random() * Math.PI * 2, arm: Math.random() < 0.4, row: ri, phone: Math.random() < 0.08 });
    });
  }

  function lerpCol(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const c = [16, 8, 0].map(s => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t));
    return `rgb(${c[0]},${c[1]},${c[2]})`;
  }

  let last = 0, t0 = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || now - last < 33) return;
    last = now;
    const t = (now - t0) / 1000;
    const lvl = st.level, boss = st.mode === 'boss', win = st.mode === 'win', lagB = boss && st.villain === 'lag';
    const night = Math.min(1, lvl / 3);
    const hor = H * 0.62;

    /* Himmel */
    const g = ctx.createLinearGradient(0, 0, 0, hor);
    g.addColorStop(0, lagB ? '#05021a' : boss ? '#12020a' : '#07031a');
    g.addColorStop(0.6, lagB ? '#24104a' : boss ? '#3a0716' : lerpCol('#3a1460', '#1a0838', night));
    g.addColorStop(1, lagB ? '#4a1a7a' : boss ? '#7a0f22' : lerpCol('#ff6a3d', '#4a1a6e', night));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, hor + 1);

    /* Sterne */
    const sa = 0.25 + 0.75 * night;
    stars.forEach(s => {
      ctx.globalAlpha = sa * (0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + s.p)));
      ctx.fillStyle = '#fff'; ctx.fillRect(Math.floor(s.x), Math.floor(s.y), s.s, s.s);
    });
    ctx.globalAlpha = 1;

    /* Synthwave-Sonne, die mit jeder Stunde weiter untergeht */
    if (lvl < 2 && !boss) {
      const r = Math.min(W, H) * 0.16, cx = W * 0.5, cy = hor + r * (0.15 + lvl * 0.55);
      for (let y = -r; y < r; y++) {
        const yy = cy + y; if (yy > hor) break;
        const stripe = y > 0 ? (Math.floor(y / 3) % 2 === 0) : true;
        if (!stripe) continue;
        const half = Math.sqrt(r * r - y * y);
        ctx.fillStyle = lerpCol('#ffd23d', '#ff3dbb', (y + r) / (2 * r));
        ctx.fillRect(Math.floor(cx - half), Math.floor(yy), Math.ceil(half * 2), 1);
      }
    }

    /* Boden + Zelte am Horizont */
    ctx.fillStyle = boss ? '#1a0410' : '#0d0620'; ctx.fillRect(0, hor, W, H - hor);
    ctx.fillStyle = boss ? '#22050f' : '#150a2c';
    tents.forEach(tn => {
      for (let i = 0; i < tn.h; i++) ctx.fillRect(Math.floor(tn.x + i * tn.w / (2 * tn.h)), Math.floor(hor - tn.h + i), Math.ceil(tn.w - i * tn.w / tn.h), 1);
      if (tn.flag) { ctx.fillRect(Math.floor(tn.x + tn.w / 2), Math.floor(hor - tn.h - 6), 1, 6); ctx.fillStyle = COLS[Math.floor(tn.x) % 5]; ctx.fillRect(Math.floor(tn.x + tn.w / 2) + 1, Math.floor(hor - tn.h - 6), 3, 2); ctx.fillStyle = boss ? '#22050f' : '#150a2c'; }
    });

    /* Bühne */
    const sw = Math.min(W * 0.62, 300), sh = Math.min(H * 0.36, 120);
    const sx = Math.floor(W / 2 - sw / 2), sy = Math.floor(H * 0.78 - sh);
    const beat = (t * 126 / 60) % 1, onBeat = beat < 0.12;
    // Lichtkegel
    if ((lvl >= 2 || win) && !boss) {
      ctx.globalCompositeOperation = 'lighter';
      [0.2, 0.8].forEach((p, i) => {
        const ax = sx + sw * p, ang = Math.sin(t * 0.7 + i * 2) * 0.5;
        const ex = ax + Math.sin(ang) * H * 0.5, ey = H;
        const gr = ctx.createLinearGradient(ax, sy, ex, ey);
        gr.addColorStop(0, i ? 'rgba(53,240,255,.35)' : 'rgba(255,61,187,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(ax, sy + 6); ctx.lineTo(ex - 40, ey); ctx.lineTo(ex + 40, ey); ctx.closePath(); ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';
    }
    // Laser
    const nLaser = boss ? 0 : (win ? 9 : lvl);
    if (nLaser) {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < nLaser; i++) {
        const ax = sx + sw * (0.1 + 0.8 * (i / Math.max(1, nLaser - 1 || 1))), ay = sy + 4;
        const ang = -Math.PI / 2 + Math.sin(t * (0.6 + i * 0.13) + i) * 0.9;
        ctx.strokeStyle = COLS[i % 5]; ctx.globalAlpha = 0.55; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + Math.cos(ang) * H * 1.2, ay + Math.sin(ang) * H * 1.2); ctx.stroke();
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    // Lautsprecher-Türme
    ctx.fillStyle = '#05030c';
    ctx.fillRect(sx - 22, sy + sh * 0.25, 18, sh * 0.75); ctx.fillRect(sx + sw + 4, sy + sh * 0.25, 18, sh * 0.75);
    ctx.fillStyle = '#2a2350';
    for (let k = 0; k < 4; k++) {
      [sx - 13, sx + sw + 13].forEach(cx => { const cy = sy + sh * 0.25 + 8 + k * (sh * 0.75 / 4); ctx.fillRect(cx - 4, cy - 4 + (onBeat && st.hype > 20 ? 1 : 0), 8, 8); });
    }
    // Traversen
    ctx.fillStyle = '#3a3a52';
    ctx.fillRect(sx, sy, sw, 4); ctx.fillRect(sx, sy, 4, sh); ctx.fillRect(sx + sw - 4, sy, 4, sh);
    ctx.fillStyle = '#5a5a78';
    for (let x = sx; x < sx + sw; x += 4) ctx.fillRect(x, sy + ((x / 4) % 2 ? 1 : 2), 2, 1);
    // LED-Wand
    const lx = sx + 8, ly = sy + 8, lw = sw - 16, lh = sh - 14;
    ctx.fillStyle = boss ? '#14020a' : '#0a0818'; ctx.fillRect(lx, ly, lw, lh);
    ctx.fillStyle = 'rgba(255,255,255,.04)';
    for (let y = ly; y < ly + lh; y += 2) ctx.fillRect(lx, y, lw, 1);
    const amp = boss ? 0 : (win ? 1 : lvl / 7);
    const mid = ly + lh / 2;
    if (lagB) {
      // DJ LAG: ruckelnde Wellen, der Strom (violett) hinkt 90° hinterher
      const tq = Math.floor(t * 2.2) / 2.2;
      for (let x = 0; x < lw; x++) {
        const a = x / lw * Math.PI * 4 - tq * 3;
        ctx.fillStyle = '#ffd23d'; ctx.fillRect(lx + x, Math.round(mid - Math.sin(a) * lh * 0.32), 1, 2);
        ctx.fillStyle = '#9b5cff'; ctx.fillRect(lx + x, Math.round(mid - Math.sin(a - Math.PI / 2) * lh * 0.24), 1, 2);
      }
      if (Math.floor(t * 1.3) % 3 === 0) { ctx.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.floor(t * 8) * Math.PI / 4; ctx.globalAlpha = 0.2 + 0.8 * (k / 8); ctx.fillRect(Math.round(lx + lw / 2 + Math.cos(a) * 6), Math.round(mid + Math.sin(a) * 6), 2, 2); } ctx.globalAlpha = 1; }
    }
    for (let x = 0; x < lw && !lagB; x++) {
      let y;
      if (boss) y = mid + (Math.random() < 0.03 ? rand(-6, 6) : 0);
      else y = mid - Math.sin(x / lw * Math.PI * 4 - t * 3) * amp * (lh * 0.38);
      ctx.fillStyle = boss ? '#ff3d5a' : COLS[Math.floor(x / lw * 5 + t * 0.5) % 5];
      ctx.globalAlpha = onBeat && !boss ? 1 : 0.85;
      ctx.fillRect(lx + x, Math.round(y), 1, 2);
    }
    ctx.globalAlpha = 1;
    if (st.flash > 0) { ctx.fillStyle = st.flashCol; ctx.globalAlpha = st.flash * 0.5; ctx.fillRect(lx, ly, lw, lh); ctx.globalAlpha = 1; st.flash = Math.max(0, st.flash - 0.08); }
    // Bühnenboden
    ctx.fillStyle = '#05030c'; ctx.fillRect(sx - 26, sy + sh, sw + 52, 5);

    /* Crowd */
    const jump = Math.max(0, st.hype - 15) / 85;
    crowd.forEach(p => {
      const bounce = Math.max(0, Math.sin(t * 126 / 60 * Math.PI * 2 + p.ph)) * jump * 4 * p.sc;
      const x = Math.floor(p.x), y = Math.floor(p.y - bounce);
      const s = p.sc;
      ctx.fillStyle = p.c;
      ctx.fillRect(x - Math.round(3 * s), y, Math.round(7 * s), Math.round(12 * s));
      ctx.fillRect(x - Math.round(1.5 * s), y - Math.round(4 * s), Math.round(4 * s), Math.round(4 * s));
      if (p.arm && st.hype > 45) {
        ctx.fillRect(x - Math.round(4 * s), y - Math.round(6 * s), 1, Math.round(7 * s));
        if (p.row === 2) ctx.fillRect(x + Math.round(4 * s), y - Math.round(6 * s), 1, Math.round(7 * s));
      }
      if (!boss && lvl > 0 && p.row < 2) { ctx.fillStyle = COLS[(p.row + Math.floor(t)) % 5]; ctx.globalAlpha = 0.35; ctx.fillRect(x - Math.round(1.5 * s), y - Math.round(4 * s), Math.round(4 * s), 1); ctx.globalAlpha = 1; }
      if (p.phone && st.hype > 30 && Math.sin(t * 2 + p.ph) > 0) { ctx.fillStyle = '#fff'; ctx.fillRect(x - Math.round(4 * s), y - Math.round(8 * s), 1, 2); }
    });

    /* Feuerwerk */
    if (win && Math.random() < 0.08) {
      const fx = rand(W * 0.1, W * 0.9), fy = rand(H * 0.08, H * 0.35), c = COLS[Math.floor(Math.random() * 5)];
      for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, v = rand(0.6, 1.4); sparks.push({ x: fx, y: fy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c }); }
    }
    sparks = sparks.filter(s => s.l > 0);
    sparks.forEach(s => { s.x += s.vx; s.y += s.vy; s.vy += 0.02; s.l -= 0.025; ctx.globalAlpha = s.l; ctx.fillStyle = s.c; ctx.fillRect(Math.floor(s.x), Math.floor(s.y), 1, 1); });
    ctx.globalAlpha = 1;

    /* Boss-Glitch */
    if (boss && Math.random() < 0.15) {
      const y = Math.floor(rand(0, H)), h = Math.floor(rand(1, 4));
      ctx.drawImage(cv, 0, y, W, h, Math.floor(rand(-6, 6)), y, W, h);
    }
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);

  return {
    set(o) { Object.assign(st, o); },
    flash(col = '#35f0ff') { st.flash = 1; st.flashCol = col; },
    get level() { return st.level; }
  };
})();
