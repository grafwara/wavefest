/* Minispiele: Generator, Synchronisieren, Messplatz, Bass-Drop, Einlass-Karten.
   Jedes Spiel bekommt (host, task, api) und gibt eine Aufräumfunktion zurück.
   api.finish(ok, info) beendet die Aufgabe; api.card(...) wertet einzelne Karten im Arcade-Modus. */
window.Games = (() => {
  const fmt = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmt0 = x => Math.round(x).toLocaleString('de-DE');
  const rad = d => d * Math.PI / 180;
  const wrap180 = a => ((a + 180) % 360 + 360) % 360 - 180;
  const $ = (s, el) => el.querySelector(s);

  function loop(fn) {
    let raf = 0, last = performance.now(), alive = true;
    const step = now => { if (!alive) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; fn(dt, now / 1000); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }
  function keys(fn) { const h = e => fn(e); document.addEventListener('keydown', h); return () => document.removeEventListener('keydown', h); }

  /* ======================= Generator (5.6.1) ======================= */
  function gen(host, task, api) {
    const cfg = task.cfg, explore = cfg.mode === 'explore';
    const UH = 325;
    let alpha = 0;
    if (!explore) {
      do { alpha = 15 + Math.floor(Math.random() * 330); } while (cfg.targets.some(t => Math.abs(wrap180(alpha - t)) < 35));
    }
    let auto = false, checked = false, done = false;
    const visited = new Uint8Array(361);
    host.innerHTML = `
      <div class="gen">
        <div class="gen-row">
          <div class="cv-wrap"><canvas class="cv gen-cv" aria-label="Leiterschleife im Magnetfeld"></canvas><span class="cv-cap">Drehen: ziehen, Regler oder ← →</span></div>
          <div class="cv-wrap"><canvas class="cv gen-scope" aria-label="Oszilloskop"></canvas><span class="cv-cap" id="gU">${explore ? '' : 'Messgerät AUS'}</span></div>
        </div>
        <div class="gen-ctrl">
          <span class="angle">α = <b id="gA">0°</b></span>
          <input type="range" id="gR" min="0" max="359" step="1" value="${alpha}" aria-label="Drehwinkel α">
          ${explore ? '<button class="btn ghost small" id="gAuto" type="button">▶ Auto</button>' : '<button class="btn big" id="gChk" type="button">✓ PRÜFEN</button>'}
        </div>
      </div>`;
    const cv = $('.gen-cv', host), sc = $('.gen-scope', host), R = $('#gR', host), A = $('#gA', host), Uel = $('#gU', host);

    function mark(from, to) {
      const d = wrap180(to - from), n = Math.ceil(Math.abs(d));
      for (let i = 0; i <= n; i++) visited[Math.round((from + d * i / Math.max(1, n)) + 720) % 360] = 1;
    }
    function setAlpha(a, src) {
      a = ((Math.round(a) % 360) + 360) % 360;
      if (explore) mark(alpha, a);
      if (Math.floor(a / 45) !== Math.floor(alpha / 45)) api.sfx.tick();
      alpha = a;
      if (src !== 'range') R.value = a;
      if (explore && !done) {
        let c = 0; for (let i = 0; i < 360; i++) c += visited[i];
        if (c >= 352) { done = true; auto = false; api.sfx.good(); api.later(() => api.finish(true), 700); }
      }
    }
    if (explore) visited[0] = 1;

    R.oninput = () => { if (!checked) setAlpha(+R.value, 'range'); };
    let drag = false;
    const angFromEvt = e => { const r = cv.getBoundingClientRect(); const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; return (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360; };
    cv.onpointerdown = e => { if (checked) return; drag = true; cv.setPointerCapture(e.pointerId); setAlpha(angFromEvt(e)); };
    cv.onpointermove = e => { if (drag && !checked) setAlpha(angFromEvt(e)); };
    cv.onpointerup = cv.onpointercancel = () => { drag = false; };
    const offKeys = keys(e => {
      if (!api.active() || checked || e.target === R) return;
      if (e.key === 'ArrowRight') { setAlpha(alpha + (e.shiftKey ? 1 : 5)); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { setAlpha(alpha - (e.shiftKey ? 1 : 5)); e.preventDefault(); }
      if (e.key === 'Enter' && !explore) check();
    });
    const autoBtn = $('#gAuto', host);
    if (autoBtn) autoBtn.onclick = () => { auto = !auto; autoBtn.textContent = auto ? '❚❚ Stopp' : '▶ Auto'; api.sfx.click(); };
    const chk = $('#gChk', host);
    function check() {
      if (checked) return;
      checked = true; if (chk) chk.disabled = true; R.disabled = true;
      const ok = cfg.targets.some(t => Math.abs(wrap180(alpha - t)) <= 9);
      const u = UH * Math.sin(rad(alpha));
      Uel.innerHTML = `Messung: u = <b>${u >= 0 ? '+' : '−'}${fmt0(Math.abs(u))} V</b> bei α = ${alpha}°`;
      api.finish(ok, ok ? {} : { tag: task.tag });
    }
    if (chk) chk.onclick = check;

    const stop = loop(dt => {
      if (auto) setAlpha(alpha + 110 * dt);
      drawGen(); drawScope();
    });

    function drawGen() {
      const { ctx, w, h } = Scope.fit(cv);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#0b0820'; ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2 + 4, Rr = Math.min(w, h) * 0.28;
      const mw = Math.max(26, cx - Rr - 34), mh = Rr * 2.5;
      // Magnete
      ctx.fillStyle = '#d6324a'; ctx.fillRect(6, cy - mh / 2, mw, mh);
      ctx.fillStyle = '#2fb36b'; ctx.fillRect(w - 6 - mw, cy - mh / 2, mw, mh);
      ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(Rr * 0.42)}px Audiowide, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('N', 6 + mw / 2, cy); ctx.fillText('S', w - 6 - mw / 2, cy);
      // Feldlinien N → S
      ctx.strokeStyle = 'rgba(190,200,255,.35)'; ctx.lineWidth = 1.5; ctx.fillStyle = 'rgba(190,200,255,.55)';
      for (let k = -2; k <= 2; k++) {
        const y = cy + k * Rr * 0.48;
        ctx.beginPath(); ctx.moveTo(6 + mw, y); ctx.lineTo(w - 6 - mw, y); ctx.stroke();
        [0.25, 0.75].forEach(p => { const x = 6 + mw + (w - 12 - 2 * mw) * p; ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x - 4, y - 5); ctx.lineTo(x - 4, y + 5); ctx.fill(); });
      }
      // Bahn
      ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      // 0°-Bezug und Winkelbogen
      ctx.strokeStyle = 'rgba(255,210,61,.45)'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - Rr - 14); ctx.stroke(); ctx.setLineDash([]);
      if (alpha > 0) { ctx.strokeStyle = '#ffd23d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, Rr * 0.38, -Math.PI / 2, -Math.PI / 2 + rad(alpha)); ctx.stroke(); }
      ctx.fillStyle = '#ffd23d'; ctx.font = `600 ${Math.round(Rr * 0.2)}px Chakra Petch, sans-serif`;
      ctx.fillText('0°', cx + 12, cy - Rr - 14);
      // Leiterschleife
      const s = Math.sin(rad(alpha)), c = Math.cos(rad(alpha));
      const ax = cx + Rr * s, ay = cy - Rr * c, bx = cx - Rr * s, by = cy + Rr * c;
      ctx.strokeStyle = '#ff9a3d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
      // Geschwindigkeitspfeile
      const arrow = (x, y, dx, dy, col) => {
        const L = Rr * 0.55, ex = x + dx * L, ey = y + dy * L;
        ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
        const a = Math.atan2(dy, dx); ctx.beginPath(); ctx.moveTo(ex + Math.cos(a) * 8, ey + Math.sin(a) * 8); ctx.lineTo(ex + Math.cos(a + 2.5) * 9, ey + Math.sin(a + 2.5) * 9); ctx.lineTo(ex + Math.cos(a - 2.5) * 9, ey + Math.sin(a - 2.5) * 9); ctx.fill();
      };
      arrow(ax, ay, c, s, '#ffd23d'); arrow(bx, by, -c, -s, '#ffd23d');
      // Leiter mit Stromrichtung
      const cond = (x, y, sign) => {
        const r = Math.max(10, Rr * 0.16);
        if (explore) { ctx.save(); ctx.shadowColor = '#ffd23d'; ctx.shadowBlur = 22 * Math.abs(s); }
        ctx.fillStyle = '#b8642a'; ctx.strokeStyle = '#ffd9a8'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (explore) ctx.restore();
        if (!explore && !checked) return;
        ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 2.5;
        if (sign > 0.08) { ctx.beginPath(); ctx.arc(x, y, r * 0.25, 0, Math.PI * 2); ctx.fill(); }
        else if (sign < -0.08) { const k = r * 0.5; ctx.beginPath(); ctx.moveTo(x - k, y - k); ctx.lineTo(x + k, y + k); ctx.moveTo(x + k, y - k); ctx.lineTo(x - k, y + k); ctx.stroke(); }
      };
      cond(ax, ay, s); cond(bx, by, -s);
      ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(Rr * 0.2)}px Chakra Petch, sans-serif`;
      ctx.fillText('A', ax + s * Rr * 0.34 - c * Rr * 0.18, ay - c * Rr * 0.34 - s * Rr * 0.18);
      // Drehrichtung
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, Rr + 16, -Math.PI * 0.35, -Math.PI * 0.15); ctx.stroke();
      const ea = -Math.PI * 0.15, ex2 = cx + Math.cos(ea) * (Rr + 16), ey2 = cy + Math.sin(ea) * (Rr + 16);
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(ex2 + 5, ey2 - 6); ctx.lineTo(ex2 - 5, ey2 + 6); ctx.lineTo(ex2 + 8, ey2 + 5); ctx.fill();
      A.textContent = alpha + '°';
    }

    function drawScope() {
      const { ctx, w, h } = Scope.fit(sc);
      ctx.clearRect(0, 0, w, h);
      const px = 34, py = 10, gw = w - px - 18, gh = h - py - 26;
      Scope.grid(ctx, px, py, gw, gh, 8, 4);
      const X = a => px + gw * a / 360, Y = u => py + gh / 2 - (u / UH) * gh * 0.42;
      ctx.fillStyle = '#7dff6a'; ctx.font = '15px VT323, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      [0, 90, 180, 270, 360].forEach(a => ctx.fillText(a + '°', X(a), py + gh + 4));
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText('+û', px - 4, Y(UH)); ctx.fillText('0', px - 4, Y(0)); ctx.fillText('−û', px - 4, Y(-UH));
      if (!explore && !checked) {
        ctx.fillStyle = 'rgba(125,255,106,.55)'; ctx.textAlign = 'center'; ctx.font = '22px VT323, monospace';
        ctx.fillText('— MESSGERÄT AUS —', px + gw / 2, py + gh * 0.3);
        return;
      }
      if (explore) {
        ctx.save(); ctx.strokeStyle = '#7dff6a'; ctx.lineWidth = 2.5; ctx.shadowColor = '#7dff6a'; ctx.shadowBlur = 8; ctx.beginPath();
        let pen = false;
        for (let a = 0; a <= 360; a++) {
          if (visited[a % 360] && (a === 0 || visited[(a - 1) % 360])) { const x = X(a), y = Y(UH * Math.sin(rad(a))); if (pen) ctx.lineTo(x, y); else { ctx.moveTo(x, y); pen = true; } }
          else pen = false;
        }
        ctx.stroke(); ctx.restore();
      } else {
        const pts = []; for (let a = 0; a <= 360; a += 3) pts.push([X(a), Y(UH * Math.sin(rad(a)))]);
        Scope.line(ctx, pts, 'rgba(125,255,106,.45)', 1.5);
      }
      const u = UH * Math.sin(rad(alpha));
      ctx.fillStyle = '#ffd23d'; ctx.beginPath(); ctx.arc(X(alpha), Y(u), 6, 0, Math.PI * 2); ctx.fill();
      if (explore) Uel.innerHTML = `u = <b>${u >= 0 ? '+' : '−'}${fmt0(Math.abs(u))} V</b>`;
    }

    return () => { stop(); offKeys(); };
  }

  /* ======================= Synchronisieren ======================= */
  function sync(host, task, api) {
    const isN = task.cfg.display === 'n';
    const droop = (Math.random() < 0.5 ? -1 : 1) * (0.12 + Math.random() * 0.08);
    let set = isN ? 1500 : 32, f = isN ? 25 : 1000 / 32, fn = 50, pg = Math.random() * 360, pn = 0, tries = 0, locked = false, t = 0;
    host.innerHTML = `
      <div class="sync">
        <div class="sync-row">
          <div class="cv-wrap grow"><canvas class="cv sync-scope" aria-label="Oszilloskop Netz und Aggregat"></canvas>
            <span class="cv-cap"><i class="lg net"></i>Netz 50 Hz <i class="lg gen"></i>Aggregat</span></div>
          <div class="cv-wrap dialw"><canvas class="cv sync-dial" aria-label="Synchronoskop und Synchronlampen"></canvas><span class="cv-cap">Lampen dunkel + Zeiger oben = KUPPELN</span></div>
        </div>
        <div class="sync-ctrl">
          <div class="disp"><span>AGGREGAT ${isN ? '1 · DREHZAHL' : '2 · PERIODENDAUER'}</span><b id="sD">–</b></div>
          <div class="slider-row">
            <button class="btn ghost small" id="sM" type="button" aria-label="weniger">−</button>
            <input type="range" id="sR" ${isN ? 'min="0" max="4500" step="10"' : 'min="10" max="40" step="0.1"'} value="${set}" aria-label="Sollwert">
            <button class="btn ghost small" id="sP" type="button" aria-label="mehr">+</button>
          </div>
          <button class="btn big red" id="sGo" type="button">⚡ KUPPELN</button>
        </div>
        <div class="game-msg" id="sMsg">${isN ? 'Sollwert für die Drehzahl einstellen' : 'Sollwert für die Periodendauer einstellen'} – Versuche: 3</div>
      </div>`;
    const sc = $('.sync-scope', host), dial = $('.sync-dial', host), D = $('#sD', host), Rg = $('#sR', host), msg = $('#sMsg', host);
    Rg.oninput = () => { set = +Rg.value; };
    const step = isN ? 10 : 0.1;
    $('#sM', host).onclick = () => { set = Math.max(+Rg.min, +(set - step).toFixed(2)); Rg.value = set; api.sfx.click(); };
    $('#sP', host).onclick = () => { set = Math.min(+Rg.max, +(set + step).toFixed(2)); Rg.value = set; api.sfx.click(); };
    const offKeys = keys(e => {
      if (!api.active() || e.target === Rg) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { $('#sP', host).click(); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { $('#sM', host).click(); e.preventDefault(); }
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); go(); }
    });
    function go() {
      if (locked) return;
      const df = f - fn, dp = wrap180(pg - pn);
      if (Math.abs(df) <= 0.5 && Math.abs(dp) <= 30) {
        locked = true; api.sfx.klack(); api.later(() => api.sfx.hum(), 150);
        msg.innerHTML = '<b class="ok">KLACK – SYNCHRON!</b> Das Aggregat speist ins Netz ein.';
        api.later(() => api.finish(true), 900); return;
      }
      tries++;
      api.shake(host);
      if (Math.abs(df) > 0.5) { api.sfx.bad(); msg.innerHTML = `<b class="bad">Frequenz passt nicht!</b> Aggregat: ${fmt(f, 1)} Hz, Netz: 50 Hz. ${isN ? 'Welche Drehzahl gehört zu 50 Hz?' : 'Welche Periodendauer gehört zu 50 Hz?'}`; }
      else { api.sfx.boom(); msg.innerHTML = '<b class="bad">KNALL! Phase falsch.</b> Die Frequenz passt fast – warte, bis die Lampen dunkel sind.'; }
      if (tries >= 3) { locked = true; api.later(() => api.finish(false, { tag: Math.abs(df) > 0.5 ? task.tag : 'sync' }), 900); }
      else msg.innerHTML += ` <span class="muted">Noch ${3 - tries} Versuch${3 - tries === 1 ? '' : 'e'}.</span>`;
    }
    $('#sGo', host).onclick = go;

    const stop = loop(dt => {
      t += dt;
      fn = 50 + 0.04 * Math.sin(t * 0.5);
      if (locked && Math.abs(f - fn) <= 0.5) { f = fn; pg = pn; }
      else { const fs = isN ? set / 60 : 1000 / set; f += (fs + droop - f) * (1 - Math.exp(-dt / 0.9)); }
      pg = (pg + 360 * f * dt) % 360; pn = (pn + 360 * fn * dt) % 360;
      D.textContent = isN ? fmt0(Math.round(f * 60 / 10) * 10) + ' 1/min' : (f > 0.1 ? fmt(1000 / f, 1) : '∞') + ' ms';
      drawScope(); drawDial();
    });

    function drawScope() {
      const { ctx, w, h } = Scope.fit(sc);
      ctx.clearRect(0, 0, w, h);
      Scope.grid(ctx, 0, 0, w, h, 10, 6);
      const win = 0.04;
      const tr = (freq, ph, col) => { const pts = []; for (let x = 0; x <= w; x += 2) { const tau = -win + win * x / w; pts.push([x, h / 2 - Math.sin(rad(ph) + 2 * Math.PI * freq * tau) * h * 0.36]); } Scope.line(ctx, pts, col, 2.4); };
      // getriggert auf das Netz (wie ein echtes Oszi): Netzkurve steht, Aggregat driftet mit Δf
      tr(fn, 90, '#35f0ff'); tr(f, 90 + wrap180(pg - pn), '#ffd23d');
    }
    function drawDial() {
      const { ctx, w, h } = Scope.fit(dial);
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, r = Math.min(w * 0.42, h * 0.3), cy = r + 10;
      ctx.fillStyle = '#0b0820'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3a2a6e'; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = '#3dff8b'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, cy, r - 5, -Math.PI / 2 - rad(30), -Math.PI / 2 + rad(30)); ctx.stroke();
      const dp = wrap180(pg - pn);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(rad(dp)) * (r - 8), cy - Math.cos(rad(dp)) * (r - 8)); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
      const b = Math.abs(Math.sin(rad(dp) / 2));
      const ly = cy + r + 28, lr = Math.min(16, w / 10);
      [-1, 0, 1].forEach(k => {
        const x = cx + k * lr * 2.6;
        ctx.fillStyle = `rgba(255,${180 + 60 * b},80,${0.12 + 0.88 * b})`;
        ctx.save(); ctx.shadowColor = '#ffd23d'; ctx.shadowBlur = 25 * b; ctx.beginPath(); ctx.arc(x, ly, lr, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, ly, lr, 0, Math.PI * 2); ctx.stroke();
      });
    }
    return () => { stop(); offKeys(); };
  }

  /* ======================= Messplatz (Lernsituation) ======================= */
  function mess(host, task, api) {
    const SRC = [{ U: 12, uh: 17.0, vd: 5 }, { U: 24, uh: 33.9, vd: 10 }, { U: 48, uh: 67.9, vd: 20 }, { U: 230, uh: 325, vd: 100 }]
      .sort(() => Math.random() - 0.5).map((s, i) => Object.assign(s, { id: 'ABCD'[i], done: false }));
    let cur = null, t0 = 0, fin = false;
    host.innerHTML = `
      <div class="mess">
        <div class="trafos">${SRC.map(s => `<button class="trafo" data-id="${s.id}" type="button">${Pixel.svg('trafo', 44)}<span>Trafo ${s.id}</span></button>`).join('')}</div>
        <div class="mess-row">
          <div class="dmm"><div class="dmm-screen"><b id="mU">– – –</b><span>V~</span></div><div class="dmm-knob"></div><div class="dmm-label">MULTIMETER</div></div>
          <div class="cv-wrap grow"><canvas class="cv mess-scope" aria-label="Oszilloskop"></canvas><span class="cv-cap" id="mS">OSZILLOSKOP · kein Signal</span></div>
        </div>
        <table class="mtab"><thead><tr><th>Quelle</th><th>Multimeter U</th><th>Oszi û (Max)</th></tr></thead>
          <tbody>${SRC.map(s => `<tr id="row${s.id}"><td>Trafo ${s.id}</td><td>–</td><td>–</td></tr>`).join('')}</tbody></table>
      </div>`;
    const sc = $('.mess-scope', host);
    host.querySelectorAll('.trafo').forEach(b => {
      b.onclick = () => {
        const s = SRC.find(x => x.id === b.dataset.id);
        cur = s; t0 = performance.now(); api.sfx.select();
        host.querySelectorAll('.trafo').forEach(x => x.classList.toggle('on', x === b));
        $('#mU', host).textContent = s.U.toLocaleString('de-DE', { minimumFractionDigits: 1 });
        $('#mS', host).innerHTML = `CH1 ${s.vd} V/DIV · 5 ms/DIV · <b>Max: ${s.uh.toLocaleString('de-DE', { minimumFractionDigits: 1 })} V</b>`;
        const row = $('#row' + s.id, host);
        row.children[1].textContent = s.U.toLocaleString('de-DE', { minimumFractionDigits: 1 }) + ' V';
        row.children[2].textContent = s.uh.toLocaleString('de-DE', { minimumFractionDigits: 1 }) + ' V';
        row.classList.add('filled');
        s.done = true;
        if (!fin && SRC.every(x => x.done)) { fin = true; api.later(() => { api.sfx.good(); api.finish(true); }, 1400); }
      };
    });
    const stop = loop(() => {
      const { ctx, w, h } = Scope.fit(sc);
      ctx.clearRect(0, 0, w, h);
      Scope.grid(ctx, 0, 0, w, h, 10, 8);
      if (!cur) { const pts = [[0, h / 2], [w, h / 2]]; Scope.line(ctx, pts, '#7dff6a', 2); return; }
      const sweep = Math.min(1, (performance.now() - t0) / 900);
      const pts = [];
      for (let x = 0; x <= w * sweep; x += 2) pts.push([x, h / 2 - Math.sin(2 * Math.PI * (x / w) * 10 / 4) * (cur.uh / cur.vd) * (h / 8)]);
      Scope.line(ctx, pts, '#7dff6a', 2.4);
    });
    return () => stop();
  }

  /* ======================= Bass-Drop (f = 1 / T) ======================= */
  function bass(host, task, api) {
    const F = task.cfg.f;
    let T = 10, tries = 0, over = false, quiet = 0, ph = 0;
    host.innerHTML = `
      <div class="bass">
        <div class="bass-top"><div class="bass-target">ZIEL <b>${F.toLocaleString('de-DE')} Hz</b></div><div class="knob-read">T = <b id="bT">10,00</b> ms</div></div>
        <div class="cv-wrap"><canvas class="cv bass-scope" aria-label="Oszilloskop"></canvas><span class="cv-cap">ZEIT 2 ms/DIV</span></div>
        <div class="slider-row">
          <button class="btn ghost small" id="bM" type="button" aria-label="kürzer">−</button>
          <input type="range" id="bR" min="0.5" max="25" step="0.05" value="10" aria-label="Periodendauer T in ms">
          <button class="btn ghost small" id="bP" type="button" aria-label="länger">+</button>
        </div>
        <div class="row center"><button class="btn ghost" id="bL" type="button">♪ Anhören</button><button class="btn big" id="bD" type="button">💥 DROP!</button></div>
        <div class="game-msg" id="bMsg">Kleines T = hoher Ton. Großes T = tiefer Ton.</div>
      </div>`;
    const sc = $('.bass-scope', host), Rg = $('#bR', host), out = $('#bT', host), msg = $('#bMsg', host);
    const show = () => { out.textContent = T.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    const play = () => { if (!api.sfx.on) return; api.sfx.synth.start(1000 / T); quiet = 0.7; };
    Rg.oninput = () => { T = +Rg.value; show(); play(); };
    $('#bM', host).onclick = () => { T = Math.max(0.5, +(T - 0.05).toFixed(2)); Rg.value = T; show(); play(); };
    $('#bP', host).onclick = () => { T = Math.min(25, +(T + 0.05).toFixed(2)); Rg.value = T; show(); play(); };
    $('#bL', host).onclick = () => { if (!api.sfx.on) { msg.textContent = 'Ton ist aus (♪ oben rechts).'; return; } api.sfx.synth.start(1000 / T); quiet = 1.2; };
    const offKeys = keys(e => {
      if (!api.active() || e.target === Rg) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { $('#bP', host).click(); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { $('#bM', host).click(); e.preventDefault(); }
      if (e.key === 'Enter') drop();
    });
    function drop() {
      if (over) return;
      const f = 1000 / T, err = Math.abs(f - F) / F;
      api.sfx.synth.stop(); quiet = 0;
      if (err <= 0.025) {
        over = true; api.sfx.drop(); api.banner('DROP!', 'drop'); Stage.flash('#ff3dbb'); api.later(() => Stage.flash('#35f0ff'), 500);
        msg.innerHTML = `<b class="ok">BÄÄM!</b> T = ${out.textContent} ms → f = ${fmt0(f)} Hz.`;
        api.later(() => api.finish(true), 1300); return;
      }
      tries++; api.sfx.bad(); api.shake(host);
      msg.innerHTML = `<b class="bad">${f < F ? 'Zu tief!' : 'Zu hoch!'}</b> Dein Ton hat ${fmt0(f)} Hz. ${f < F ? 'T muss kleiner werden.' : 'T muss größer werden.'}`;
      if (tries >= 2) { over = true; api.later(() => api.finish(false, {}), 1100); }
      else msg.innerHTML += ' <span class="muted">Noch 1 Versuch.</span>';
    }
    $('#bD', host).onclick = drop;
    show();
    const stop = loop(dt => {
      if (quiet > 0) { quiet -= dt; if (quiet <= 0) api.sfx.synth.stop(); }
      ph += dt * 0.6;
      const { ctx, w, h } = Scope.fit(sc);
      ctx.clearRect(0, 0, w, h);
      Scope.grid(ctx, 0, 0, w, h, 10, 6);
      const pts = [];
      for (let x = 0; x <= w; x += 1) { const tms = 20 * x / w; pts.push([x, h / 2 - Math.sin(2 * Math.PI * (tms / T) - ph) * h * 0.36]); }
      Scope.line(ctx, pts, '#ff3dbb', 2);
    });
    return () => { stop(); offKeys(); api.sfx.synth.stop(); };
  }

  /* ======================= Einlass: Karten wischen ======================= */
  function swipe(host, task, api) {
    const fact = task.cfg.mode === 'fact';
    const cards = task.cfg.cards;
    const L = fact ? 'FAKE' : 'Scheitelwert û', Rr = fact ? 'FAKT' : 'Effektivwert U';
    let i = 0, right = 0, busy = false, cardStart = 0, cardDur = 9;
    host.innerHTML = `
      <div class="swipe ${fact ? 'fact' : 'sort'}">
        <div class="sw-head"><span id="swN"></span><span id="swS"></span></div>
        <div class="sw-stage">
          <div class="lane l">← ${L}</div><div class="lane r">${Rr} →</div>
          <div class="sw-card" id="swC" tabindex="-1"></div>
        </div>
        <div class="tbar sw-bar"><i id="swT"></i></div>
        <div class="sw-btns"><button class="btn red" id="swL" type="button">← ${L}</button><button class="btn green" id="swR" type="button">${Rr} →</button></div>
        <div class="game-msg" id="swF">Tasten ← → oder wischen</div>
      </div>`;
    const C = $('#swC', host), bar = $('#swT', host), fb = $('#swF', host);
    function show() {
      if (i >= cards.length) { const ok = right / cards.length >= 0.6; api.finish(ok, { arcade: true, right, total: cards.length }); return; }
      const c = cards[i];
      C.className = 'sw-card in'; C.style.transform = '';
      C.innerHTML = c.t.replace(/u_ss/g, Tasks.USS);
      $('#swN', host).textContent = `${i + 1} / ${cards.length}`;
      $('#swS', host).textContent = `${right} richtig`;
      cardDur = Math.max(5, 9 - i * 0.45); cardStart = performance.now(); busy = false;
    }
    function decide(side) {
      if (busy || i >= cards.length) return;
      busy = true;
      const c = cards[i];
      const want = fact ? (c.a ? 'R' : 'L') : c.a;
      const ok = side === want;
      const frac = Math.max(0, 1 - (performance.now() - cardStart) / (cardDur * 1000));
      if (ok) right++;
      $('#swS', host).textContent = `${right} richtig`;
      C.className = 'sw-card ' + (side === 'L' ? 'fly-l' : side === 'R' ? 'fly-r' : 'fly-d') + (ok ? ' good' : ' bad');
      const why = fact ? (c.ex || '').replace(/u_ss/g, Tasks.USS) : `Das gehört zu: <b>${want === 'L' ? 'Scheitelwert û' : 'Effektivwert U'}</b>`;
      fb.innerHTML = ok ? `<b class="ok">✓</b> ${why}` : `<b class="bad">${side ? '✗' : '⏱ Zu langsam!'}</b> ${why}`;
      api.card(ok, { id: c.id, topic: c.topic || 'werte', tag: ok ? '' : c.tag, frac, el: C });
      api.later(() => { i++; show(); }, ok ? 650 : 1700);
    }
    $('#swL', host).onclick = () => decide('L');
    $('#swR', host).onclick = () => decide('R');
    const offKeys = keys(e => { if (!api.active()) return; if (e.key === 'ArrowLeft') { e.preventDefault(); decide('L'); } if (e.key === 'ArrowRight') { e.preventDefault(); decide('R'); } });
    let sx = null;
    C.onpointerdown = e => { if (busy) return; sx = e.clientX; C.setPointerCapture(e.pointerId); C.classList.add('drag'); };
    C.onpointermove = e => { if (sx === null) return; const dx = e.clientX - sx; C.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; };
    C.onpointerup = C.onpointercancel = e => {
      if (sx === null) return; const dx = e.clientX - sx; sx = null; C.classList.remove('drag');
      if (Math.abs(dx) > 70) decide(dx < 0 ? 'L' : 'R'); else C.style.transform = '';
    };
    const stop = loop(() => {
      if (busy || i >= cards.length) return;
      const f = Math.max(0, 1 - (performance.now() - cardStart) / (cardDur * 1000));
      bar.style.width = (f * 100) + '%'; bar.classList.toggle('low', f < 0.3);
      if (f <= 0) decide('');
    });
    show();
    return () => { stop(); offKeys(); };
  }

  return { gen, sync, mess, bass, swipe };
})();
