/* Grafiken für Nacht 2 (SVG): Zweikanal-Oszillogramm, Zeigerdiagramm, X-f-Diagramme,
   Widerstands-/Leistungsdreieck, Weizenglas, RL-Schaltung. */
window.AC = (() => {
  let uid = 0;
  const COL = { y: '#ffd23d', c: '#35f0ff', p: '#ff3dbb', g: '#3dff8b', w: '#f3eeff', o: '#ff8a3d', m: '#a99bd6' };
  const FONT = 'font-family="Chakra Petch, sans-serif" font-weight="700"';
  const fmt = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('de-DE', { maximumFractionDigits: d });
  const rad = d => d * Math.PI / 180;

  function markers(id) {
    return '<defs>' + Object.entries(COL).map(([k, c]) =>
      `<marker id="${id}${k}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0 10 5 0 10z" fill="${c}"/></marker>`).join('') + '</defs>';
  }
  const arrow = (id, x1, y1, x2, y2, k, w = 3.2, dash = '') =>
    `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${COL[k]}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linecap="round" marker-end="url(#${id}${k})"/>`;
  const text = (x, y, s, k = 'w', size = 16, anchor = 'middle') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${COL[k]}" font-size="${size}" text-anchor="${anchor}" ${FONT}>${s}</text>`;
  const sub = s => `<tspan baseline-shift="sub" font-size="70%">${s}</tspan>`;

  /* ---------- Zweikanal-Oszillogramm: u (gelb) und i (cyan) ----------
     phi = Phasenlage von i gegenüber u in Grad (+90 = i eilt vor, −90 = i eilt nach) */
  function scope2(phi, o = {}) {
    const D = 36, nx = o.small ? 12 : 10, ny = o.small ? 7 : 8, W = nx * D, H = ny * D, mx = 10, my = 10, cy = my + H / 2, per = 4, off = per * D / 8, fb = o.small ? 30 : 26, fs = o.small ? 25 : 18;
    const id = 'ac' + (++uid);
    let g = '';
    for (let i = 0; i <= nx; i++) g += `<line x1="${mx + i * D}" y1="${my}" x2="${mx + i * D}" y2="${my + H}"/>`;
    for (let j = 0; j <= ny; j++) g += `<line x1="${mx}" y1="${my + j * D}" x2="${mx + W}" y2="${my + j * D}"/>`;
    const tr = (amp, ph, col) => {
      let d = '';
      for (let x = 0; x <= W; x += 1.5) d += (x ? 'L' : 'M') + (mx + x).toFixed(1) + ' ' + (cy - amp * D * Math.sin(2 * Math.PI * (x - off) / (per * D) + rad(ph))).toFixed(1);
      return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linejoin="round" filter="url(#${id}f)"/>`;
    };
    let ann = '';
    if (o.annot) {
      const xu = mx + off + per * D / 4, xi = mx + off + per * D * (0.25 - phi / 360);
      const yt = my + 18;
      ann += `<line x1="${xu}" y1="${my}" x2="${xu}" y2="${my + H}" stroke="${COL.y}" stroke-dasharray="4 4" opacity=".75"/>`;
      if (Math.abs(phi) > 1) {
        ann += `<line x1="${xi}" y1="${my}" x2="${xi}" y2="${my + H}" stroke="${COL.c}" stroke-dasharray="4 4" opacity=".75"/>`;
        const a = Math.min(xu, xi), b = Math.max(xu, xi);
        ann += `<line x1="${a + 3}" y1="${yt}" x2="${b - 3}" y2="${yt}" stroke="#fff" stroke-width="2"/>`;
        ann += `<rect x="${(a + b) / 2 - 62}" y="${yt + 4}" width="124" height="22" fill="#000" opacity=".8"/>` +
          text((a + b) / 2, yt + 21, phi < 0 ? 'i 90° später' : 'i 90° früher', 'w', 15);
      } else {
        ann += `<rect x="${xu + 6}" y="${yt - 2}" width="110" height="22" fill="#000" opacity=".8"/>` + text(xu + 61, yt + 14, 'gleichzeitig', 'w', 15);
      }
    }
    return `<svg class="scope ${o.small ? 'small' : ''}" viewBox="0 0 ${W + 2 * mx} ${H + 2 * my + fb}" role="img" aria-label="Oszillogramm mit Spannung und Strom">
      <defs><filter id="${id}f" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <rect x="0" y="0" width="${W + 2 * mx}" height="${H + 2 * my + fb}" rx="10" fill="#03110a"/>
      <g stroke="rgba(125,255,106,.16)" stroke-width="1">${g}</g>
      <line x1="${mx}" y1="${cy}" x2="${mx + W}" y2="${cy}" stroke="rgba(125,255,106,.45)"/>
      ${tr(3, 0, COL.y)}${tr(2, phi, COL.c)}${ann}
      <text x="${mx + 4}" y="${my + H + fb}" fill="${COL.y}" font-size="${fs}" font-family="VT323, monospace">CH1: Spannung u</text>
      <text x="${mx + W - 4}" y="${my + H + fb}" text-anchor="end" fill="${COL.c}" font-size="${fs}" font-family="VT323, monospace">CH2: Strom i</text>
    </svg>`;
  }

  /* ---------- Zeigerdiagramm U und I an einem Bauteil ---------- */
  function phasorUI(phi, o = {}) {
    const id = 'ac' + (++uid), ox = 90, oy = 110, L = 130, l = 90;
    const ix = ox + l * Math.cos(rad(phi)), iy = oy - l * Math.sin(rad(phi));
    let arc = '';
    if (Math.abs(phi) > 1) {
      const r = 34, ex = ox + r * Math.cos(rad(phi)), ey = oy - r * Math.sin(rad(phi));
      arc = `<path d="M${ox + r} ${oy} A ${r} ${r} 0 0 ${phi > 0 ? 0 : 1} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="#fff" stroke-width="1.6"/>` +
        text(ox + 44, oy + (phi > 0 ? -38 : 50), '90°', 'w', 14);
    }
    return `<svg class="phz-svg" viewBox="0 0 260 220" role="img" aria-label="Zeigerdiagramm">${markers(id)}
      <rect width="260" height="220" rx="10" fill="#0b0820"/>
      <line x1="20" y1="${oy}" x2="245" y2="${oy}" stroke="#3a2a6e"/><line x1="${ox}" y1="12" x2="${ox}" y2="208" stroke="#3a2a6e"/>
      ${arc}${arrow(id, ox, oy, ox + L, oy, 'y', 3.6)}${arrow(id, ox, oy, ix, iy, 'c', 3.6)}
      ${text(ox + L + 4, oy - 10, 'U', 'y', 18)}${text(ix + (phi === 0 ? 0 : 16), iy + (phi > 0 ? 6 : phi < 0 ? 4 : 26), 'I', 'c', 18)}
      <path d="M232 30 A 16 16 0 1 0 216 46" fill="none" stroke="${COL.m}" stroke-width="2" marker-end="url(#${id}m)"/>${text(200, 26, 'ω', 'm', 15)}
    </svg>`;
  }

  /* ---------- Widerstand über der Frequenz ---------- */
  function xf(kind) {
    const id = 'ac' + (++uid);
    const x0 = 22, y0 = 88, x1 = 142, y1 = 10;
    let d = '';
    if (kind === 'L') d = `M${x0} ${y0} L${x1 - 6} ${y1 + 8}`;
    else if (kind === 'R') d = `M${x0} 50 L${x1 - 6} 50`;
    else if (kind === 'D') d = `M${x0} ${y1 + 8} L${x1 - 6} ${y0 - 6}`;
    else { for (let u = 0.1; u <= 1.0001; u += 0.02) { const x = x0 + 4 + (x1 - x0 - 10) * u, y = y0 - 72 * Math.min(1, 0.1 / u); d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } }
    return `<svg class="xf-svg" viewBox="0 0 150 104" role="img" aria-label="Diagramm Widerstand über Frequenz">${markers(id)}
      ${arrow(id, x0, y0, x1, y0, 'm', 1.8)}${arrow(id, x0, y0, x0, y1 - 2, 'm', 1.8)}
      ${text(x1 - 2, y0 + 14, 'f', 'm', 13)}${text(x0 + 6, y1 + 4, 'Ω', 'm', 12, 'start')}
      <path d="${d}" fill="none" stroke="${COL.p}" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`;
  }

  /* ---------- rechtwinkliges Dreieck (Widerstand oder Leistung) ---------- */
  function tri(o = {}) {
    const id = 'ac' + (++uid);
    const a = o.a || 'R', b = o.b || `X${sub('L')}`, c = o.c || 'Z';
    const O = [34, 130], A = [196, 130], B = [196, 30];
    return `<svg class="tri-svg" viewBox="0 0 250 160" role="img" aria-label="Dreieck">${markers(id)}
      <path d="M${A[0] - 14} ${A[1]} V${A[1] - 14} H${A[0]}" fill="none" stroke="${COL.m}" stroke-width="1.5"/>
      <line x1="${O[0]}" y1="${O[1]}" x2="${A[0]}" y2="${A[1]}" stroke="${COL.y}" stroke-width="4"/>
      <line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${COL.p}" stroke-width="4"/>
      <line x1="${O[0]}" y1="${O[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${COL.g}" stroke-width="4"/>
      <path d="M${O[0] + 40} ${O[1]} A 40 40 0 0 0 ${(O[0] + 40 * Math.cos(Math.atan2(100, 162))).toFixed(1)} ${(O[1] - 40 * Math.sin(Math.atan2(100, 162))).toFixed(1)}" fill="none" stroke="#fff" stroke-width="1.6"/>
      ${text(O[0] + 54, O[1] - 8, 'φ', 'w', 15)}
      ${text((O[0] + A[0]) / 2, O[1] + 22, a, 'y', 17)}${text(A[0] + 10, (A[1] + B[1]) / 2 + 6, b, 'p', 17, 'start')}${text((O[0] + B[0]) / 2 - 14, (O[1] + B[1]) / 2 - 10, c, 'g', 17)}
    </svg>`;
  }

  /* ---------- Weizenglas: Schaum = Q, Bier = P, ganzes Glas = S ---------- */
  function glass(o = {}) {
    const id = 'ac' + (++uid), L = o.labels || 'abc';
    const outline = 'M68 236 C64 200 56 150 54 110 C52 80 52 50 58 20 L122 20 C128 50 128 80 126 110 C124 150 116 200 112 236 Z';
    const lab = L === 'pqs' ? ['Q', 'P', 'S'] : ['A', 'B', 'C'];
    const bubbles = [[70, 40, 6], [88, 34, 7], [106, 42, 6], [78, 58, 5], [98, 60, 6], [114, 64, 4], [66, 74, 4], [86, 80, 5]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/>`).join('');
    const brk = (x, ya, yb, s, col) => `<path d="M${x} ${ya} h8 V${yb} h-8" fill="none" stroke="${col}" stroke-width="2.5"/>` + text(x + 22, (ya + yb) / 2 + 6, s, col === COL.w ? 'w' : col === COL.y ? 'y' : 'c', 20);
    return `<svg class="glass-svg" viewBox="0 0 230 260" role="img" aria-label="Weizenglas mit Bier und Schaum">
      <defs><clipPath id="${id}c"><path d="${outline}"/></clipPath>
        <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf4a"/><stop offset="1" stop-color="#d88a12"/></linearGradient></defs>
      <g clip-path="url(#${id}c)">
        <rect x="40" y="96" width="100" height="150" fill="url(#${id}b)"/>
        <rect x="40" y="26" width="100" height="72" fill="#fff6e0"/>${bubbles}
        ${[120, 150, 180, 205, 225].map((y, i) => `<circle cx="${70 + (i * 13) % 36}" cy="${y}" r="2.2" fill="#fff" opacity=".6"/>`).join('')}
      </g>
      <path d="${outline}" fill="none" stroke="#cfe8ff" stroke-width="3" opacity=".9"/>
      <ellipse cx="90" cy="240" rx="30" ry="6" fill="none" stroke="#cfe8ff" stroke-width="3" opacity=".9"/>
      ${brk(140, 26, 94, lab[0], COL.c)}${brk(140, 100, 234, lab[1], COL.y)}${brk(186, 26, 234, lab[2], COL.w)}
    </svg>`;
  }

  /* ---------- RL-Reihenschaltung mit Messstellen ---------- */
  function circuitRL(v = {}) {
    const id = 'ac' + (++uid);
    const on = k => v[k] !== undefined && v[k] !== null;
    const col = k => (v.hi === k ? 'y' : on(k) ? 'g' : 'm');
    const val = (k, u) => (on(k) ? ` = ${fmt(v[k], u === 'A' ? 2 : 1)} ${u}` : '');
    return `<svg class="circ-svg" viewBox="0 0 380 210" role="img" aria-label="Reihenschaltung aus Lampe und Drossel">${markers(id)}
      <g stroke="#cfd3ff" stroke-width="2.5" fill="none">
        <path d="M50 88 V40 H112"/><path d="M178 40 H222"/><path d="M288 40 H330 V92"/><path d="M330 128 V176 H50 V132"/>
        <rect x="112" y="28" width="66" height="24" rx="2"/>
        <circle cx="50" cy="110" r="22"/><path d="M38 110 q6 -10 12 0 t12 0"/>
        <circle cx="330" cy="110" r="18"/>
      </g>
      <rect x="222" y="28" width="66" height="24" rx="2" fill="#cfd3ff"/>
      ${text(145, 22, 'Lampe (R)', 'w', 13)}${text(255, 22, 'Drossel (L)', 'w', 13)}
      ${text(330, 116, 'A', v.hi === 'I' ? 'y' : 'w', 17)}
      ${arrow(id, 116, 72, 174, 72, col('UR'), 2.6)}${text(145, 94, `U${sub('R')}${val('UR', 'V')}`, col('UR'), 14)}
      ${arrow(id, 226, 72, 284, 72, col('UL'), 2.6)}${text(255, 94, `U${sub('L')}${val('UL', 'V')}`, col('UL'), 14)}
      ${arrow(id, 16, 148, 16, 72, col('U'), 2.6)}${text(24, 202, `U${val('U', 'V')} (Netz 50 Hz)`, col('U'), 14, 'start')}
      ${text(352, 150, `I${val('I', 'A')}`, col('I'), 14, 'end')}
    </svg>`;
  }

  return { scope2, phasorUI, xf, tri, glass, circuitRL, fmt };
})();
