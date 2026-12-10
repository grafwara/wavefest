/* Oszilloskop: statische Oszillogramme (SVG) und Hilfen für Live-Anzeigen (Canvas) */
window.Scope = (() => {
  let uid = 0;
  const fmt = x => (Math.round(x * 1000) / 1000).toLocaleString('de-DE', { maximumFractionDigits: 3 });
  const PH = '#7dff6a';

  /* sig: { vdiv, tdiv, amp (DIV), per (DIV), phase (Grad) }
     o:   { traces:[{amp, per, phase, color}], annot:'uh'|'uss'|'T', title, small } */
  function svg(sig, o = {}) {
    const D = 36, W = 10 * D, H = 8 * D, mx = 10, my = 10, cy = my + H / 2;
    const id = 'sg' + (++uid);
    let g = '';
    for (let i = 0; i <= 10; i++) g += `<line x1="${mx + i * D}" y1="${my}" x2="${mx + i * D}" y2="${my + H}"/>`;
    for (let j = 0; j <= 8; j++) g += `<line x1="${mx}" y1="${my + j * D}" x2="${mx + W}" y2="${my + j * D}"/>`;
    let ticks = '';
    for (let k = 0; k <= 50; k++) { const x = mx + k * D / 5; ticks += `<line x1="${x}" y1="${cy - 3}" x2="${x}" y2="${cy + 3}"/>`; }
    for (let k = 0; k <= 40; k++) { const y = my + k * D / 5; ticks += `<line x1="${mx + W / 2 - 3}" y1="${y}" x2="${mx + W / 2 + 3}" y2="${y}"/>`; }

    const traces = (o.traces || [sig]).map(tr => {
      let d = '';
      for (let x = 0; x <= W; x += 1.5) {
        const y = cy - tr.amp * D * Math.sin(2 * Math.PI * (x / D) / tr.per + (tr.phase || 0) * Math.PI / 180);
        d += (x ? 'L' : 'M') + (mx + x).toFixed(1) + ' ' + y.toFixed(1);
      }
      return `<path d="${d}" fill="none" stroke="${tr.color || PH}" stroke-width="2.4" filter="url(#${id})" stroke-linejoin="round"/>`;
    }).join('');

    let ann = '';
    if (o.annot) {
      const Y = '#ffd23d';
      const per = sig.per, ph = (sig.phase || 0) / 360;
      const xPeak = mx + D * per * (((0.25 - ph) % 1 + 1) % 1);
      const yTop = cy - sig.amp * D, yBot = cy + sig.amp * D;
      const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${Y}" stroke-width="2.5" marker-end="url(#${id}a)" marker-start="url(#${id}a)"/>`;
      if (o.annot === 'uh' || o.annot === 'uss') {
        ann += `<line x1="${mx}" y1="${yTop}" x2="${mx + W}" y2="${yTop}" stroke="${Y}" stroke-dasharray="4 4" opacity=".6"/>`;
        if (o.annot === 'uss') ann += `<line x1="${mx}" y1="${yBot}" x2="${mx + W}" y2="${yBot}" stroke="${Y}" stroke-dasharray="4 4" opacity=".6"/>`;
        const y2 = o.annot === 'uh' ? cy : yBot;
        ann += arrow(xPeak, yTop + 2, xPeak, y2 - 2);
        const lbl = o.annot === 'uh' ? `û = ${fmt(sig.amp)} DIV` : `u<tspan baseline-shift="sub" font-size="11">ss</tspan> = ${fmt(2 * sig.amp)} DIV`;
        const lx = xPeak > mx + W - 120 ? xPeak - 112 : xPeak + 8;
        ann += `<rect x="${lx - 3}" y="${(yTop + y2) / 2 - 15}" width="112" height="22" fill="#000" opacity=".75"/><text x="${lx}" y="${(yTop + y2) / 2 + 2}" fill="${Y}" font-size="16" font-family="Chakra Petch, sans-serif" font-weight="700">${lbl}</text>`;
      }
      if (o.annot === 'T') {
        const x0 = mx + D * per * (((-ph) % 1 + 1) % 1);
        const yb = my + 16;
        ann += `<line x1="${x0}" y1="${my}" x2="${x0}" y2="${my + H}" stroke="${Y}" stroke-dasharray="4 4" opacity=".6"/>`;
        ann += `<line x1="${x0 + per * D}" y1="${my}" x2="${x0 + per * D}" y2="${my + H}" stroke="${Y}" stroke-dasharray="4 4" opacity=".6"/>`;
        ann += arrow(x0 + 2, yb, x0 + per * D - 2, yb);
        ann += `<rect x="${x0 + per * D / 2 - 52}" y="${yb + 4}" width="104" height="22" fill="#000" opacity=".75"/><text x="${x0 + per * D / 2}" y="${yb + 21}" text-anchor="middle" fill="${Y}" font-size="16" font-family="Chakra Petch, sans-serif" font-weight="700">T = ${fmt(per)} DIV</text>`;
      }
    }

    const labels = o.traces && o.traces.length > 1 ? '' :
      `<text x="${mx + 4}" y="${my + H + 26}" fill="${PH}" font-size="17" font-family="VT323, monospace">CH1 ${fmt(sig.vdiv)} V/DIV</text>
       <text x="${mx + W - 4}" y="${my + H + 26}" text-anchor="end" fill="${PH}" font-size="17" font-family="VT323, monospace">ZEIT ${fmt(sig.tdiv)} ms/DIV</text>`;
    const title = o.title ? `<text x="${mx + 8}" y="${my + 22}" fill="#fff" font-size="20" font-family="Audiowide, sans-serif">${o.title}</text>` : '';
    return `<svg class="scope ${o.small ? 'small' : ''}" viewBox="0 0 ${W + 2 * mx} ${H + 2 * my + 26}" role="img" aria-label="Oszillogramm">
      <defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <marker id="${id}a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#ffd23d"/></marker></defs>
      <rect x="0" y="0" width="${W + 2 * mx}" height="${H + 2 * my + 26}" rx="10" fill="#03110a"/>
      <g stroke="rgba(125,255,106,.16)" stroke-width="1">${g}</g>
      <g stroke="rgba(125,255,106,.45)" stroke-width="1">${ticks}</g>
      ${traces}${ann}${title}${labels}
    </svg>`;
  }

  /* ---------- Canvas-Helfer ---------- */
  function fit(cv) {
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(10, r.width), h = Math.max(10, r.height);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function grid(ctx, x, y, w, h, cols = 10, rows = 8) {
    ctx.save();
    ctx.fillStyle = '#03110a'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(125,255,106,.16)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= cols; i++) { const X = Math.round(x + i * w / cols) + 0.5; ctx.moveTo(X, y); ctx.lineTo(X, y + h); }
    for (let j = 0; j <= rows; j++) { const Y = Math.round(y + j * h / rows) + 0.5; ctx.moveTo(x, Y); ctx.lineTo(x + w, Y); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(125,255,106,.45)';
    ctx.beginPath();
    const cy = y + h / 2, cx = x + w / 2;
    for (let k = 0; k <= cols * 5; k++) { const X = x + k * w / (cols * 5); ctx.moveTo(X, cy - 3); ctx.lineTo(X, cy + 3); }
    for (let k = 0; k <= rows * 5; k++) { const Y = y + k * h / (rows * 5); ctx.moveTo(cx - 3, Y); ctx.lineTo(cx + 3, Y); }
    ctx.stroke();
    ctx.restore();
  }

  function line(ctx, pts, color = PH, width = 2.5) {
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = 'round';
    ctx.shadowColor = color; ctx.shadowBlur = 8;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.stroke();
    ctx.restore();
  }

  return { svg, fit, grid, line, PH };
})();
