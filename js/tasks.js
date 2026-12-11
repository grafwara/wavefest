/* Aufgaben: Jede Runde neue Zahlen und Oszillogramme, damit Wiederholen nicht langweilig wird.
   Inhalte nach LF 5, Niveaukonkretisierungen 5.6.1 (Erzeugung) und 5.6.2 (Kenngrößen). */
window.Tasks = (() => {
  const rnd = {
    int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
    pick: a => a[Math.floor(Math.random() * a.length)],
    shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  };
  rnd.sample = (a, n) => rnd.shuffle(a).slice(0, n);
  const SQ2 = Math.SQRT2;
  const fmt = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('de-DE', { maximumFractionDigits: d });
  const USS = 'u<sub>ss</sub>';

  const TOPICS = {
    erzeugung: 'Erzeugung der Wechselspannung',
    frequenz: 'Frequenz & Periodendauer',
    werte: 'Scheitel-, Spitze-Tal- & Effektivwert',
    oszi: 'Oszilloskop ablesen',
    augen: 'Augenblickswert u = û · sin α'
  };
  const ERR = {
    induktion: 'Induktion nicht verstanden: Spannung nur, wenn Leiter Feldlinien schneiden',
    winkel: 'Lage der Leiterschleife und Wert im Liniendiagramm nicht zugeordnet',
    ss_statt_s: 'Spitze-Tal-Wert statt Scheitelwert (von Tal bis Spitze gezählt)',
    s_statt_ss: 'Scheitelwert statt Spitze-Tal-Wert',
    div_vergessen: 'Kästchen (DIV) nicht mit V/DIV bzw. ms/DIV multipliziert',
    halbe_periode: 'Halbe statt ganze Periode als T abgelesen',
    ms_s: 'ms nicht in s umgerechnet',
    kehrwert: 'f und T verwechselt (Kehrwert vergessen)',
    wurzel_falsch: '√2 falsch herum angewendet',
    eff_scheitel: 'Effektivwert und Scheitelwert verwechselt',
    min_s: 'Umdrehungen pro Sekunde und pro Minute verwechselt',
    rad_modus: 'Taschenrechner im RAD- statt im DEG-Modus',
    amp_freq: 'Höhe der Kurve (Amplitude) mit Frequenz verwechselt',
    sync: 'Synchronisieren: Phase nicht abgewartet'
  };

  /* ---------- Bausteine ---------- */
  function mc(id, topic, q, answers, ex, o = {}) {
    const opts = answers.map((a, i) => (typeof a === 'string' ? { html: a, ok: i === 0 } : { html: a.t, ok: i === 0, tag: a.tag }));
    return { id, topic, type: 'choice', prompt: q, visual: o.visual || '', options: o.keepOrder ? opts : rnd.shuffle(opts), explain: ex, exVisual: o.exVisual || '', time: o.time || 35, base: o.base || 100 };
  }
  function num(id, topic, q, answer, unit, ex, o = {}) {
    const tol = o.tol ?? 0.015, abs = o.abs ?? 0;
    const close = (v, w) => Math.abs(v - w) <= Math.max(abs, Math.abs(w) * tol);
    const wrongs = (o.wrongs || []).filter(w => isFinite(w.v) && !close(w.v, answer));
    return { id, topic, type: 'num', prompt: q, visual: o.visual || '', answer, unit, tol, abs, wrongs, explain: ex, exVisual: o.exVisual || '', time: o.time || 90, base: o.base || 150 };
  }
  function game(id, topic, kind, q, cfg, ex, o = {}) {
    return { id, topic, type: 'game', game: kind, prompt: q, cfg, explain: ex, time: o.time || 60, base: o.base || 150, tag: o.tag || '', noTimer: !!o.noTimer };
  }

  /* ---------- Oszillogramme ---------- */
  function signal(o = {}) {
    const VD = o.big ? [20, 50, 100] : [2, 5, 10, 20, 50];
    const TD = o.net ? [2, 5] : [0.5, 1, 2, 5];
    for (let k = 0; k < 50; k++) {
      const s = { vdiv: rnd.pick(VD), amp: rnd.pick([1.5, 2, 2.5, 3, 3.5]), tdiv: rnd.pick(TD), per: rnd.pick([2, 2.5, 4, 5]), phase: rnd.pick([0, 0, 0, 180, 90]) };
      s.uh = s.amp * s.vdiv; s.uss = 2 * s.uh; s.U = s.uh / SQ2; s.T = s.per * s.tdiv; s.f = 1000 / s.T;
      if (o.not && o.not.T === s.T) continue;
      if (Math.abs(s.f - Math.round(s.f)) > 1e-9) continue;
      return s;
    }
  }
  const label = s => `${fmt(s.vdiv)} V/DIV · ${fmt(s.tdiv)} ms/DIV`;

  function oszi(kind, s, pre = '') {
    const vis = Scope.svg(s);
    const a = fmt(s.amp, 1), p = fmt(s.per, 1);
    if (kind === 'uh') return num('o_uh', 'oszi', `${pre}Lies den <b>Scheitelwert û</b> ab.`, s.uh, 'V',
      `Von der Mittellinie bis zur Spitze: ${a} DIV · ${fmt(s.vdiv)} V/DIV = <b>û = ${fmt(s.uh)} V</b>.`,
      { visual: vis, exVisual: Scope.svg(s, { annot: 'uh' }), wrongs: [
        { v: s.uss, tag: 'ss_statt_s', msg: `Das ist der Spitze-Tal-Wert ${USS} (Tal bis Spitze). Der Scheitelwert geht nur von der Mittellinie bis zur Spitze.` },
        { v: s.amp, tag: 'div_vergessen', msg: 'Du hast nur die Kästchen gezählt. Noch mit V/DIV multiplizieren!' },
        { v: s.U, tag: 'eff_scheitel', msg: 'Das ist der Effektivwert. Gefragt war der Scheitelwert, also der höchste Wert.' }] });
    if (kind === 'uss') return num('o_uss', 'oszi', `${pre}Lies den <b>Spitze-Tal-Wert ${USS}</b> ab.`, s.uss, 'V',
      `Vom Tal bis zur Spitze: ${fmt(2 * s.amp, 1)} DIV · ${fmt(s.vdiv)} V/DIV = <b>${USS} = ${fmt(s.uss)} V</b> (= 2 · û).`,
      { visual: vis, exVisual: Scope.svg(s, { annot: 'uss' }), wrongs: [
        { v: s.uh, tag: 's_statt_ss', msg: 'Das ist der Scheitelwert û. Der Spitze-Tal-Wert geht vom Tal bis zur Spitze: 2 · û.' },
        { v: 2 * s.amp, tag: 'div_vergessen', msg: 'Nur Kästchen gezählt – noch mit V/DIV multiplizieren!' }] });
    if (kind === 'U') return num('o_U', 'oszi', `${pre}Berechne den <b>Effektivwert U</b> dieses Signals. (Das würde das Multimeter anzeigen.)`, s.U, 'V',
      `Erst ablesen: û = ${a} DIV · ${fmt(s.vdiv)} V/DIV = ${fmt(s.uh)} V. Dann: U = û / √2 = ${fmt(s.uh)} V / 1,414 = <b>${fmt(s.U)} V</b>.`,
      { visual: vis, exVisual: Scope.svg(s, { annot: 'uh' }), wrongs: [
        { v: s.uh * SQ2, tag: 'wurzel_falsch', msg: 'Zu groß! Entweder mit √2 multipliziert oder vom Spitze-Tal-Wert ausgegangen. Der Effektivwert ist KLEINER als û: U = û / √2.' },
        { v: s.uh, tag: 'eff_scheitel', msg: 'Das ist der Scheitelwert û. Jetzt noch durch √2 teilen.' },
        { v: s.uss, tag: 'ss_statt_s', msg: `Das ist der Spitze-Tal-Wert ${USS}. Nimm û (Mittellinie bis Spitze) und teile durch √2.` },
        { v: s.amp / SQ2, tag: 'div_vergessen', msg: 'Kästchen noch mit V/DIV multiplizieren!' }] });
    if (kind === 'T') return num('o_T', 'oszi', `${pre}Lies die <b>Periodendauer T</b> ab.`, s.T, 'ms',
      `Eine ganze Periode (hoch UND runter) ist ${p} DIV lang: T = ${p} DIV · ${fmt(s.tdiv)} ms/DIV = <b>${fmt(s.T)} ms</b>.`,
      { visual: vis, exVisual: Scope.svg(s, { annot: 'T' }), wrongs: [
        { v: s.T / 2, tag: 'halbe_periode', msg: 'Das ist nur eine halbe Periode. Eine Periode = einmal hoch UND einmal runter.' },
        { v: s.per, tag: 'div_vergessen', msg: 'Nur Kästchen gezählt – noch mit ms/DIV multiplizieren!' },
        { v: s.T / 1000, tag: 'ms_s', msg: 'Gefragt war T in ms – du hast schon in Sekunden umgerechnet.' }] });
    if (kind === 'f') return num('o_f', 'oszi', `${pre}Berechne die <b>Frequenz f</b> des Signals.`, s.f, 'Hz',
      `T = ${p} DIV · ${fmt(s.tdiv)} ms/DIV = ${fmt(s.T)} ms = ${fmt(s.T / 1000, 5)} s. Dann f = 1 / T = 1 / ${fmt(s.T / 1000, 5)} s = <b>${fmt(s.f)} Hz</b>.`,
      { visual: vis, exVisual: Scope.svg(s, { annot: 'T' }), wrongs: [
        { v: 1 / s.T, tag: 'ms_s', msg: 'Du hast mit T in ms gerechnet. Erst in Sekunden umrechnen: 1 ms = 0,001 s.' },
        { v: s.T, tag: 'kehrwert', msg: 'Das ist die Periodendauer. Die Frequenz ist der Kehrwert: f = 1 / T.' },
        { v: 2 * s.f, tag: 'halbe_periode', msg: 'Du hast nur eine halbe Periode als T genommen.' },
        { v: s.f / 2, tag: 'halbe_periode', msg: 'Du hast zwei Perioden als T genommen.' }] });
  }

  /* ---------- Act 1: Aggregat-Zelt (5.6.1) ---------- */
  function act1() {
    const extra = rnd.pick([
      mc('m_kurvenform', 'erzeugung', 'Wie heißt die Kurvenform der Spannung, die bei der Drehung entsteht?', ['Sinus', 'Rechteck', 'Dreieck', 'Gerade Linie'],
        'Weil u = û · sin α gilt, entsteht eine <b>Sinuskurve</b>. Deshalb spricht man von sinusförmiger Wechselspannung.'),
      mc('m_gleich', 'erzeugung', 'DJ FLATLINE liebt Gleichspannung. Wie sieht eine Gleichspannung auf dem Oszilloskop aus?', ['Eine waagerechte Linie', 'Eine Sinuskurve', 'Eine Zickzack-Linie', 'Ein Punkt in der Mitte'],
        'Gleichspannung ändert sich nicht → <b>waagerechte Linie</b> (eine „Flatline“). Wechselspannung ändert dauernd Größe und Richtung → Sinuskurve.'),
      mc('m_270', 'erzeugung', 'Die Schleife steht bei α = 270°. Wie groß ist u?', ['u = −û (maximal, aber negativ)', { t: 'u = 0', tag: 'winkel' }, { t: 'u = +û', tag: 'winkel' }, { t: 'u = ½ û', tag: 'winkel' }],
        'Bei 270° schneiden die Leiter die Feldlinien wieder senkrecht – aber in umgekehrter Richtung. Darum <b>u = −û</b>.'),
      mc('m_schneller', 'erzeugung', 'Was passiert, wenn die Leiterschleife schneller gedreht wird?', ['û wird größer und die Frequenz auch', 'Nur die Frequenz steigt, û bleibt gleich', 'û wird kleiner', 'Es ändert sich nichts'],
        'uᵢ = z · B · l · vₛ: Schneller drehen → größere Geschwindigkeit → <b>größere Spannung</b>. Mehr Umdrehungen pro Sekunde → <b>höhere Frequenz</b>.')
    ]);
    const maxTask = rnd.pick([
      game('g_max', 'erzeugung', 'gen', 'Messgerät aus! Stell die Schleife so ein, dass <b>u = +û</b> ist (größter positiver Wert). Dann PRÜFEN.', { mode: 'target', targets: [90], label: 'u = +û' },
        'Bei <b>90°</b> bewegen sich die Leiter <b>senkrecht</b> zu den Feldlinien: Sie schneiden die meisten Feldlinien pro Zeit → u ist maximal.', { time: 45, tag: 'winkel' }),
      game('g_min', 'erzeugung', 'gen', 'Messgerät aus! Stell die Schleife so ein, dass <b>u = −û</b> ist (größter negativer Wert). Dann PRÜFEN.', { mode: 'target', targets: [270], label: 'u = −û' },
        'Bei <b>270°</b> schneiden die Leiter die Feldlinien wieder senkrecht – aber in Gegenrichtung → u = −û.', { time: 45, tag: 'winkel' })
    ]);
    return [
      game('g_explore', 'erzeugung', 'gen', 'Dreh die Leiterschleife <b>einmal komplett herum</b> (360°): ziehen, Schieberegler oder ← →. Beobachte das Oszilloskop.', { mode: 'explore' },
        'Eine Umdrehung (360°) ergibt genau <b>eine Periode</b> der Sinuskurve: u = û · sin α.', { time: 90, base: 120 }),
      mc('m_umdrehung', 'erzeugung', 'Eine volle Umdrehung der Leiterschleife ergibt …', ['genau eine Periode', 'eine halbe Periode', 'zwei Perioden', 'nur den Scheitelwert'],
        'Eine Umdrehung = 360° = <b>eine Periode</b>. Dreht das Aggregat 50-mal pro Sekunde, entstehen 50 Perioden pro Sekunde: 50 Hz.'),
      game('g_null', 'erzeugung', 'gen', 'Messgerät aus! Stell die Schleife so ein, dass <b>u = 0 V</b> ist. Dann PRÜFEN.', { mode: 'target', targets: [0, 180], label: 'u = 0 V' },
        'Bei <b>0°</b> und <b>180°</b> bewegen sich die Leiter <b>entlang</b> der Feldlinien. Sie schneiden keine Feldlinien → u = 0.', { time: 45, tag: 'winkel' }),
      mc('m_warum0', 'erzeugung', 'Warum ist u bei 0° (Schleife senkrecht zu den Feldlinien) gleich null?', [
        'Die Leiter bewegen sich entlang der Feldlinien und schneiden keine.',
        { t: 'Das Magnetfeld ist dort am schwächsten.', tag: 'induktion' },
        { t: 'Die Leiter stehen in diesem Moment still.', tag: 'induktion' },
        { t: 'Der Strom fließt dort über den Magneten ab.', tag: 'induktion' }],
        'Spannung wird nur induziert, wenn ein Leiter Feldlinien <b>schneidet</b>. Bei 0° läuft die Bewegung parallel zu den Feldlinien: vₛ = 0 → uᵢ = 0.', { time: 40 }),
      maxTask,
      mc('m_warum90', 'erzeugung', 'Warum ist u bei 90° am größten?', [
        'Die Leiter bewegen sich senkrecht zu den Feldlinien und schneiden pro Zeit die meisten.',
        { t: 'Die Leiter sind dort am nächsten an den Magnetpolen.', tag: 'induktion' },
        { t: 'Bei 90° wird das Magnetfeld eingeschaltet.', tag: 'induktion' },
        { t: 'Die Schleife dreht sich dort am schnellsten.', tag: 'induktion' }],
        'Die Schleife dreht gleichmäßig. Bei 90° zeigt die Bewegung der Leiter genau <b>quer</b> zu den Feldlinien → größtes vₛ → größte Spannung.', { time: 40 }),
      mc('m_sin30', 'augen', 'Es gilt u = û · sin α. Bei welchem Drehwinkel α ist u genau <b>halb so groß</b> wie û?', ['30°', { t: '45°', tag: 'winkel' }, { t: '60°', tag: 'winkel' }, { t: '90°', tag: 'winkel' }],
        'sin 30° = 0,5 → u = 0,5 · û. (Bei 45° wäre u ≈ 0,71 · û, bei 90° ist u = û.) Die Sinuskurve steigt am Anfang steil und oben immer flacher.', { time: 40 }),
      extra
    ];
  }

  /* ---------- Act 2: Netzkupplung ---------- */
  function act2() {
    return [
      mc('m_ups', 'frequenz', 'Unser Aggregat hat ein Polpaar: <b>1 Umdrehung = 1 Periode</b>. Wie viele Umdrehungen <b>pro Sekunde</b> braucht es für 50 Hz?',
        ['50', { t: '3000', tag: 'min_s' }, { t: '20', tag: 'kehrwert' }, '100'],
        '50 Hz = 50 Perioden pro Sekunde → <b>50 Umdrehungen pro Sekunde</b>.'),
      num('n_upm', 'frequenz', 'Und wie viele Umdrehungen <b>pro Minute</b> sind das? (Drehzahl n)', 3000, '1/min',
        'n = 50 Umdrehungen pro Sekunde · 60 s = <b>3000 1/min</b>.', { tol: 0.005, time: 60, wrongs: [
          { v: 50, tag: 'min_s', msg: 'Das ist pro Sekunde. Eine Minute hat 60 Sekunden.' },
          { v: 50 / 60, tag: 'min_s', msg: 'Andersherum: mal 60, nicht geteilt durch 60.' }] }),
      game('g_sync1', 'frequenz', 'sync', 'Kuppel <b>Aggregat 1</b> ans Festivalnetz (50 Hz). Sein Display zeigt nur die <b>Drehzahl n</b>. Stell n passend ein, warte bis die Synchronlampen <b>dunkel</b> sind – dann KUPPELN.', { display: 'n' },
        'Für 50 Hz braucht das Aggregat n = 50 · 60 = <b>3000 1/min</b>. Gekuppelt wird, wenn Frequenz <b>und</b> Phase passen: Die Lampen sind dann dunkel, der Zeiger steht oben.', { time: 80, base: 200, tag: 'min_s' }),
      num('n_T50', 'frequenz', 'Wie groß ist die <b>Periodendauer T</b> bei 50 Hz? (in ms)', 20, 'ms',
        'T = 1 / f = 1 / 50 Hz = 0,02 s = <b>20 ms</b>.', { time: 60, wrongs: [
          { v: 0.02, tag: 'ms_s', msg: 'Richtig gerechnet – aber in Sekunden. Gefragt sind Millisekunden: 0,02 s = 20 ms.' },
          { v: 50, tag: 'kehrwert', msg: 'Das ist die Frequenz. T ist der Kehrwert: T = 1 / f.' }] }),
      game('g_sync2', 'frequenz', 'sync', 'Jetzt <b>Aggregat 2</b> dazuschalten. Sein Display zeigt nur die <b>Periodendauer T</b>. Stell T passend zum 50-Hz-Netz ein – und im dunklen Moment KUPPELN.', { display: 'T' },
        '50 Hz → T = 1 / 50 Hz = 0,02 s = <b>20 ms</b>. Gleiche Periodendauer = gleiche Frequenz.', { time: 80, base: 200, tag: 'kehrwert' }),
      rnd.pick([
        mc('m_60hz', 'frequenz', 'In den USA hat das Netz <b>60 Hz</b>. Wie groß ist dort die Periodendauer T?', ['16,7 ms', { t: '60 ms', tag: 'kehrwert' }, { t: '0,6 ms' }, { t: '20 ms' }],
          'T = 1 / 60 Hz = 0,0167 s = <b>16,7 ms</b>. Höhere Frequenz → kürzere Periodendauer.'),
        mc('m_fdef', 'frequenz', 'Die Frequenz f gibt an, …', ['wie viele Perioden pro Sekunde ablaufen', { t: 'wie lange eine Periode dauert', tag: 'kehrwert' }, 'wie hoch die Spannung ist', 'wie schnell sich die Elektronen bewegen'],
          'f = Anzahl der Perioden pro Sekunde, Einheit Hertz: 1 Hz = 1/s. Wie lange <b>eine</b> Periode dauert, sagt T.')
      ]),
      mc('m_mehr_f', 'frequenz', 'Kofi dreht das Aggregat schneller. Was passiert?', ['f steigt und T wird kleiner', { t: 'f steigt und T wird größer', tag: 'kehrwert' }, 'Nur die Spannung steigt, f bleibt gleich', 'f sinkt'],
        'Mehr Umdrehungen pro Sekunde → mehr Perioden pro Sekunde → <b>f steigt</b>. Jede Periode ist dann schneller vorbei: <b>T = 1 / f sinkt</b>.')
    ];
  }

  /* ---------- Act 3: Technik-Container – Wer hat recht? ---------- */
  const MESS_TAB = `<table class="mtab small"><thead><tr><th>Quelle</th><th>Multimeter U</th><th>Oszi û (Max)</th></tr></thead><tbody>
    <tr><td>12-V-Trafo</td><td>12,0 V</td><td>17,0 V</td></tr><tr><td>24-V-Trafo</td><td>24,0 V</td><td>33,9 V</td></tr>
    <tr><td>48-V-Trafo</td><td>48,0 V</td><td>67,9 V</td></tr><tr><td>Netz</td><td>230,0 V</td><td>325,0 V</td></tr></tbody></table>`;
  function act3() {
    const Uq = rnd.pick([12, 24, 42, 110, 400]);
    const uhq = rnd.pick([17, 34, 100, 156, 566]);
    const Uss = rnd.pick([230, 24, 400]);
    const pair = rnd.pick([
      num('n_U_uh', 'werte', `Ein Trafo liefert laut Multimeter <b>U = ${Uq} V</b>. Welchen <b>Scheitelwert û</b> zeigt das Oszilloskop?`, Uq * SQ2, 'V',
        `û = √2 · U = 1,414 · ${Uq} V = <b>${fmt(Uq * SQ2, 1)} V</b>.`, { wrongs: [
          { v: Uq / SQ2, tag: 'wurzel_falsch', msg: 'Du hast durch √2 geteilt. Der Scheitelwert ist GRÖSSER als der Effektivwert: û = √2 · U.' },
          { v: Uq, tag: 'eff_scheitel', msg: 'Das ist der Effektivwert. Das Oszi zeigt den Scheitelwert: û = √2 · U.' },
          { v: 2 * Uq * SQ2, tag: 's_statt_ss', msg: `Das ist der Spitze-Tal-Wert ${USS}. Gefragt war û.` }] }),
      num('n_uh_U', 'werte', `Das Oszilloskop zeigt <b>û = ${uhq} V</b>. Was zeigt das Multimeter (V~) an?`, uhq / SQ2, 'V',
        `Das Multimeter zeigt den Effektivwert: U = û / √2 = ${uhq} V / 1,414 = <b>${fmt(uhq / SQ2, 1)} V</b>.`, { wrongs: [
          { v: uhq * SQ2, tag: 'wurzel_falsch', msg: 'Du hast mit √2 multipliziert. Der Effektivwert ist KLEINER: U = û / √2.' },
          { v: uhq, tag: 'eff_scheitel', msg: 'Das ist der Scheitelwert. Das Multimeter zeigt den Effektivwert: U = û / √2.' },
          { v: uhq / 2, tag: 's_statt_ss', msg: 'Halbieren gilt für den Spitze-Tal-Wert. Für den Effektivwert: durch √2.' }] })
    ]);
    return [
      game('g_mess', 'werte', 'mess', 'Miss alle <b>vier Trafos</b> nach. Klick nacheinander auf jeden Trafo – Multimeter (V~) und Oszilloskop (Max) landen in der Tabelle.', {},
        'Das Multimeter zeigt den <b>Effektivwert U</b>, das Oszilloskop als Maximum den <b>Scheitelwert û</b>. Der Oszi-Wert ist immer etwa 1,41-mal so groß.', { time: 90, base: 120 }),
      num('n_ratio', 'werte', 'Teile bei einem Trafo den <b>Oszi-Wert durch den Multimeter-Wert</b>. Welche Zahl kommt bei allen Trafos heraus? (2 Nachkommastellen)', 1.41, '',
        'û / U ≈ <b>1,41 = √2</b> – bei jedem Trafo. Also: <b>û = √2 · U</b> und U = û / √2.', { abs: 0.011, time: 70, visual: MESS_TAB, wrongs: [
          { v: 0.71, tag: 'wurzel_falsch', msg: 'Du hast andersherum geteilt (Multimeter : Oszi). 1 / 0,71 = 1,41.' },
          { v: 2, tag: 's_statt_ss', msg: 'Nicht ganz: Der Faktor ist kleiner als 2.' }] }),
      rnd.pick([
        mc('m_multi', 'werte', 'Was zeigt das <b>Multimeter (V~)</b> bei Wechselspannung an?', ['den Effektivwert U', { t: 'den Scheitelwert û', tag: 'eff_scheitel' }, { t: `den Spitze-Tal-Wert ${USS}`, tag: 's_statt_ss' }, 'den Augenblickswert u'],
          'Multimeter (V~) → <b>Effektivwert U</b>, z. B. 230 V. Das Oszilloskop zeigt als größten Wert den Scheitelwert û ≈ 325 V.'),
        mc('m_oszi', 'werte', 'Was zeigt das <b>Oszilloskop</b> als größten Wert der Kurve an?', ['den Scheitelwert û', { t: 'den Effektivwert U', tag: 'eff_scheitel' }, { t: `den Spitze-Tal-Wert ${USS}`, tag: 's_statt_ss' }, 'die Frequenz f'],
          'Größter Augenblickswert = <b>Scheitelwert û</b>. Von Tal bis Spitze wäre es der Spitze-Tal-Wert ' + USS + ' = 2 · û.')
      ]),
      pair,
      num('n_uss', 'werte', `Spannung <b>U = ${Uss} V</b> (Effektivwert). Wie groß ist der <b>Spitze-Tal-Wert ${USS}</b>?`, 2 * SQ2 * Uss, 'V',
        `Erst û = √2 · ${Uss} V = ${fmt(Uss * SQ2, 1)} V. Dann ${USS} = 2 · û = <b>${fmt(2 * SQ2 * Uss, 1)} V</b>.`, { wrongs: [
          { v: Uss * SQ2, tag: 's_statt_ss', msg: 'Das ist der Scheitelwert û. Der Spitze-Tal-Wert ist doppelt so groß.' },
          { v: 2 * Uss, tag: 'eff_scheitel', msg: 'Du hast den Effektivwert verdoppelt. Erst û = √2 · U ausrechnen, dann verdoppeln.' },
          { v: 2 * Uss / SQ2, tag: 'wurzel_falsch', msg: 'Durch √2 ist falsch herum: û = √2 · U.' }] }),
      rnd.pick([
        mc('m_waerme', 'werte', 'Was bedeutet „Effektivwert U = 230 V“?', ['Ein Heizwiderstand wird daran genauso warm wie an 230 V Gleichspannung.', { t: 'Die Spannung ist die ganze Zeit 230 V.' }, { t: 'Der höchste Wert der Spannung ist 230 V.', tag: 'eff_scheitel' }, 'Der Mittelwert über eine Periode ist 230 V.'],
          'Der Effektivwert ist über die <b>Wärmewirkung</b> definiert: gleiche Wärme wie eine gleich große Gleichspannung. (Der Mittelwert einer Sinusperiode ist übrigens 0.)'),
        mc('m_iso', 'werte', 'Ein Bauteil hängt direkt am 230-V-Netz. Welche Spannung muss seine Isolation <b>mindestens</b> aushalten?', ['etwa 325 V – den Scheitelwert', { t: '230 V – den Effektivwert', tag: 'eff_scheitel' }, '163 V', '115 V'],
          'Die Spannung erreicht in jeder Periode den <b>Scheitelwert û = √2 · 230 V ≈ 325 V</b>. Den muss die Isolation aushalten.'),
        mc('m_typ', 'werte', 'Auf dem Typenschild einer Lampe steht <b>230 V</b>. Welcher Wert ist das?', ['der Effektivwert', { t: 'der Scheitelwert', tag: 'eff_scheitel' }, { t: 'der Spitze-Tal-Wert', tag: 's_statt_ss' }, 'der Augenblickswert'],
          'Typenschilder und Bemessungsspannungen nennen <b>Effektivwerte</b>.')
      ]),
      mc('m_marco', 'werte', 'Welche Nachricht schickst du Marco? Wähle die fachlich richtige.', [
        'Alles gut: Dein Oszi zeigt den Scheitelwert û ≈ 325 V, mein Multimeter den Effektivwert U = 230 V. Es gilt û = √2 · U – beide messen richtig.',
        { t: 'Dein Oszi ist kaputt. 230 V ist die einzig richtige Netzspannung.', tag: 'eff_scheitel' },
        { t: 'Du hast recht, 325 V sind zu viel. Show stoppen!', tag: 'eff_scheitel' },
        { t: 'Mein Multimeter zeigt den Spitze-Tal-Wert, deshalb ist er kleiner.', tag: 's_statt_ss' }],
        'Beide Geräte messen richtig: Oszilloskop → <b>Scheitelwert û ≈ 325 V</b>, Multimeter → <b>Effektivwert U = 230 V</b>. 325 V / 230 V ≈ 1,41 = √2.', { time: 50, base: 150 })
    ];
  }

  /* ---------- Act 4: Front of House – Oszillogramme ---------- */
  function act4() {
    const A = signal(), B = signal({ not: A });
    let C1 = signal(), C2 = signal({ not: C1 });
    C2.tdiv = C1.tdiv; C2.T = C2.per * C2.tdiv; C2.f = 1000 / C2.T;
    if (C1.per === C2.per) C2.per = C1.per === 2 ? 4 : 2;
    C2.T = C2.per * C2.tdiv; C2.f = 1000 / C2.T;
    // das Signal mit der niedrigeren Frequenz bekommt die größere Amplitude (Falle!)
    const hiF = C1.f > C2.f ? C1 : C2, loF = hiF === C1 ? C2 : C1;
    hiF.amp = 1.5; loF.amp = 3.5;
    const hiName = hiF === C1 ? 'A' : 'B', loName = hiName === 'A' ? 'B' : 'A';
    const cmpVis = `<div class="scope-pair">${Scope.svg(C1, { title: 'A', small: true })}${Scope.svg(C2, { title: 'B', small: true })}</div>`;
    return [
      oszi('uh', A, 'Signal vom Bühnenverstärker. '),
      oszi('uss', A, 'Gleiches Signal. '),
      oszi('U', A, 'Gleiches Signal. '),
      oszi('T', B, 'Neues Signal vom Subwoofer. '),
      oszi('f', B, 'Gleiches Signal. '),
      mc('o_cmp', 'oszi', 'Gleiche Zeitbasis bei beiden. Welches Signal hat die <b>höhere Frequenz</b>?',
        [`Signal ${hiName}`, { t: `Signal ${loName}`, tag: 'amp_freq' }, 'Beide gleich', 'Kann man ohne V/DIV nicht sagen'],
        `Signal ${hiName} hat die kürzere Periodendauer (${fmt(hiF.per, 1)} DIV statt ${fmt(loF.per, 1)} DIV) → mehr Perioden pro Sekunde → <b>höhere Frequenz</b>. Wie hoch die Kurve ist, hat mit der Frequenz nichts zu tun.`,
        { visual: cmpVis, time: 35 })
    ];
  }

  /* ---------- Act 5: Bass-Drop ---------- */
  function act5() {
    const low = rnd.pick([[100, 'den Sub-Bass'], [125, 'den Kick-Bass'], [200, 'die Bassline'], [250, 'den Bass-Synth']]);
    const mid = rnd.pick([[400, 'den Synth-Lead'], [440, 'den Kammerton a′ zum Stimmen'], [500, 'die Melodie']]);
    const Tq = rnd.pick([2, 2.5, 4, 5, 8, 12.5, 20]);
    const [ta, tb] = rnd.sample([1, 2, 4, 5, 10], 2); // Ton A oder B kann der höhere sein
    const hiA = ta < tb;
    const bass = (f, what) => game('g_bass', 'frequenz', 'bass', `NOVA braucht <b>${f} Hz</b> für ${what}. Stell die <b>Periodendauer T</b> ein – dann DROP!`, { f },
      `T = 1 / f = 1 / ${fmt(f)} Hz = ${fmt(1 / f, 5)} s = <b>${fmt(1000 / f, 2)} ms</b>.`, { time: 60, base: 180, tag: 'kehrwert' });
    return [
      bass(low[0], low[1]),
      num('n_fT', 'frequenz', `Ein Synth-Ton hat <b>T = ${fmt(Tq)} ms</b>. Welche Frequenz hat er?`, 1000 / Tq, 'Hz',
        `T = ${fmt(Tq)} ms = ${fmt(Tq / 1000, 4)} s → f = 1 / T = 1 / ${fmt(Tq / 1000, 4)} s = <b>${fmt(1000 / Tq)} Hz</b>.`, { time: 70, wrongs: [
          { v: 1 / Tq, tag: 'ms_s', msg: 'Du hast mit ms gerechnet. Erst umrechnen: 1 ms = 0,001 s.' },
          { v: Tq, tag: 'kehrwert', msg: 'Das ist die Periodendauer. f = 1 / T.' }] }),
      bass(mid[0], mid[1]),
      rnd.pick([
        mc('m_hoeher', 'frequenz', `Welcher Ton klingt <b>höher</b>? (Mit Ton kannst du reinhören.)`,
          [hiA ? `Ton A (T = ${ta} ms)` : `Ton B (T = ${tb} ms)`, { t: hiA ? `Ton B (T = ${tb} ms)` : `Ton A (T = ${ta} ms)`, tag: 'kehrwert' }, 'Beide gleich hoch', 'Hängt nur von der Lautstärke ab'],
          `Kürzere Periodendauer → höhere Frequenz → höherer Ton. Ton A: f = ${fmt(1000 / ta)} Hz, Ton B: f = ${fmt(1000 / tb)} Hz.`,
          { visual: `<div class="listen"><button class="btn ghost small" data-play="${1000 / ta}">▶ Ton A · T = ${ta} ms</button><button class="btn ghost small" data-play="${1000 / tb}">▶ Ton B · T = ${tb} ms</button></div>` }),
        mc('m_doppelt', 'frequenz', 'NOVA <b>verdoppelt</b> die Frequenz. Was passiert mit der Periodendauer T?', ['T halbiert sich', { t: 'T verdoppelt sich', tag: 'kehrwert' }, 'T bleibt gleich', 'T vervierfacht sich'],
          'T = 1 / f: doppelte Frequenz → <b>halbe Periodendauer</b>.')
      ]),
      bass(1000, 'den 1-kHz-Testton beim Soundcheck')
    ];
  }

  /* ---------- Act 6: Einlass – Arcade ---------- */
  const FACTS = [
    { id: 'f_multi', topic: 'werte', t: 'Das Multimeter (V~) zeigt den Effektivwert an.', a: true, ex: 'Multimeter → Effektivwert U.' },
    { id: 'f_osz230', topic: 'werte', t: 'Am Netz zeigt das Oszilloskop als Spitze 230 V.', a: false, tag: 'eff_scheitel', ex: 'Spitze = Scheitelwert ≈ 325 V.' },
    { id: 'f_formel', topic: 'werte', t: 'û = √2 · U', a: true, ex: 'Scheitelwert = 1,41 · Effektivwert.' },
    { id: 'f_formelx', topic: 'werte', t: 'U = √2 · û', a: false, tag: 'wurzel_falsch', ex: 'Falsch herum: U = û / √2.' },
    { id: 'f_uss', topic: 'werte', t: 'Der Spitze-Tal-Wert ist doppelt so groß wie der Scheitelwert.', a: true, ex: 'u_ss = 2 · û.' },
    { id: 'f_umdr', topic: 'erzeugung', t: 'Eine Umdrehung der Leiterschleife ergibt eine Periode.', a: true, ex: '360° = eine Periode.' },
    { id: 'f_0grad', topic: 'erzeugung', t: 'Bei 0° schneiden die Leiter die meisten Feldlinien.', a: false, tag: 'induktion', ex: 'Bei 0° schneiden sie keine → u = 0.' },
    { id: 'f_90grad', topic: 'erzeugung', t: 'Bei 90° ist die induzierte Spannung am größten.', a: true, ex: 'Leiter bewegen sich senkrecht zu den Feldlinien.' },
    { id: 'f_180', topic: 'erzeugung', t: 'Bei 180° hat die Spannung ihren negativen Höchstwert.', a: false, tag: 'winkel', ex: 'Bei 180° ist u = 0. −û gibt es bei 270°.' },
    { id: 'f_ftdef', topic: 'frequenz', t: 'f = 1 / T', a: true, ex: 'Frequenz = Kehrwert der Periodendauer.' },
    { id: 'f_50ms', topic: 'frequenz', t: '50 Hz bedeutet: Eine Periode dauert 50 ms.', a: false, tag: 'kehrwert', ex: 'T = 1/50 Hz = 20 ms.' },
    { id: 'f_kurz', topic: 'frequenz', t: 'Je kürzer die Periodendauer, desto höher die Frequenz.', a: true, ex: 'f = 1 / T.' },
    { id: 'f_de50', topic: 'frequenz', t: 'Das Netz in Deutschland hat 50 Hz.', a: true, ex: 'Europa: 50 Hz.' },
    { id: 'f_us60', topic: 'frequenz', t: 'Das Netz in den USA hat 60 Hz.', a: true, ex: 'USA: 60 Hz, 120 V.' },
    { id: 'f_dcsin', topic: 'erzeugung', t: 'Gleichspannung ist auf dem Oszi eine Sinuskurve.', a: false, ex: 'Gleichspannung = waagerechte Linie.' },
    { id: 'f_typ', topic: 'werte', t: 'Typenschilder nennen Effektivwerte.', a: true, ex: '230 V auf dem Typenschild = Effektivwert.' },
    { id: 'f_iso', topic: 'werte', t: 'Eine Isolation am 230-V-Netz muss nur 230 V aushalten.', a: false, tag: 'eff_scheitel', ex: 'Sie muss den Scheitelwert ≈ 325 V aushalten.' },
    { id: 'f_hz', topic: 'frequenz', t: '1 Hz bedeutet: eine Periode pro Sekunde.', a: true, ex: '1 Hz = 1/s.' },
    { id: 'f_mittel', topic: 'werte', t: 'Der Effektivwert ist der Mittelwert der Sinuskurve.', a: false, ex: 'Der Mittelwert ist 0. Effektivwert = gleiche Wärmewirkung wie Gleichspannung.' },
    { id: 'f_schnell', topic: 'frequenz', t: 'Dreht der Generator schneller, steigt die Frequenz.', a: true, ex: 'Mehr Umdrehungen pro Sekunde = mehr Perioden pro Sekunde.' },
    { id: 'f_augen', topic: 'augen', t: 'Der Augenblickswert ist immer gleich dem Scheitelwert.', a: false, ex: 'u ändert sich dauernd: u = û · sin α.' },
    { id: 'f_schneid', topic: 'erzeugung', t: 'Spannung wird nur induziert, wenn der Leiter Feldlinien schneidet.', a: true, ex: 'Ohne Schneiden von Feldlinien keine Induktion.' },
    { id: 'f_ms', topic: 'frequenz', t: '1 ms = 0,001 s', a: true, ex: 'Milli = Tausendstel.' },
    { id: 'f_100', topic: 'frequenz', t: 'Bei 100 Hz ist T = 10 ms.', a: true, ex: 'T = 1/100 Hz = 0,01 s = 10 ms.' },
    { id: 'f_200', topic: 'frequenz', t: 'Bei 200 Hz ist T = 2 ms.', a: false, tag: 'kehrwert', ex: 'T = 1/200 Hz = 5 ms.' },
    { id: 'f_325', topic: 'werte', t: 'Der Scheitelwert der Netzspannung ist etwa 325 V.', a: true, ex: '√2 · 230 V ≈ 325 V.' }
  ];
  const SORT = [
    { id: 's_multi', t: 'Zeigt das Multimeter (V~)', a: 'R' },
    { id: 's_osz', t: 'Höchster Punkt der Kurve am Oszi', a: 'L' },
    { id: 's_typ', t: '230 V auf dem Typenschild', a: 'R' },
    { id: 's_325', t: '325 V im Haushaltsnetz', a: 'L' },
    { id: 's_iso', t: 'Muss die Isolation mindestens aushalten', a: 'L' },
    { id: 's_warm', t: 'Gleiche Wärme wie Gleichspannung', a: 'R' },
    { id: 's_div', t: 'Ergebnis von û / √2', a: 'R' },
    { id: 's_mal', t: 'Ergebnis von √2 · U', a: 'L' },
    { id: 's_max', t: 'Größter Augenblickswert', a: 'L' },
    { id: 's_707', t: '≈ 0,707 · û', a: 'R' },
    { id: 's_17', t: '12-V-Trafo: 17 V am Oszi', a: 'L' },
    { id: 's_12', t: '12-V-Trafo: 12 V am Multimeter', a: 'R' },
    { id: 's_sym', t: 'Formelzeichen U', a: 'R' },
    { id: 's_dach', t: 'Formelzeichen û', a: 'L' }
  ];
  function act6() {
    return [
      game('a_fakt', 'mix', 'swipe', 'FAKT oder FAKE? Nur echte Fakten kommen aufs Gelände. ← FAKE · FAKT →', { mode: 'fact', cards: rnd.sample(FACTS, 10) }, '', { noTimer: true, base: 60 }),
      game('a_sort', 'werte', 'swipe', 'Sortier die Bänder: ← SCHEITELWERT û · EFFEKTIVWERT U →', { mode: 'sort', cards: rnd.sample(SORT, 8) }, '', { noTimer: true, base: 60 })
    ];
  }

  /* ---------- Act 7: BOSS DJ FLATLINE ---------- */
  function act7() {
    const S = signal({ big: true, net: true });
    const tset = rnd.pick([[1, 18], [2.5, 45], [5, 90], [7.5, 135], [12.5, 225]]);
    const [tms, alpha] = tset;
    const uh = 325, u = uh * Math.sin(alpha * Math.PI / 180);
    const seen = new Set([`${fmt(alpha)}°`]);
    const alts = [{ t: `${fmt(alpha / 10)}°`, tag: 'ms_s' }, { t: `${fmt(50 * tms)}°` }, { t: `${fmt((alpha * 2) % 360)}°` }, { t: `${fmt(alpha + 90)}°` }]
      .filter(x => !seen.has(x.t) && seen.add(x.t)).slice(0, 3);
    return [
      oszi('uh', S, 'FLATLINE schickt sein erstes Signal! '),
      oszi('U', S, 'Gleiches Signal. '),
      oszi('T', S, 'Gleiches Signal. '),
      oszi('f', S, 'Gleiches Signal. '),
      num('boss_uss', 'werte', `„230 V? Lächerlich!“ Wie groß ist der <b>Spitze-Tal-Wert ${USS}</b> der Netzspannung (U = 230 V)?`, 2 * SQ2 * 230, 'V',
        `û = √2 · 230 V = 325,3 V → ${USS} = 2 · û = <b>650,5 V</b>.`, { wrongs: [
          { v: SQ2 * 230, tag: 's_statt_ss', msg: 'Das ist der Scheitelwert. Der Spitze-Tal-Wert ist doppelt so groß.' },
          { v: 460, tag: 'eff_scheitel', msg: 'Erst û = √2 · U, dann verdoppeln.' }] }),
      mc('boss_alpha', 'augen', `Netz: f = 50 Hz. Welcher Drehwinkel α gehört zum Zeitpunkt <b>t = ${fmt(tms)} ms</b>? (α = 360° · f · t)`,
        [`${fmt(alpha)}°`, ...alts],
        `α = 360° · 50 1/s · ${fmt(tms / 1000, 4)} s = <b>${fmt(alpha)}°</b>. (ms in s umrechnen!)`, { time: 50, base: 150 }),
      num('boss_u', 'augen', `Augenblickswert der Netzspannung (û = 325 V, f = 50 Hz) bei <b>t = ${fmt(tms)} ms</b>? u = û · sin(360° · f · t)`, u, 'V',
        `α = ${fmt(alpha)}° → u = 325 V · sin ${fmt(alpha)}° = 325 V · ${fmt(Math.sin(alpha * Math.PI / 180), 3)} = <b>${fmt(u, 1)} V</b>.${u < 0 ? ' Negativ, weil die zweite Halbwelle läuft.' : ''}`,
        { abs: 2, time: 90, base: 200, wrongs: [
          { v: uh * Math.sin(alpha), tag: 'rad_modus', msg: 'Dein Taschenrechner steht auf RAD. Stell ihn auf DEG (Grad) um!' },
          { v: 0, tag: 'ms_s', msg: 'Hast du t in Sekunden eingesetzt? 1 ms = 0,001 s.' },
          { v: -u, tag: 'winkel', msg: 'Achte auf das Vorzeichen.' }] }),
      mc('boss_final', 'werte', 'FINISHER! Welche Aussage über die Netzspannung stimmt?', [
        'U = 230 V, û ≈ 325 V, ' + USS + ' ≈ 650 V, f = 50 Hz, T = 20 ms',
        { t: 'U = 325 V, û = 230 V, ' + USS + ' = 460 V, f = 50 Hz, T = 20 ms', tag: 'eff_scheitel' },
        { t: 'U = 230 V, û ≈ 325 V, ' + USS + ' ≈ 650 V, f = 20 Hz, T = 50 ms', tag: 'kehrwert' },
        { t: 'U = 230 V, û ≈ 163 V, ' + USS + ' ≈ 325 V, f = 50 Hz, T = 20 ms', tag: 'wurzel_falsch' }],
        'Netz: <b>U = 230 V</b> (Multimeter), <b>û = √2 · 230 V ≈ 325 V</b> (Oszi), <b>' + USS + ' ≈ 650 V</b>, <b>f = 50 Hz</b>, <b>T = 20 ms</b>.', { time: 45, base: 200 })
    ];
  }

  /* ---------- Beschriftungen für die Auswertung ---------- */
  const LABELS = {
    g_explore: 'Generator: eine Umdrehung drehen', m_umdrehung: 'Eine Umdrehung = eine Periode', g_null: 'Generator: Stellung für u = 0',
    g_max: 'Generator: Stellung für +û', g_min: 'Generator: Stellung für −û', m_warum0: 'Warum u = 0 bei 0°', m_warum90: 'Warum u maximal bei 90°',
    m_sin30: 'u = ½ · û bei 30°', m_kurvenform: 'Kurvenform Sinus', m_gleich: 'Gleichspannung am Oszi', m_270: 'Spannung bei 270°', m_schneller: 'Schneller drehen: û und f steigen',
    m_ups: 'Umdrehungen pro Sekunde für 50 Hz', n_upm: 'Drehzahl 3000 1/min', g_sync1: 'Synchronisieren über die Drehzahl', n_T50: 'T bei 50 Hz',
    g_sync2: 'Synchronisieren über die Periodendauer', m_60hz: 'T bei 60 Hz', m_fdef: 'Bedeutung der Frequenz', m_mehr_f: 'Schneller drehen: f steigt, T sinkt',
    g_mess: 'Messplatz: 4 Trafos messen', n_ratio: 'Verhältnis û / U = 1,41', m_multi: 'Multimeter zeigt Effektivwert', m_oszi: 'Oszi zeigt Scheitelwert',
    n_U_uh: 'Scheitelwert aus Effektivwert', n_uh_U: 'Effektivwert aus Scheitelwert', n_uss: 'Spitze-Tal-Wert berechnen', m_waerme: 'Bedeutung Effektivwert (Wärme)',
    m_iso: 'Isolation muss Scheitelwert aushalten', m_typ: 'Typenschild nennt Effektivwert', m_marco: 'Nachricht an den Kollegen (325 V vs. 230 V)',
    o_uh: 'Oszi: Scheitelwert ablesen', o_uss: 'Oszi: Spitze-Tal-Wert ablesen', o_U: 'Oszi: Effektivwert berechnen', o_T: 'Oszi: Periodendauer ablesen',
    o_f: 'Oszi: Frequenz berechnen', o_cmp: 'Oszi: höhere Frequenz erkennen',
    g_bass: 'Bass-Drop: T für eine Frequenz einstellen', n_fT: 'f aus T berechnen', m_hoeher: 'Höherer Ton = kürzeres T', m_doppelt: 'f verdoppelt: T halbiert',
    a_fakt: 'Einlass: Fakt oder Fake', a_sort: 'Einlass: Scheitelwert oder Effektivwert',
    boss_uss: 'Boss: Spitze-Tal-Wert des Netzes', boss_alpha: 'Boss: Drehwinkel aus t berechnen', boss_u: 'Boss: Augenblickswert berechnen', boss_final: 'Boss: Kenngrößen des Netzes'
  };
  FACTS.forEach(f => { LABELS[f.id] = 'Fakt/Fake: ' + f.t + (f.a ? ' (stimmt)' : ' (falsch)'); });
  SORT.forEach(s => { LABELS[s.id] = (s.a === 'L' ? 'Scheitelwert: ' : 'Effektivwert: ') + s.t; });

  return { ACTS: [act1, act2, act3, act4, act5, act6, act7], TOPICS, ERR, LABELS, fmt, rnd, signal, oszi, USS, mc, num, game };
})();
