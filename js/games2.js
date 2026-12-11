/* Minispiele für Nacht 2: Frequenz-Labor, Zeiger drehen, Messplätze, Zeiger-Baukasten, R-L-C-Sortierer.
   Gleiche Schnittstelle wie js/games.js: (host, task, api) → Aufräumfunktion. */
(() => {
  const $ = (s, el) => el.querySelector(s);
  const fmt = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
  const fmtA = x => (Math.round(x * 10) / 10).toLocaleString('de-DE', { maximumFractionDigits: 1 });
  const rad = d => d * Math.PI / 180;
  const wrap180 = a => ((a + 180) % 360 + 360) % 360 - 180;
  const sub = s => `<sub>${s}</sub>`;

  function loop(fn) {
    let raf = 0, last = performance.now(), alive = true;
    const step = now => { if (!alive) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; fn(dt, now / 1000); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => { alive = false; cancelAnimationFrame(raf); };
  }
  function keys(fn) { const h = e => fn(e); document.addEventListener('keydown', h); return () => document.removeEventListener('keydown', h); }
  function arrowTo(ctx, x1, y1, x2, y2, col, w = 4) {
    const a = Math.atan2(y2 - y1, x2 - x1), hl = 8 + w * 2;
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.shadowColor = col; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * hl * 0.6, y2 - Math.sin(a) * hl * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - Math.cos(a - 0.42) * hl, y2 - Math.sin(a - 0.42) * hl); ctx.lineTo(x2 - Math.cos(a + 0.42) * hl, y2 - Math.sin(a + 0.42) * hl); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function label(ctx, s, x, y, col, size = 16, align = 'center', sb = '') {
    ctx.save(); ctx.fillStyle = col; ctx.font = `700 ${size}px Chakra Petch, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#000'; ctx.shadowBlur = 4;
    if (!sb) { ctx.fillText(s, x, y); ctx.restore(); return; }
    const w1 = ctx.measureText(s).width; ctx.font = `700 ${Math.round(size * 0.7)}px Chakra Petch, sans-serif`;
    const w2 = ctx.measureText(sb).width, x0 = align === 'center' ? x - (w1 + w2) / 2 : x;
    ctx.textAlign = 'left'; ctx.fillText(sb, x0 + w1, y + size * 0.3);
    ctx.font = `700 ${size}px Chakra Petch, sans-serif`; ctx.fillText(s, x0, y); ctx.restore();
  }

  /* ======================= Frequenz-Labor: R, L oder C? ======================= */
  function flab(host, task, api) {
    const U = 12, R = 100, L = 1 / Math.PI, C = 1 / (2 * Math.PI * 50 * 100); // bei 50 Hz alle drei 100 Ω
    const kinds = Tasks.rnd.shuffle(['R', 'L', 'C']);
    const boxes = kinds.map((k, i) => ({ id: 'ABC'[i], k, pick: '' }));
    const FMIN = 10, FMAX = 500, posOf = f => 1000 * Math.log(f / FMIN) / Math.log(FMAX / FMIN), fOf = p => FMIN * Math.pow(FMAX / FMIN, p / 1000);
    let pos = posOf(50), f = 50, over = false, fLo = 50, fHi = 50;
    const X = k => (k === 'R' ? R : k === 'L' ? 2 * Math.PI * f * L : 1 / (2 * Math.PI * f * C));
    host.innerHTML = `
      <div class="flab">
        <div class="flab-gen">
          <div class="disp"><span>FUNKTIONSGENERATOR · U = 12 V~</span><b>f = <i id="fF">50</i> Hz</b></div>
          <div class="slider-row">
            <button class="btn ghost small" id="fM" type="button" aria-label="Frequenz kleiner">−</button>
            <input type="range" id="fR" min="0" max="1000" step="1" value="${pos}" aria-label="Frequenz">
            <button class="btn ghost small" id="fP" type="button" aria-label="Frequenz größer">+</button>
          </div>
          <div class="flab-scale"><span>10 Hz</span><span>50 Hz</span><span>500 Hz</span></div>
        </div>
        <div class="flab-boxes">${boxes.map(b => `
          <div class="fbox" id="bx${b.id}">
            <div class="fbox-top"><span class="fbox-name">Kiste ${b.id}</span><span class="lamp" id="lp${b.id}"></span></div>
            <div class="amm"><b id="ia${b.id}">120</b><span>mA</span></div>
            <div class="ibar"><i id="ib${b.id}"></i></div>
            <div class="pick">${['R', 'L', 'C'].map(k => `<button type="button" class="pk" data-b="${b.id}" data-k="${k}" aria-label="Kiste ${b.id} ist ${k}">${k}</button>`).join('')}</div>
          </div>`).join('')}</div>
        <div class="row center"><button class="btn big" id="fChk" type="button" disabled>✓ ZUORDNUNG PRÜFEN</button></div>
        <div class="game-msg" id="fMsg">Bei 50 Hz zeigen alle drei Kisten denselben Strom. Dreh an der Frequenz!</div>
      </div>`;
    const Rg = $('#fR', host), chk = $('#fChk', host), msg = $('#fMsg', host);
    function update() {
      f = Math.round(fOf(pos));
      fLo = Math.min(fLo, f); fHi = Math.max(fHi, f);
      $('#fF', host).textContent = f.toLocaleString('de-DE');
      boxes.forEach(b => {
        const I = U / X(b.k) * 1000; // mA
        $('#ia' + b.id, host).textContent = I >= 1000 ? fmt(I / 1000, 2).replace(/,?0+$/, '') + ' A' : I >= 100 ? Math.round(I) : fmt(I, 1);
        $('#ia' + b.id, host).nextElementSibling.textContent = I >= 1000 ? '' : 'mA';
        $('#ib' + b.id, host).style.width = Math.min(100, I / 6) + '%';
        const lp = $('#lp' + b.id, host); const g = Math.min(1, I / 300);
        lp.style.opacity = (0.15 + 0.85 * g).toFixed(2); lp.style.boxShadow = `0 0 ${Math.round(4 + 22 * g)}px rgba(255,210,61,${(0.3 + 0.7 * g).toFixed(2)})`;
      });
      if (fHi - fLo > 80 && !over && /Dreh/.test(msg.textContent)) msg.textContent = 'Gut beobachtet? Jetzt jede Kiste mit R, L oder C beschriften.';
    }
    const setPos = p => { pos = Math.max(0, Math.min(1000, p)); Rg.value = pos; update(); };
    Rg.oninput = () => { pos = +Rg.value; update(); };
    $('#fM', host).onclick = () => { setPos(pos - 30); api.sfx.click(); };
    $('#fP', host).onclick = () => { setPos(pos + 30); api.sfx.click(); };
    host.querySelectorAll('.pk').forEach(btn => {
      btn.onclick = () => {
        if (over) return;
        const b = boxes.find(x => x.id === btn.dataset.b);
        b.pick = btn.dataset.k; api.sfx.select();
        host.querySelectorAll(`.pk[data-b="${b.id}"]`).forEach(x => x.classList.toggle('on', x === btn));
        chk.disabled = !boxes.every(x => x.pick);
      };
    });
    const NAME = { R: 'der Widerstand R', L: 'die Spule L', C: 'der Kondensator C' };
    function check() {
      if (over || chk.disabled) return;
      over = true; chk.disabled = true;
      host.querySelectorAll('.pk').forEach(x => { x.disabled = true; });
      const wrong = boxes.filter(b => b.pick !== b.k);
      boxes.forEach(b => { $('#bx' + b.id, host).classList.add(b.pick === b.k ? 'right' : 'wrong'); });
      if (!wrong.length) { api.sfx.good(); msg.innerHTML = '<b class="ok">Alle richtig beschriftet!</b>'; api.later(() => api.finish(true), 900); return; }
      api.sfx.bad();
      const sol = boxes.map(b => `Kiste ${b.id} ist ${NAME[b.k]}`).join(', ');
      msg.innerHTML = `<b class="bad">Nicht ganz.</b> ${sol}.`;
      api.later(() => api.finish(false, { tag: task.tag, msg: `Auflösung: ${sol}. Tipp: Bei hoher Frequenz sinkt der Strom durch die Spule und steigt beim Kondensator.` }), 1400);
    }
    chk.onclick = check;
    const offKeys = keys(e => {
      if (!api.active() || e.target === Rg) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setPos(pos + 30); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setPos(pos - 30); e.preventDefault(); }
      if (e.key === 'Enter') check();
    });
    update();
    return () => offKeys();
  }

  /* ======================= Zeiger drehen: Phasenlage an R, L, C ======================= */
  function phasor(host, task, api) {
    const rounds = task.cfg.rounds;
    const NAME = { R: 'OHMSCHER WIDERSTAND R', L: 'SPULE L', C: 'KONDENSATOR C' };
    const WANT = { R: 0, L: -90, C: 90 };
    let ri = 0, phi = 0, shown = 0, busy = false, drag = false, errs = [];
    host.innerHTML = `
      <div class="phz">
        <div class="phz-head"><span>Bauteil <b id="pzN"></b></span><span class="phz-comp" id="pzC"></span></div>
        <div class="gen-row">
          <div class="cv-wrap"><canvas class="cv gen-cv phz-cv" aria-label="Zeigerdiagramm"></canvas><span class="cv-cap">Zeiger I ziehen, Regler oder ← →</span></div>
          <div class="cv-wrap"><canvas class="cv gen-scope phz-scope" aria-label="Liniendiagramm"></canvas><span class="cv-cap"><i class="lg u"></i>Spannung u <i class="lg i"></i>Strom i</span></div>
        </div>
        <div class="gen-ctrl">
          <span class="angle">I: <b id="pzA"></b></span>
          <input type="range" id="pzR" min="-180" max="180" step="15" value="0" aria-label="Winkel des Stromzeigers">
          <button class="btn big" id="pzG" type="button">✓ PRÜFEN</button>
        </div>
        <div class="game-msg" id="pzM"></div>
      </div>`;
    const cv = $('.phz-cv', host), sc = $('.phz-scope', host), Rg = $('#pzR', host), A = $('#pzA', host), msg = $('#pzM', host), go = $('#pzG', host);
    const rel = p => (p === 0 ? 'in Phase mit U' : p < 0 ? `eilt U um ${-p}° nach` : `eilt U um ${p}° vor`);
    function startRound() {
      const k = rounds[ri];
      do { phi = 15 * Math.round((Math.random() * 300 - 150) / 15); } while (Math.abs(wrap180(phi - WANT[k])) < 45);
      shown = phi; busy = false; Rg.value = phi; Rg.disabled = false; go.disabled = false;
      $('#pzN', host).textContent = `${ri + 1}/${rounds.length}`;
      $('#pzC', host).textContent = NAME[k];
      msg.textContent = 'Die Spannung U liegt waagerecht. Wohin gehört der Strom-Zeiger I?';
    }
    function setPhi(p) { if (busy) return; phi = Math.max(-180, Math.min(180, 15 * Math.round(p / 15))); if (phi === -180) phi = 180; Rg.value = phi; }
    Rg.oninput = () => setPhi(+Rg.value);
    const angFromEvt = e => { const r = cv.getBoundingClientRect(); const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; return Math.atan2(-dy, dx) * 180 / Math.PI; };
    cv.onpointerdown = e => { if (busy) return; drag = true; cv.setPointerCapture(e.pointerId); setPhi(angFromEvt(e)); };
    cv.onpointermove = e => { if (drag) setPhi(angFromEvt(e)); };
    cv.onpointerup = cv.onpointercancel = () => { drag = false; };
    function check() {
      if (busy) return;
      busy = true; go.disabled = true; Rg.disabled = true;
      const k = rounds[ri], ok = Math.abs(wrap180(phi - WANT[k])) <= 7;
      if (ok) { api.sfx.good(); msg.innerHTML = `<b class="ok">Richtig!</b> ${k === 'R' ? 'Am Widerstand sind u und i in Phase.' : k === 'L' ? 'Spule: Der Strom kommt 90° zu spät.' : 'Kondensator: Der Strom ist 90° früher da.'}`; }
      else {
        errs.push(k); api.sfx.bad(); api.shake(host);
        msg.innerHTML = `<b class="bad">Falsch.</b> ${k === 'R' ? 'Am Widerstand gibt es keine Verschiebung: I liegt auf U.' : k === 'L' ? 'An der Spule eilt der Strom 90° <b>nach</b>: Zeiger nach unten.' : 'Am Kondensator eilt der Strom 90° <b>vor</b>: Zeiger nach oben.'}`;
        phi = WANT[k]; Rg.value = phi;
      }
      api.later(() => {
        ri++;
        if (ri < rounds.length) { startRound(); return; }
        const tag = errs.includes('R') ? 'phase_r' : errs.length ? 'phase_lc' : '';
        api.finish(!errs.length, errs.length ? { tag, msg: `Fehler bei: ${errs.map(x => NAME[x].toLowerCase().replace(/^\w|\s\w/g, c => c.toUpperCase())).join(', ')}.` } : {});
      }, ok ? 1300 : 2400);
    }
    go.onclick = check;
    const offKeys = keys(e => {
      if (!api.active() || e.target === Rg) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { setPhi(phi + 15); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { setPhi(phi - 15); e.preventDefault(); }
      if (e.key === 'Enter') check();
    });
    startRound();
    const stop = loop(dt => {
      shown += wrap180(phi - shown) * Math.min(1, dt * 14);
      A.textContent = `φ = ${phi > 0 ? '+' : ''}${phi}° · ${rel(phi)}`;
      drawPh(); drawLine();
    });
    function drawPh() {
      const { ctx, w, h } = Scope.fit(cv);
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#0b0820'; ctx.fillRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.38;
      ctx.strokeStyle = '#3a2a6e'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(10, cy); ctx.lineTo(w - 10, cy); ctx.moveTo(cx, 8); ctx.lineTo(cx, h - 8); ctx.stroke();
      ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.8, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      if (Math.abs(shown) > 2) {
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, r * 0.32, 0, -rad(shown), shown > 0); ctx.stroke();
        label(ctx, 'φ', cx + Math.cos(rad(shown / 2)) * r * 0.45, cy - Math.sin(rad(shown / 2)) * r * 0.45, '#fff', 14);
      }
      arrowTo(ctx, cx, cy, cx + r, cy, '#ffd23d', 4.5); label(ctx, 'U', cx + r + 4, cy - 16, '#ffd23d', 18);
      const ix = cx + Math.cos(rad(shown)) * r * 0.8, iy = cy - Math.sin(rad(shown)) * r * 0.8;
      arrowTo(ctx, cx, cy, ix, iy, '#35f0ff', 4.5);
      label(ctx, 'I', ix + Math.cos(rad(shown)) * 16, iy - Math.sin(rad(shown)) * 16, '#35f0ff', 18);
      ctx.fillStyle = '#35f0ff'; ctx.beginPath(); ctx.arc(ix, iy, 7, 0, Math.PI * 2); ctx.fill();
      // Drehsinn
      ctx.strokeStyle = 'rgba(169,155,214,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(w - 30, 28, 13, Math.PI * 0.1, Math.PI * 1.6, true); ctx.stroke();
      label(ctx, 'ω', w - 30, 29, 'rgba(169,155,214,.9)', 13);
    }
    function drawLine() {
      const { ctx, w, h } = Scope.fit(sc);
      ctx.clearRect(0, 0, w, h);
      const px = 30, py = 10, gw = w - px - 14, gh = h - py - 26;
      Scope.grid(ctx, px, py, gw, gh, 8, 4);
      const X = a => px + gw * a / 360, Y = v => py + gh / 2 - v * gh * 0.4;
      ctx.fillStyle = '#7dff6a'; ctx.font = '15px VT323, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      [0, 90, 180, 270, 360].forEach(a => ctx.fillText(a + '°', X(a), py + gh + 4));
      const pu = [], pi = [];
      for (let a = 0; a <= 360; a += 3) { pu.push([X(a), Y(Math.sin(rad(a)))]); pi.push([X(a), Y(0.65 * Math.sin(rad(a + shown)))]); }
      Scope.line(ctx, pu, '#ffd23d', 2.4); Scope.line(ctx, pi, '#35f0ff', 2.4);
      // Maxima markieren
      const am = ((90 - shown) % 360 + 360) % 360;
      ctx.fillStyle = '#ffd23d'; ctx.beginPath(); ctx.arc(X(90), Y(1), 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#35f0ff'; ctx.beginPath(); ctx.arc(X(am), Y(0.65), 5, 0, Math.PI * 2); ctx.fill();
    }
    return () => { stop(); offKeys(); };
  }

  /* ======================= Multimeter-Helfer ======================= */
  const dmm = (unitId = 'mUnit') => `<div class="dmm"><div class="dmm-screen"><b id="mU">– – –</b><span id="${unitId}">V~</span></div><div class="dmm-knob"></div><div class="dmm-label">MULTIMETER</div></div>`;

  /* ======================= Messplatz RL-Reihenschaltung ======================= */
  function messrl(host, task, api) {
    const v = task.cfg;
    const IT = [
      { id: 'UR', btn: `U${sub('R')} an der Lampe`, label: `U${sub('R')} (Lampe)`, val: v.UR, unit: 'V', d: 1 },
      { id: 'UL', btn: `U${sub('L')} an der Drossel`, label: `U${sub('L')} (Drossel)`, val: v.UL, unit: 'V', d: 1 },
      { id: 'U', btn: 'U gesamt', label: 'U (gesamt)', val: v.U, unit: 'V', d: 1 },
      { id: 'I', btn: 'Strom I', label: 'I', val: v.I, unit: 'A', d: 2 }
    ];
    const got = {};
    let fin = false;
    host.innerHTML = `
      <div class="mess2">
        <div class="mess-row">
          <div class="circ grow" id="mcC">${AC.circuitRL({})}</div>
          ${dmm()}
        </div>
        <div class="mbtns">${IT.map(it => `<button type="button" class="mbtn" data-id="${it.id}">${it.btn}</button>`).join('')}</div>
        <table class="mtab"><thead><tr><th>Messgröße</th><th>Wert</th></tr></thead><tbody>
          ${IT.map(it => `<tr id="mr${it.id}"><td>${it.label}</td><td>–</td></tr>`).join('')}
          <tr class="sum" id="mrSum" hidden><td>U${sub('R')} + U${sub('L')}</td><td></td></tr></tbody></table>
        <div class="game-msg" id="mMsg">Miss alle vier Werte: Klick auf die Messstellen.</div>
      </div>`;
    host.querySelectorAll('.mbtn').forEach(b => {
      b.onclick = () => {
        const it = IT.find(x => x.id === b.dataset.id);
        got[it.id] = it.val; api.sfx.select();
        host.querySelectorAll('.mbtn').forEach(x => x.classList.toggle('on', x === b));
        b.classList.add('done');
        $('#mU', host).textContent = fmt(it.val, it.d);
        $('#mUnit', host).textContent = it.unit + '~';
        $('#mcC', host).innerHTML = AC.circuitRL(Object.assign({ hi: it.id }, got));
        const row = $('#mr' + it.id, host); row.children[1].textContent = fmt(it.val, it.d) + ' ' + it.unit; row.classList.add('filled');
        if (got.UR !== undefined && got.UL !== undefined) {
          const s = $('#mrSum', host); s.hidden = false;
          s.children[1].innerHTML = `${fmt(v.UR + v.UL, 1)} V${got.U !== undefined ? ' <b class="bad">≠ ' + fmt(v.U, 1) + ' V ?!</b>' : ''}`;
        }
        if (!fin && IT.every(x => got[x.id] !== undefined)) {
          fin = true;
          $('#mMsg', host).innerHTML = `<b class="bad">Moment mal:</b> ${fmt(v.UR, 1)} V + ${fmt(v.UL, 1)} V = ${fmt(v.UR + v.UL, 1)} V – aber das Netz hat nur ${fmt(v.U, 0)} V?!`;
          api.later(() => { api.sfx.good(); api.finish(true); }, 2200);
        }
      };
    });
    return () => {};
  }

  /* ======================= Leistungs-Messkoffer ======================= */
  function messp(host, task, api) {
    const devs = task.cfg.devices.map(d => Object.assign({ done: false }, d));
    let fin = false;
    host.innerHTML = `
      <div class="mess2">
        <div class="trafos">${devs.map(d => `<button class="trafo dev" data-id="${d.id}" type="button">${Pixel.svg(d.icon, 40)}<span>${d.name}</span></button>`).join('')}</div>
        <div class="meters">
          <div class="meter"><span>WATTMETER</span><b id="mP">–</b><i>P</i></div>
          <div class="meter"><span>VOLTMETER</span><b id="mV">–</b><i>U</i></div>
          <div class="meter"><span>AMPEREMETER</span><b id="mA">–</b><i>I</i></div>
        </div>
        <div class="table-wrap"><table class="mtab"><thead><tr><th>Gerät</th><th>P<span class="hide-s"> (Wattmeter)</span></th><th>U</th><th>I</th><th>U · I</th></tr></thead>
          <tbody>${devs.map(d => `<tr id="pr${d.id}"><td>${d.name}</td><td>–</td><td>–</td><td>–</td><td>–</td></tr>`).join('')}</tbody></table></div>
        <div class="game-msg" id="pMsg">Schließ nacheinander jedes Gerät an den Messkoffer an.</div>
      </div>`;
    host.querySelectorAll('.dev').forEach(b => {
      b.onclick = () => {
        const d = devs.find(x => x.id === b.dataset.id);
        api.sfx.select();
        host.querySelectorAll('.dev').forEach(x => x.classList.toggle('on', x === b));
        $('#mP', host).textContent = fmtA(d.P) + ' W';
        $('#mV', host).textContent = fmtA(d.U) + ' V';
        $('#mA', host).textContent = fmt(d.I, 2) + ' A';
        const row = $('#pr' + d.id, host);
        row.children[1].textContent = fmtA(d.P) + ' W'; row.children[2].textContent = fmtA(d.U) + ' V';
        row.children[3].textContent = fmt(d.I, 2) + ' A'; row.children[4].textContent = fmtA(d.U * d.I) + ' VA';
        row.classList.add('filled'); d.done = true;
        if (Math.abs(d.P - d.U * d.I) > 2) row.children[4].classList.add('diff');
        if (!fin && devs.every(x => x.done)) {
          fin = true;
          $('#pMsg', host).innerHTML = 'Vergleich mal die Spalten <b>P</b> und <b>U · I</b>. Fällt dir was auf?';
          api.later(() => { api.sfx.good(); api.finish(true); }, 2000);
        }
      };
    });
    return () => {};
  }

  /* ======================= Zeiger-Baukasten (Zeigerdiagramm / Leistungsdreieck) ======================= */
  function vecpad(host, task, api) {
    const c = task.cfg, P = c.mode === 'p';
    const L = P ? { a: 'P', b: 'Q', r: 'S', ua: 'kW', ub: 'kvar', ur: 'kVA' } : { a: 'U_R', b: 'U_L', r: 'U', ua: 'V', ub: 'V', ur: 'V' };
    const H = P ? L : { a: `U${sub('R')}`, b: `U${sub('L')}`, r: 'U' };
    const COLA = '#ffd23d', COLB = '#ff3dbb', COLR = '#3dff8b';
    let h1 = { x: 3, y: 1 }, h2 = { x: 2, y: 3 }, drag = null, tries = 0, over = false, firstTag = '', solved = false;
    host.innerHTML = `
      <div class="vpad">
        <div class="vpad-info"><span>Maßstab: <b>1 Kästchen = ${fmtA(c.step)} ${L.ua}${P ? ' bzw. ' + L.ub : ''}</b></span>
          <span><i class="lg" style="background:${COLA}"></i>${H.a} = ${fmtA(c.ax * c.step)} ${L.ua} <i class="lg" style="background:${COLB}"></i>${H.b} = ${fmtA(c.ay * c.step)} ${L.ub}</span></div>
        <div class="cv-wrap"><canvas class="cv vpad-cv" aria-label="Zeichenfläche"></canvas><span class="cv-cap">Ziehe die runden Spitzen der Zeiger ${H.a} und ${H.b}</span></div>
        <div class="row center"><button class="btn ghost small" id="vRs" type="button">↺ Zurücksetzen</button><button class="btn big" id="vGo" type="button">✓ PRÜFEN</button></div>
        <div class="game-msg" id="vMsg">${P ? 'Leistungsdreieck: P und Q aneinanderhängen. Die Verbindung vom Anfang zur Spitze ist S.' : 'Der Strom I ist der Bezug (cyan). Hänge die Zeiger aneinander: erst ' + H.a + ', dann ' + H.b + '.'}</div>
      </div>`;
    const cv = $('.vpad-cv', host), msg = $('#vMsg', host);
    let geo = null;
    const toPx = p => ({ x: geo.ox + p.x * geo.g, y: geo.oy - p.y * geo.g });
    const fromEvt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - geo.ox) / geo.g, y: (geo.oy - (e.clientY - r.top)) / geo.g }; };
    const clampP = p => ({ x: Math.max(-1, Math.min(9, Math.round(p.x))), y: Math.max(-2, Math.min(6, Math.round(p.y))) });
    cv.onpointerdown = e => {
      if (over || !geo) return;
      const p = fromEvt(e), d1 = Math.hypot(p.x - h1.x, p.y - h1.y), d2 = Math.hypot(p.x - h2.x, p.y - h2.y);
      if (Math.min(d1, d2) > 0.9) return;
      drag = d2 <= d1 ? 'h2' : 'h1'; cv.setPointerCapture(e.pointerId); e.preventDefault();
    };
    cv.onpointermove = e => {
      if (!drag) return;
      const p = clampP(fromEvt(e));
      if (drag === 'h1') { const dx = h2.x - h1.x, dy = h2.y - h1.y; if (p.x !== h1.x || p.y !== h1.y) api.sfx.tick(); h1 = p; h2 = clampP({ x: p.x + dx, y: p.y + dy }); }
      else { if (p.x !== h2.x || p.y !== h2.y) api.sfx.tick(); h2 = p; }
    };
    cv.onpointerup = cv.onpointercancel = () => { drag = null; };
    $('#vRs', host).onclick = () => { if (over) return; h1 = { x: 3, y: 1 }; h2 = { x: 2, y: 3 }; api.sfx.click(); };
    function check() {
      if (over) return;
      const bx = h2.x - h1.x, by = h2.y - h1.y;
      let tag = '', m = '';
      if (h1.y !== 0) { tag = 'phase_r'; m = P ? 'Die Wirkleistung P liegt <b>waagerecht</b>.' : `${H.a} ist in Phase mit dem Strom I → <b>waagerecht</b>, in Richtung von I.`; }
      else if (h1.x !== c.ax) { tag = 'zeiger_mass'; m = `${H.a} ist zu ${h1.x < c.ax ? 'kurz' : 'lang'}: ${fmtA(c.ax * c.step)} ${L.ua} ÷ ${fmtA(c.step)} = <b>${c.ax} Kästchen</b>.`; }
      else if (bx !== 0 || by <= 0) {
        tag = 'zeiger_richtung';
        m = by < 0 && bx === 0
          ? (P ? 'Q zeigt nach unten – das wäre kapazitive Blindleistung. Motoren und Drosseln sind induktiv: <b>Q nach oben</b>.' : `${H.b} zeigt nach unten – das wäre ein Kondensator. An der Spule eilt die Spannung dem Strom um 90° <b>vor</b>: nach oben.`)
          : (P ? 'Q steht <b>senkrecht</b> auf P und beginnt an der Spitze von P.' : `${H.b} steht <b>senkrecht</b> auf I (90° Verschiebung) und beginnt an der Spitze von ${H.a}.`);
      } else if (by !== c.ay) { tag = 'zeiger_mass'; m = `${H.b} ist zu ${by < c.ay ? 'kurz' : 'lang'}: ${fmtA(c.ay * c.step)} ${L.ub} ÷ ${fmtA(c.step)} = <b>${c.ay} Kästchen</b>.`; }
      if (!tag) {
        over = true; solved = true; api.sfx.good();
        const r = Math.hypot(c.ax, c.ay) * c.step, ph = Math.atan2(c.ay, c.ax) * 180 / Math.PI;
        msg.innerHTML = `<b class="ok">Perfekt!</b> Abgemessen: ${H.r} = ${fmtA(r)} ${L.ur}, φ = ${fmtA(ph)}°.`;
        api.later(() => api.finish(true), 1800); return;
      }
      tries++; if (!firstTag) firstTag = tag;
      api.sfx.bad(); api.shake(host);
      if (tries >= 2) {
        over = true; h1 = { x: c.ax, y: 0 }; h2 = { x: c.ax, y: c.ay }; solved = true;
        msg.innerHTML = `<b class="bad">Leider falsch.</b> ${m} So wäre es richtig:`;
        api.later(() => api.finish(false, { tag: firstTag, msg: m }), 2400);
      } else msg.innerHTML = `<b class="bad">Noch nicht.</b> ${m} <span class="muted">Noch 1 Versuch.</span>`;
    }
    $('#vGo', host).onclick = check;
    const offKeys = keys(e => { if (api.active() && e.key === 'Enter') check(); });
    const stop = loop(() => {
      const { ctx, w, h } = Scope.fit(cv);
      const g = Math.min(w / 11, h / 9);
      geo = { g, ox: Math.max(g * 1.4, (w - 10.5 * g) / 2 + g * 1.4), oy: g * 6.8 };
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#0b0820'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(53,240,255,.12)'; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = -1; i <= 9; i++) { const x = geo.ox + i * g; ctx.moveTo(x, geo.oy - 6.3 * g); ctx.lineTo(x, geo.oy + 2.1 * g); }
      for (let j = -2; j <= 6; j++) { const y = geo.oy - j * g; ctx.moveTo(geo.ox - 1.2 * g, y); ctx.lineTo(geo.ox + 9.2 * g, y); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(169,155,214,.5)'; ctx.beginPath(); ctx.moveTo(geo.ox - 1.2 * g, geo.oy); ctx.lineTo(geo.ox + 9.2 * g, geo.oy); ctx.stroke();
      const O = toPx({ x: 0, y: 0 }), A = toPx(h1), B = toPx(h2);
      // Beschriftung neben dem Zeiger, immer auf der Außenseite des Dreiecks (weg vom dritten Punkt)
      const side = (p, q, ref, off) => {
        const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
        let nx = -dy / l, ny = dx / l;
        const rx = ref.x - mx, ry = ref.y - my;
        if (nx * rx + ny * ry > 0 || (Math.abs(nx * rx + ny * ry) < 1 && ny < 0)) { nx = -nx; ny = -ny; }
        return { x: mx + nx * off, y: my + ny * off };
      };
      if (!P) { arrowTo(ctx, O.x, O.y + g * 0.9, O.x + 2 * g, O.y + g * 0.9, '#35f0ff', 3); label(ctx, 'I (Bezug)', O.x + 2.6 * g, O.y + g * 0.9, '#35f0ff', 13, 'left'); }
      if (h2.x !== 0 || h2.y !== 0) {
        ctx.save(); ctx.setLineDash([7, 6]); arrowTo(ctx, O.x, O.y, B.x, B.y, COLR, 3); ctx.restore();
        { const q = side(O, B, A, 20); label(ctx, L.r, q.x, q.y, COLR, 17); }
        if (solved) {
          const ph = Math.atan2(h2.y, h2.x);
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(O.x, O.y, g * 1.2, 0, -ph, true); ctx.stroke();
          label(ctx, 'φ', O.x + g * 1.55 * Math.cos(ph / 2), O.y - g * 1.55 * Math.sin(ph / 2), '#fff', 15);
        }
      }
      if (h1.x !== 0 || h1.y !== 0) arrowTo(ctx, O.x, O.y, A.x, A.y, COLA, 4.5);
      if (h2.x !== h1.x || h2.y !== h1.y) arrowTo(ctx, A.x, A.y, B.x, B.y, COLB, 4.5);
      if (h1.x !== 0 || h1.y !== 0) { const q = side(O, A, B, 18); label(ctx, P ? 'P' : 'U', q.x, q.y, COLA, 15, 'center', P ? '' : 'R'); }
      if (h2.x !== h1.x || h2.y !== h1.y) { const q = side(A, B, O, 20); label(ctx, P ? 'Q' : 'U', q.x, q.y, COLB, 15, 'center', P ? '' : 'L'); }
      [[A, COLA], [B, COLB]].forEach(([p, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, over ? 5 : 9, 0, Math.PI * 2); ctx.fill(); if (!over) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); } });
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(O.x, O.y, 4, 0, Math.PI * 2); ctx.fill();
    });
    return () => { stop(); offKeys(); };
  }

  /* ======================= Einlass: R, L oder C? ======================= */
  function sort3(host, task, api) {
    const cards = task.cfg.cards;
    const OPT = [['R', 'Widerstand R'], ['L', 'Spule L'], ['C', 'Kondensator C']];
    let i = 0, right = 0, busy = false, cardStart = 0, cardDur = 10;
    host.innerHTML = `
      <div class="swipe s3">
        <div class="sw-head"><span id="swN"></span><span id="swS"></span></div>
        <div class="sw-stage s3-stage"><div class="sw-card s3-card" id="swC" tabindex="-1"></div></div>
        <div class="tbar sw-bar"><i id="swT"></i></div>
        <div class="s3-btns">${OPT.map(([k, t], j) => `<button class="btn ${['', 'cyan', 'green'][j]}" data-k="${k}" type="button"><span class="k3">${j + 1}</span>${t}</button>`).join('')}</div>
        <div class="game-msg" id="swF">Tasten 1 2 3 oder die Buttons</div>
      </div>`;
    const C = $('#swC', host), bar = $('#swT', host), fb = $('#swF', host);
    const NAME = { R: 'Widerstand R', L: 'Spule L', C: 'Kondensator C' };
    function show() {
      if (i >= cards.length) { api.finish(right / cards.length >= 0.6, { arcade: true, right, total: cards.length }); return; }
      const c = cards[i];
      C.className = 'sw-card s3-card in' + (c.vis ? ' vis' : ''); C.style.transform = '';
      C.innerHTML = c.html;
      $('#swN', host).textContent = `${i + 1} / ${cards.length}`;
      $('#swS', host).textContent = `${right} richtig`;
      cardDur = Math.max(6, 11 - i * 0.5); cardStart = performance.now(); busy = false;
    }
    function decide(k) {
      if (busy || i >= cards.length) return;
      busy = true;
      const c = cards[i], ok = k === c.a;
      const frac = Math.max(0, 1 - (performance.now() - cardStart) / (cardDur * 1000));
      if (ok) right++;
      $('#swS', host).textContent = `${right} richtig`;
      C.className = 'sw-card s3-card ' + (k === 'R' ? 'fly-l' : k === 'C' ? 'fly-r' : 'fly-d') + (ok ? ' good' : ' bad') + (c.vis ? ' vis' : '');
      const why = `${c.ex ? c.ex + ' → ' : ''}<b>${NAME[c.a]}</b>`;
      fb.innerHTML = ok ? `<b class="ok">✓</b> ${why}` : `<b class="bad">${k ? '✗' : '⏱ Zu langsam!'}</b> ${why}`;
      api.card(ok, { id: c.id, topic: c.topic || 'phase', tag: ok ? '' : c.tag, frac, el: C });
      api.later(() => { i++; show(); }, ok ? 700 : 1900);
    }
    host.querySelectorAll('.s3-btns .btn').forEach(b => { b.onclick = () => decide(b.dataset.k); });
    const offKeys = keys(e => {
      if (!api.active()) return;
      const m = { 1: 'R', 2: 'L', 3: 'C', ArrowLeft: 'R', ArrowDown: 'L', ArrowRight: 'C' }[e.key];
      if (m) { e.preventDefault(); decide(m); }
    });
    const stop = loop(() => {
      if (busy || i >= cards.length) return;
      const f = Math.max(0, 1 - (performance.now() - cardStart) / (cardDur * 1000));
      bar.style.width = (f * 100) + '%'; bar.classList.toggle('low', f < 0.3);
      if (f <= 0) decide('');
    });
    show();
    return () => { stop(); offKeys(); };
  }

  Object.assign(Games, { flab, phasor, messrl, messp, vecpad, sort3 });
})();
