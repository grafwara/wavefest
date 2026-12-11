/* Nacht 2: Wechselstromwiderstände, Reihenschaltung R und L, Leistung.
   LF 5, Niveaukonkretisierungen 5.6.3 und 5.6.4 – passend zur Stoffverteilung E2EG3 (DS 2 bis DS 4). */
(() => {
  const T = Tasks, { mc, num, game, fmt, rnd } = T;
  const PI2 = 2 * Math.PI;
  const XL = 'X<sub>L</sub>', XC = 'X<sub>C</sub>', UR = 'U<sub>R</sub>', UL = 'U<sub>L</sub>';
  const deg = r => r * 180 / Math.PI, rad = d => d * Math.PI / 180;

  const TOPICS = {
    xlxc: 'Blindwiderstände X<sub>L</sub> und X<sub>C</sub>',
    phase: 'Phasenlage an R, L und C',
    rl: 'RL-Reihenschaltung: U, Z, cos φ',
    zeiger: 'Zeigerdiagramm zeichnen',
    leistung: 'Wirk-, Blind- und Scheinleistung'
  };
  const ERR = {
    xl_f: 'Frequenzabhängigkeit von X_L bzw. X_C verwechselt',
    xl_xc: 'Formeln für X_L und X_C verwechselt',
    zwei_pi: '2π vergessen',
    einheit: 'mH, µF oder mA nicht umgerechnet',
    phase_lc: 'Phasenlage von Spule und Kondensator verwechselt',
    phase_r: 'Phasenlage am ohmschen Widerstand nicht erkannt (φ = 0°)',
    selbstind: 'Ursache der Phasenverschiebung (Selbstinduktion) nicht verstanden',
    arith_add: 'Spannungen bzw. Widerstände einfach addiert statt geometrisch (Pythagoras)',
    pyth_minus: 'Pythagoras falsch umgestellt (plus statt minus)',
    r_statt_z: 'Gleichstromwiderstand R statt Scheinwiderstand Z verwendet',
    cos_kehrwert: 'cos φ falsch herum gebildet (Z / R statt R / Z)',
    sin_cos: 'sin und cos verwechselt (Blind- statt Wirkanteil)',
    cos_vergessen: 'cos φ vergessen (I = P / U)',
    pqs: 'Wirk-, Blind- und Scheinleistung verwechselt',
    einheit_var: 'Einheiten W, var und VA verwechselt',
    zeiger_richtung: 'Zeiger in die falsche Richtung gezeichnet (U_L bzw. Q nach unten)',
    zeiger_mass: 'Zeiger nicht maßstäblich gezeichnet (Kästchen falsch gezählt)'
  };

  /* ---------- Bauteil erkennen: Oszillogramm oder Zeigerdiagramm ---------- */
  const COMP = { R: 'Ohmscher Widerstand R', L: 'Spule L', C: 'Kondensator C' };
  const PHI = { R: 0, L: -90, C: 90 };
  function compTask(id, k, how, pre = '', o = {}) {
    const tagFor = x => (k === 'R' || x === 'R' ? 'phase_r' : 'phase_lc');
    const others = ['R', 'L', 'C'].filter(x => x !== k).map(x => ({ t: COMP[x], tag: tagFor(x) }));
    const osz = how === 'oszi';
    const q = osz
      ? `${pre}Gelb ist die Spannung <b>u</b>, cyan der Strom <b>i</b>. An welchem Bauteil wurde gemessen?`
      : `${pre}Das Zeigerdiagramm zeigt Spannung <b>U</b> und Strom <b>I</b> an einem Bauteil. Welches ist es?`;
    const ex = osz
      ? (k === 'R' ? 'u und i erreichen ihr Maximum <b>gleichzeitig</b>: in Phase, φ = 0° → <b>ohmscher Widerstand</b>.'
        : k === 'L' ? 'Der Strom erreicht sein Maximum eine Viertelperiode <b>später</b> (weiter rechts): i eilt u um 90° nach → <b>Spule</b>. Merksatz: An der Spule kommt der Strom zu spät.'
          : 'Der Strom erreicht sein Maximum eine Viertelperiode <b>früher</b> (weiter links): i eilt u um 90° vor → <b>Kondensator</b>.')
      : (k === 'R' ? 'I liegt genau auf U: in Phase, φ = 0° → <b>ohmscher Widerstand</b>.'
        : k === 'L' ? 'I ist gegenüber U um 90° <b>im Uhrzeigersinn</b> gedreht. Zeiger laufen gegen den Uhrzeigersinn, also ist I hinten: Strom eilt nach → <b>Spule</b>.'
          : 'I ist gegenüber U um 90° <b>gegen den Uhrzeigersinn</b> gedreht, also vorne: Strom eilt vor → <b>Kondensator</b>.');
    return mc(id, 'phase', q, [COMP[k], ...others, 'Das kann man nicht ablesen'], ex,
      { visual: osz ? AC.scope2(PHI[k]) : `<div class="phz-vis">${AC.phasorUI(PHI[k])}</div>`, exVisual: osz ? AC.scope2(PHI[k], { annot: true }) : '', time: o.time || 35, base: o.base || 100 });
  }

  /* Dreiecke mit glatten Zahlen: [Ankathete, Gegenkathete, Hypotenuse] */
  const RTRI = [[30, 40, 50], [60, 80, 100], [80, 60, 100], [90, 120, 150], [120, 90, 150], [120, 160, 200], [160, 120, 200], [50, 120, 130], [80, 150, 170], [150, 80, 170], [70, 240, 250]];
  const VTRI = [[60, 80, 100], [80, 60, 100], [90, 120, 150], [120, 90, 150], [120, 160, 200], [160, 120, 200], [50, 120, 130], [80, 150, 170], [150, 80, 170], [138, 184, 230]];

  /* ---------- Act 1: Backstage-Lager – Blindwiderstände ---------- */
  function act1() {
    const LmH = rnd.pick([100, 150, 200, 250, 400, 500]), L = LmH / 1000, xl = PI2 * 50 * L;
    const CuF = rnd.pick([4.7, 10, 22, 33, 47]), C = CuF * 1e-6, xc = 1 / (PI2 * 50 * C);
    const gk = rnd.pick(['L', 'C']), other = gk === 'L' ? 'C' : 'L';
    const xfOpt = k => `<span class="xf">${AC.xf(k)}</span>`;
    const Lf = rnd.pick([0.1, 0.2, 0.5, 1]), ft = rnd.pick([100, 150, 200, 250]), xlf = Math.round(PI2 * ft * Lf), fAns = xlf / (PI2 * Lf);
    return [
      game('g_flab', 'xlxc', 'flab', 'Kofi hat drei <b>Kisten ohne Beschriftung</b>: Widerstand, Spule, Kondensator. Dreh am Funktionsgenerator die <b>Frequenz</b>, beobachte die Ströme – und beschrifte die Kisten.', {},
        'Der Strom durch den <b>Widerstand R</b> bleibt gleich: R hängt nicht von f ab. Bei der <b>Spule</b> sinkt der Strom mit steigender Frequenz, weil X<sub>L</sub> = 2π · f · L wächst. Beim <b>Kondensator</b> steigt er, weil X<sub>C</sub> = 1 / (2π · f · C) kleiner wird.', { time: 150, base: 220, tag: 'xl_f' }),
      mc('m_f2', 'xlxc', `Die Frequenz steigt von 50 Hz auf <b>100 Hz</b>. Was passiert mit ${XL} und ${XC}?`, [
        `${XL} verdoppelt sich, ${XC} halbiert sich`,
        { t: `${XL} halbiert sich, ${XC} verdoppelt sich`, tag: 'xl_f' },
        { t: 'Beide verdoppeln sich', tag: 'xl_f' },
        { t: 'Beide bleiben gleich – Widerstände hängen nicht von f ab', tag: 'xl_f' }],
        `${XL} = 2π · f · L: f steht im Zähler → doppelte Frequenz, <b>doppelter</b> Widerstand. ${XC} = 1 / (2π · f · C): f steht im Nenner → <b>halber</b> Widerstand.`),
      num('n_xl', 'xlxc', `Eine Drossel hat <b>L = ${fmt(LmH)} mH</b>. Wie groß ist ihr induktiver Blindwiderstand ${XL} bei f = 50 Hz?`, xl, 'Ω',
        `${XL} = 2π · f · L = 2π · 50 1/s · ${fmt(L, 3)} H = <b>${fmt(xl, 1)} Ω</b>. (Vorher umrechnen: ${fmt(LmH)} mH = ${fmt(L, 3)} H.)`, { wrongs: [
          { v: 50 * L, tag: 'zwei_pi', msg: '2π vergessen: X<sub>L</sub> = 2π · f · L.' },
          { v: xl * 1000, tag: 'einheit', msg: 'mH nicht in H umgerechnet: 1 mH = 0,001 H.' },
          { v: 1 / xl, tag: 'xl_xc', msg: 'Das ist der Kehrwert – so rechnet man beim Kondensator. Spule: X<sub>L</sub> = 2π · f · L.' },
          { v: Math.PI * 50 * L, tag: 'zwei_pi', msg: 'Nur π statt 2π genommen.' }] }),
      num('n_xc', 'xlxc', `Ein Kondensator hat <b>C = ${fmt(CuF, 1)} µF</b>. Wie groß ist sein kapazitiver Blindwiderstand ${XC} bei f = 50 Hz?`, xc, 'Ω',
        `${XC} = 1 / (2π · f · C) = 1 / (2π · 50 1/s · ${fmt(CuF, 1)} · 10<sup>−6</sup> F) = <b>${fmt(xc, 1)} Ω</b>.`, { wrongs: [
          { v: PI2 * 50 * C, tag: 'xl_xc', msg: 'Das ist 2π · f · C – der Kondensator braucht den Kehrwert: X<sub>C</sub> = 1 / (2π · f · C).' },
          { v: xc * 1e-6, tag: 'einheit', msg: 'µF nicht in F umgerechnet: 1 µF = 0,000001 F.' },
          { v: 1 / (50 * C), tag: 'zwei_pi', msg: '2π vergessen: X<sub>C</sub> = 1 / (2π · f · C).' }] }),
      mc('m_xf', 'xlxc', `Welches Diagramm zeigt <b>${gk === 'L' ? XL : XC}</b> in Abhängigkeit von der Frequenz f?`,
        [xfOpt(gk), { t: xfOpt(other), tag: 'xl_f' }, { t: xfOpt('R'), tag: 'xl_f' }, { t: xfOpt('D'), tag: 'xl_f' }],
        gk === 'L' ? `${XL} = 2π · f · L ist proportional zu f: eine <b>Gerade durch den Ursprung</b>.` : `${XC} = 1 / (2π · f · C): doppelte Frequenz, halber Widerstand. Die Kurve fällt erst steil, dann immer flacher (<b>Hyperbel</b>).`, { time: 40 }),
      mc('m_dc', 'xlxc', 'Was passiert bei <b>Gleichspannung</b> (f = 0 Hz)?', [
        'Die Spule lässt den Strom durch (nur ihr Drahtwiderstand wirkt), der Kondensator sperrt.',
        { t: 'Die Spule sperrt, der Kondensator lässt den Strom durch.', tag: 'xl_f' },
        { t: 'Beide sperren den Strom.', tag: 'xl_f' },
        { t: 'Beide verhalten sich genauso wie bei 50 Hz.', tag: 'xl_f' }],
        `f = 0 → ${XL} = 2π · 0 · L = 0: Die Spule ist nur noch ein Stück Draht. ${XC} = 1 / (2π · 0 · C) wird unendlich groß: Der Kondensator <b>sperrt</b> Gleichstrom.`, { time: 40 }),
      rnd.pick([
        num('n_fxl', 'xlxc', `Bei welcher Frequenz hat eine Spule mit <b>L = ${fmt(Lf, 1)} H</b> einen Blindwiderstand von <b>${XL} = ${xlf} Ω</b>?`, fAns, 'Hz',
          `${XL} = 2π · f · L umstellen: f = ${XL} / (2π · L) = ${xlf} Ω / (2π · ${fmt(Lf, 1)} H) = <b>${fmt(fAns, 0)} Hz</b>.`, { time: 80, wrongs: [
            { v: xlf / Lf, tag: 'zwei_pi', msg: '2π vergessen: f = X<sub>L</sub> / (2π · L).' },
            { v: xlf * PI2 * Lf, tag: 'xl_xc', msg: 'Falsch umgestellt: f = X<sub>L</sub> / (2π · L).' }] }),
        mc('m_blind', 'xlxc', `Warum heißen ${XL} und ${XC} <b>Blind</b>widerstände?`, [
          'Sie begrenzen den Strom, wandeln aber keine Energie in Wärme um – die Energie pendelt nur hin und her.',
          { t: 'Weil man sie von außen nicht sieht.' },
          { t: 'Weil sie nur bei Gleichstrom wirken.', tag: 'xl_f' },
          { t: 'Weil sie den Strom komplett sperren.', tag: 'xl_f' }],
          'Ein Blindwiderstand nimmt in einer Viertelperiode Energie auf (Magnetfeld bzw. elektrisches Feld) und gibt sie in der nächsten wieder ab. Es entsteht <b>keine Wärme</b> – im Gegensatz zum Wirkwiderstand R.', { time: 40 })
      ])
    ];
  }

  /* ---------- Act 2: Lichtpult – Phasenlage ---------- */
  function act2() {
    const k1 = rnd.pick(['L', 'C', 'R', 'L', 'C']);
    let k2 = rnd.pick(['L', 'C', 'R']); if (k2 === k1) k2 = k1 === 'L' ? 'C' : 'L';
    const k3 = rnd.pick(['L', 'C']);
    const vor = Math.random() < 0.5;
    const tc = rnd.pick(['L', 'C']);
    return [
      game('g_phz', 'phase', 'phasor', 'Für das Lichtpult braucht Ayla die Zeigerdiagramme. U liegt waagerecht. <b>Dreh den Strom-Zeiger I</b> für jedes Bauteil in die richtige Lage – das Liniendiagramm läuft mit.', { rounds: rnd.shuffle(['R', 'L', 'C']) },
        '<b>R:</b> I liegt auf U (φ = 0°). <b>Spule:</b> I eilt 90° nach → Zeiger nach unten. <b>Kondensator:</b> I eilt 90° vor → Zeiger nach oben. Zeiger drehen gegen den Uhrzeigersinn: Wer weiter vorne liegt, eilt vor.', { time: 150, base: 240, tag: 'phase_lc' }),
      compTask('m_osz1', k1, 'oszi'),
      mc('m_merk', 'phase', `Bei welchem Bauteil eilt der Strom der Spannung um 90° <b>${vor ? 'vor' : 'nach'}</b>?`,
        vor ? ['Kondensator', { t: 'Spule', tag: 'phase_lc' }, { t: 'Ohmscher Widerstand', tag: 'phase_r' }, { t: 'Bei allen drei', tag: 'phase_r' }]
          : ['Spule', { t: 'Kondensator', tag: 'phase_lc' }, { t: 'Ohmscher Widerstand', tag: 'phase_r' }, { t: 'Bei allen drei', tag: 'phase_r' }],
        'Spule: Der Strom eilt 90° <b>nach</b> (er kommt zu spät). Kondensator: Der Strom eilt 90° <b>vor</b> (erst muss Ladung fließen, dann baut sich Spannung auf).'),
      compTask('m_zg1', k3, 'zeiger'),
      mc('m_5ms', 'phase', `Netz 50 Hz (T = 20 ms). Die Spannung an ${tc === 'L' ? 'einer <b>Spule</b>' : 'einem <b>Kondensator</b>'} erreicht bei <b>t = 5 ms</b> ihr Maximum. Wann erreicht der Strom sein Maximum?`,
        tc === 'L'
          ? ['bei t = 10 ms', { t: 'bei t = 0 ms', tag: 'phase_lc' }, { t: 'auch bei t = 5 ms', tag: 'phase_r' }, 'bei t = 25 ms']
          : ['bei t = 0 ms (bzw. 20 ms)', { t: 'bei t = 10 ms', tag: 'phase_lc' }, { t: 'auch bei t = 5 ms', tag: 'phase_r' }, 'bei t = 15 ms'],
        `90° sind eine Viertelperiode: 20 ms / 4 = 5 ms. ${tc === 'L' ? 'An der Spule kommt der Strom 5 ms <b>später</b>: t = 10 ms.' : 'Am Kondensator ist der Strom 5 ms <b>früher</b> da: t = 0 ms.'}`, { time: 50, base: 130 }),
      compTask('m_osz2', k2, 'oszi', 'Neues Bauteil. '),
      mc('m_warumL', 'phase', 'Warum eilt der Strom in einer Spule der Spannung nach?', [
        'Die Selbstinduktion wirkt jeder Stromänderung entgegen – der Strom kann sich nur verzögert aufbauen.',
        { t: 'Der Strom braucht Zeit, um durch den langen Draht zu fließen.', tag: 'selbstind' },
        { t: 'Die Spule speichert Ladung wie ein Akku.', tag: 'phase_lc' },
        { t: 'Der Drahtwiderstand der Spule ist so groß.', tag: 'selbstind' }],
        'Ändert sich der Strom, ändert sich das Magnetfeld der Spule. Dabei wird eine Gegenspannung induziert (<b>Selbstinduktion</b>), die die Änderung bremst. Deshalb hinkt der Strom um 90° hinterher.', { time: 45 })
    ];
  }

  /* ---------- Act 3: Schaltschrank – RL-Labor und Schützspule ---------- */
  function act3() {
    const ph = rad(rnd.pick([45, 50, 53.13, 56, 60, 65]));
    const URm = Math.round(230 * Math.cos(ph) * 10) / 10, ULm = Math.round(230 * Math.sin(ph) * 10) / 10;
    const Im = rnd.pick([0.42, 0.55, 0.67, 0.8]);
    const [va, vb, vc] = rnd.pick(VTRI.filter(t => t[2] !== 230));
    const R = rnd.pick([400, 500, 600, 750]);
    const [ImA, Z] = rnd.pick([[80, 2875], [92, 2500], [100, 2300], [115, 2000]]);
    const X = Math.sqrt(Z * Z - R * R), Lh = X / (PI2 * 50);
    return [
      game('g_messrl', 'rl', 'messrl', 'Marcos Leuchte: Lampe (R) und Drossel (L) in Reihe am 230-V-Netz. Miss <b>alle Spannungen und den Strom</b> nach.', { UR: URm, UL: ULm, U: 230, I: Im },
        `Gemessen: ${UR} = ${fmt(URm, 1)} V, ${UL} = ${fmt(ULm, 1)} V, U = 230 V. Zusammen ergeben ${UR} und ${UL} mehr als 230 V – das ist kein Messfehler.`, { time: 100, base: 140 }),
      mc('m_sum', 'rl', `${UR} + ${UL} = ${fmt(URm + ULm, 1)} V – aber das Netz hat nur 230 V. Was ist los?`, [
        `${UR} und ${UL} sind um 90° phasenverschoben. Sie werden geometrisch addiert: U = √(${UR}² + ${UL}²).`,
        { t: 'Eines der Messgeräte ist defekt.', tag: 'arith_add' },
        { t: 'Die Drossel erzeugt zusätzliche Spannung.', tag: 'arith_add' },
        { t: `In der Reihenschaltung gilt immer U = ${UR} + ${UL} – also stimmt die Netzspannung nicht.`, tag: 'arith_add' }],
        `Die Maxima von u<sub>R</sub> und u<sub>L</sub> kommen nicht gleichzeitig. Die Effektivwerte addiert man deshalb wie Zeiger: √(${fmt(URm, 1)}² + ${fmt(ULm, 1)}²) V ≈ <b>230 V</b>. Die Maschenregel gilt nur für die Augenblickswerte.`, { time: 50, base: 150 }),
      num('n_ugeo', 'rl', `Andere Leuchte: ${UR} = <b>${va} V</b>, ${UL} = <b>${vb} V</b>. Wie groß ist die Gesamtspannung U?`, vc, 'V',
        `U = √(${UR}² + ${UL}²) = √(${va}² + ${vb}²) V = <b>${vc} V</b>.`, { wrongs: [
          { v: va + vb, tag: 'arith_add', msg: 'Einfach addiert. Die Spannungen sind um 90° verschoben – Pythagoras!' },
          { v: Math.abs(vb - va), tag: 'arith_add', msg: 'Einfach subtrahiert. Hier gilt Pythagoras: U = √(U<sub>R</sub>² + U<sub>L</sub>²).' },
          { v: Math.sqrt(Math.abs(vb * vb - va * va)), tag: 'pyth_minus', msg: 'Minus statt plus: U = √(U<sub>R</sub>² + U<sub>L</sub>²).' }] }),
      mc('m_ohm', 'rl', `Marco misst die <b>Schützspule</b> mit dem Ohmmeter: R = ${R} Ω. Er rechnet: I = 230 V / ${R} Ω = ${fmt(230 / R, 2)} A. Am Netz fließen aber nur <b>${ImA} mA</b>. Warum?`, [
        `Das Ohmmeter misst mit Gleichstrom nur R. Am Wechselstrom wirkt zusätzlich ${XL} – es zählt der Scheinwiderstand Z.`,
        { t: 'Die Schützspule ist defekt.', tag: 'r_statt_z' },
        { t: 'Das Ohmmeter zeigt den Effektivwert, man müsste mit √2 multiplizieren.', tag: 'r_statt_z' },
        { t: 'Am Netz wird der Draht heiß, dadurch steigt R.', tag: 'r_statt_z' }],
        `Bei Gleichstrom ist f = 0, also ${XL} = 0: Das Ohmmeter sieht nur den Drahtwiderstand R. Am 50-Hz-Netz begrenzt zusätzlich ${XL} den Strom. Maßgeblich ist der <b>Scheinwiderstand Z = U / I</b>.`, { time: 50, base: 140 }),
      num('n_z', 'rl', `Schützspule am 230-V-Netz: <b>I = ${ImA} mA</b>. Wie groß ist ihr Scheinwiderstand Z?`, Z, 'Ω',
        `Z = U / I = 230 V / ${fmt(ImA / 1000, 3)} A = <b>${fmt(Z, 0)} Ω</b>.`, { wrongs: [
          { v: 230 / ImA, tag: 'einheit', msg: 'mA nicht in A umgerechnet: 1 mA = 0,001 A.' },
          { v: 230 * ImA / 1000, msg: 'Das ist U · I (eine Leistung). Widerstand: Z = U / I.' },
          { v: R, tag: 'r_statt_z', msg: 'Das ist nur der Drahtwiderstand R vom Ohmmeter.' }] }),
      num('n_xl2', 'rl', `Schützspule: <b>R = ${R} Ω</b> (Ohmmeter), <b>Z = ${fmt(Z, 0)} Ω</b>. Wie groß ist der induktive Blindwiderstand ${XL}?`, X, 'Ω',
        `Widerstandsdreieck: Z² = R² + ${XL}² → ${XL} = √(Z² − R²) = √(${Z}² − ${R}²) Ω = <b>${fmt(X, 0)} Ω</b>.`, { time: 90, visual: `<div class="tri-vis">${AC.tri()}</div>`, wrongs: [
          { v: Z - R, tag: 'arith_add', msg: 'Einfach subtrahiert. Die Widerstände bilden ein rechtwinkliges Dreieck: X<sub>L</sub> = √(Z² − R²).' },
          { v: Math.sqrt(Z * Z + R * R), tag: 'pyth_minus', msg: 'Plus statt minus: X<sub>L</sub> = √(Z² − R²).' },
          { v: Z + R, tag: 'arith_add', msg: 'Einfach addiert – hier gilt Pythagoras.' }] }),
      num('n_L', 'xlxc', `Und welche <b>Induktivität L</b> hat die Schützspule? (${XL} = ${fmt(X, 0)} Ω, f = 50 Hz)`, Lh, 'H',
        `L = ${XL} / (2π · f) = ${fmt(X, 0)} Ω / (2π · 50 1/s) = <b>${fmt(Lh, 2)} H</b>.`, { tol: 0.02, time: 80, wrongs: [
          { v: X / 50, tag: 'zwei_pi', msg: '2π vergessen: L = X<sub>L</sub> / (2π · f).' },
          { v: X * PI2 * 50, tag: 'xl_xc', msg: 'Falsch umgestellt: L = X<sub>L</sub> / (2π · f).' }] })
    ];
  }

  /* ---------- Act 4: Rigging – Zeigerdiagramm, Z und cos φ ---------- */
  function act4() {
    const [cx, cy] = rnd.pick([[3, 4], [4, 3], [4, 2], [2, 4], [5, 3], [3, 5], [4, 4], [5, 2]]);
    const step = rnd.pick([20, 25, 40, 50]);
    const [R, X, Z] = rnd.pick(RTRI.filter(t => t[2] <= 200));
    const I = 230 / Z, c = R / Z, phi = deg(Math.acos(c));
    return [
      game('g_vpu', 'zeiger', 'vecpad', `Jo zeigt dir, wie man das Zeigerdiagramm zeichnet. Leuchte mit Drossel: ${UR} = <b>${cx * step} V</b>, ${UL} = <b>${cy * step} V</b>. Zieh die Zeigerspitzen an die richtigen Stellen.`,
        { mode: 'u', ax: cx, ay: cy, step },
        `Zuerst I waagerecht als Bezug. ${UR} ist in Phase mit I → waagerecht (${cx} Kästchen). ${UL} eilt I um 90° vor → senkrecht nach oben (${cy} Kästchen), angehängt an die Spitze von ${UR}. U ist die Verbindung vom Anfang zur Spitze.`, { time: 150, base: 240, tag: 'zeiger_richtung' }),
      mc('m_bezug', 'zeiger', 'Im Zeigerdiagramm der Reihenschaltung zeichnet man zuerst den <b>Strom I</b> waagerecht. Warum?', [
        'Der Strom ist in der Reihenschaltung in allen Bauteilen gleich – er ist die gemeinsame Bezugsgröße.',
        { t: 'Weil der Strom immer der größte Zeiger ist.' },
        { t: 'Weil der Strom in Phase mit der Gesamtspannung U ist.', tag: 'phase_r' },
        { t: `Weil der Strom in Phase mit ${UL} ist.`, tag: 'phase_lc' }],
        `In der Reihenschaltung fließt durch R und L <b>derselbe Strom</b>. An ihm misst man die Phasenlage: ${UR} liegt in Phase mit I, ${UL} eilt 90° vor.`, { time: 45 }),
      num('n_z2', 'rl', `Bühnenleuchte mit Drossel: <b>R = ${R} Ω</b>, <b>${XL} = ${X} Ω</b>. Wie groß ist der Scheinwiderstand Z?`, Z, 'Ω',
        `Widerstandsdreieck: Z = √(R² + ${XL}²) = √(${R}² + ${X}²) Ω = <b>${Z} Ω</b>.`, { visual: `<div class="tri-vis">${AC.tri()}</div>`, wrongs: [
          { v: R + X, tag: 'arith_add', msg: 'Einfach addiert. R und X<sub>L</sub> stehen senkrecht aufeinander: Z = √(R² + X<sub>L</sub>²).' },
          { v: Math.abs(X - R), tag: 'arith_add', msg: 'Einfach subtrahiert. Z = √(R² + X<sub>L</sub>²).' },
          { v: Math.sqrt(Math.abs(X * X - R * R)), tag: 'pyth_minus', msg: 'Minus statt plus: Z = √(R² + X<sub>L</sub>²).' }] }),
      num('n_i2', 'rl', `Gleiche Leuchte am <b>230-V-Netz</b> (R = ${R} Ω, ${XL} = ${X} Ω, Z = ${Z} Ω). Welcher Strom I fließt?`, I, 'A',
        `I = U / Z = 230 V / ${Z} Ω = <b>${fmt(I, 2)} A</b>.`, { wrongs: [
          { v: 230 / R, tag: 'r_statt_z', msg: 'Mit R gerechnet. Bei Wechselstrom begrenzt der Scheinwiderstand Z den Strom: I = U / Z.' },
          { v: 230 / (R + X), tag: 'arith_add', msg: 'R und X<sub>L</sub> einfach addiert. I = U / Z mit Z = √(R² + X<sub>L</sub>²).' },
          { v: 230 / X, tag: 'r_statt_z', msg: 'Nur mit X<sub>L</sub> gerechnet. Es zählt Z.' }] }),
      num('n_cos', 'rl', `Wie groß ist der <b>Leistungsfaktor cos φ</b> der Leuchte? (R = ${R} Ω, ${XL} = ${X} Ω, Z = ${Z} Ω)`, c, '',
        `cos φ = R / Z = ${R} Ω / ${Z} Ω = <b>${fmt(c, 2)}</b>.`, { abs: 0.011, time: 70, wrongs: [
          { v: Z / R, tag: 'cos_kehrwert', msg: 'Falsch herum: cos φ = R / Z. Der cos φ ist nie größer als 1.' },
          { v: X / Z, tag: 'sin_cos', msg: 'Das ist sin φ = X<sub>L</sub> / Z. Kosinus = Ankathete / Hypotenuse = R / Z.' },
          { v: R / X, tag: 'sin_cos', msg: 'R / X<sub>L</sub> ist der Kehrwert von tan φ. cos φ = R / Z.' }] }),
      num('n_phi', 'rl', `Und wie groß ist der <b>Phasenverschiebungswinkel φ</b>? (cos φ = ${fmt(c, 2)})`, phi, '°',
        `φ = arccos ${fmt(c, 2)} = <b>${fmt(phi, 1)}°</b>. Taschenrechner: SHIFT cos. Der Strom eilt der Gesamtspannung um ${fmt(phi, 1)}° nach.`, { abs: 0.6, time: 70, wrongs: [
          { v: Math.acos(c), tag: 'rad_modus', msg: 'Dein Taschenrechner steht auf RAD. Stell ihn auf DEG!' },
          { v: 90 - phi, tag: 'sin_cos', msg: 'Das ist 90° − φ: mit sin statt cos gerechnet?' }] }),
      mc('m_dreieck', 'zeiger', `Im Zeigerdiagramm ist U die Hypotenuse. Teilt man alle Spannungen durch I, entsteht das Widerstandsdreieck. Welche Aussage stimmt?`, [
        `Z = √(R² + ${XL}²) und cos φ = R / Z = ${UR} / U`,
        { t: `Z = R + ${XL} und cos φ = Z / R`, tag: 'arith_add' },
        { t: `Z = √(R² − ${XL}²) und cos φ = ${XL} / Z`, tag: 'pyth_minus' },
        { t: `Z = R · ${XL} und cos φ = ${UL} / U`, tag: 'sin_cos' }],
        `Spannungsdreieck (${UR}, ${UL}, U) und Widerstandsdreieck (R, ${XL}, Z) sind ähnlich: Z = √(R² + ${XL}²), <b>cos φ = R / Z = ${UR} / U</b>.`, { visual: `<div class="tri-vis">${AC.tri()}</div>`, time: 45 })
    ];
  }

  /* ---------- Act 5: Bierzelt – Leistung ---------- */
  const DEVICES = [
    { id: 'heiz', name: 'Heizstrahler', icon: 'heiz', P: 1840, U: 230, I: 8 },
    { id: 'fan', name: 'Lüftermotor', icon: 'fan', P: 1104, U: 230, I: 6 },
    { id: 'spot', name: 'Strahler mit Drossel', icon: 'spot', P: 368, U: 230, I: 3.2 },
    { id: 'cool', name: 'Kühlzelle', icon: 'cool', P: 690, U: 230, I: 4 }
  ];
  function act5() {
    const I = rnd.pick([4, 5, 6.5, 8]), c = rnd.pick([0.6, 0.7, 0.8, 0.85]), s = Math.sqrt(1 - c * c);
    const S = 230 * I, P = S * c, Q = S * s;
    const [px, qy] = rnd.pick([[4, 3], [3, 4], [4, 2], [5, 2], [3, 3], [6, 3]]);
    const step = rnd.pick([0.5, 1, 2]);
    const Pt = px * step, Qt = qy * step, St = Math.hypot(Pt, Qt);
    const part = rnd.pick(['A', 'B', 'C']);
    const ansBier = { A: 'Blindleistung Q', B: 'Wirkleistung P', C: 'Scheinleistung S' };
    const opts = ['Blindleistung Q', 'Wirkleistung P', 'Scheinleistung S', 'Leistungsfaktor cos φ'];
    return [
      game('g_messp', 'leistung', 'messp', 'Sepps Netzbetreiber meckert über zu viel Strom. Schließ alle <b>vier Geräte</b> an den Messkoffer an: Wattmeter (P), Voltmeter (U), Amperemeter (I).', { devices: rnd.shuffle(DEVICES) },
        'Nur beim <b>Heizstrahler</b> ist P = U · I. Bei Motor, Drossel und Kompressor ist P kleiner als U · I: Sie haben Spulen, Strom und Spannung sind phasenverschoben.', { time: 100, base: 140 }),
      mc('m_puizu', 'leistung', 'Beim Heizstrahler ist P = U · I. Beim Lüftermotor ist P deutlich <b>kleiner</b> als U · I. Warum?', [
        'Der Motor hat Spulen: Strom und Spannung sind phasenverschoben. Ein Teil pendelt als Blindleistung hin und her.',
        { t: 'Das Wattmeter misst beim Motor ungenau.', tag: 'pqs' },
        { t: 'Der Motor braucht Strom, aber keine Spannung.', tag: 'pqs' },
        { t: 'Beim Motor muss man U und I mit √2 multiplizieren.', tag: 'pqs' }],
        '<b>U · I ist die Scheinleistung S</b> – so viel Strom muss das Netz liefern. Nur der Anteil <b>P = U · I · cos φ</b> wird in Arbeit oder Wärme umgesetzt. Der Rest, die <b>Blindleistung Q</b>, baut das Magnetfeld auf und wieder ab.', { time: 50, base: 140 }),
      mc('m_bier', 'leistung', `Sepps Weizenbier-Modell: Was entspricht im Glas dem Teil <b>${part}</b>?`,
        [ansBier[part], ...opts.filter(x => x !== ansBier[part]).map(x => ({ t: x, tag: 'pqs' }))],
        '<b>Schaum = Blindleistung Q</b>: füllt das Glas, macht aber nicht satt. <b>Bier = Wirkleistung P</b>: wird wirklich genutzt. <b>Ganzes Glas = Scheinleistung S</b>: so viel muss der Wirt ausschenken bzw. das Netz liefern. (Achtung: Leistungen addiert man geometrisch, S² = P² + Q².)',
        { visual: `<div class="glass-vis">${AC.glass()}</div>`, exVisual: `<div class="glass-vis">${AC.glass({ labels: 'pqs' })}</div>`, time: 40 }),
      num('n_s', 'leistung', `Motor der Zapfanlage: U = 230 V, <b>I = ${fmt(I, 1)} A</b>, <b>cos φ = ${fmt(c, 2)}</b>. Wie groß ist die <b>Scheinleistung S</b>?`, S, 'VA',
        `S = U · I = 230 V · ${fmt(I, 1)} A = <b>${fmt(S, 0)} VA</b>. (Ohne cos φ!)`, { wrongs: [
          { v: P, tag: 'pqs', msg: 'Das ist die Wirkleistung P (mit cos φ). Scheinleistung: S = U · I.' },
          { v: Q, tag: 'pqs', msg: 'Das ist die Blindleistung Q. Scheinleistung: S = U · I.' },
          { v: S / c, tag: 'cos_kehrwert', msg: 'Durch cos φ geteilt. S = U · I – ohne cos φ.' }] }),
      num('n_p', 'leistung', `Gleicher Motor (U = 230 V, I = ${fmt(I, 1)} A, cos φ = ${fmt(c, 2)}). Wie groß ist die <b>Wirkleistung P</b>?`, P, 'W',
        `P = U · I · cos φ = 230 V · ${fmt(I, 1)} A · ${fmt(c, 2)} = <b>${fmt(P, 0)} W</b>.`, { wrongs: [
          { v: S, tag: 'cos_vergessen', msg: 'cos φ vergessen. Das ist die Scheinleistung S.' },
          { v: Q, tag: 'sin_cos', msg: 'Mit sin φ gerechnet – das ist die Blindleistung Q. Wirkleistung: P = U · I · cos φ.' },
          { v: S / c, tag: 'cos_kehrwert', msg: 'Durch cos φ geteilt statt malgenommen.' }] }),
      num('n_q', 'leistung', `Und die <b>Blindleistung Q</b>? (S = ${fmt(S, 0)} VA, P = ${fmt(P, 0)} W)`, Q, 'var',
        `Leistungsdreieck: Q = √(S² − P²) = √(${fmt(S, 0)}² − ${fmt(P, 0)}²) = <b>${fmt(Q, 0)} var</b>. (Oder Q = U · I · sin φ.)`, { time: 90, wrongs: [
          { v: S - P, tag: 'arith_add', msg: 'Einfach subtrahiert. P, Q und S bilden ein rechtwinkliges Dreieck: Q = √(S² − P²).' },
          { v: Math.sqrt(S * S + P * P), tag: 'pyth_minus', msg: 'Plus statt minus: Q = √(S² − P²).' },
          { v: P, tag: 'pqs', msg: 'Das ist die Wirkleistung P.' }] }),
      game('g_vpp', 'leistung', 'vecpad', `Zeichne das <b>Leistungsdreieck</b> der Kühlanlage: P = <b>${fmt(Pt, 1)} kW</b>, Q = <b>${fmt(Qt, 1)} kvar</b> (induktiv).`, { mode: 'p', ax: px, ay: qy, step },
        `P waagerecht (${px} Kästchen), Q induktiv senkrecht nach oben (${qy} Kästchen). S ist die Hypotenuse: S = √(P² + Q²) = ${fmt(St, 2)} kVA.`, { time: 120, base: 200, tag: 'zeiger_richtung' }),
      num('n_cos2', 'leistung', `Kühlanlage: P = ${fmt(Pt, 1)} kW, S = ${fmt(St, 2)} kVA. Wie groß ist der <b>Leistungsfaktor cos φ</b>?`, Pt / St, '',
        `cos φ = P / S = ${fmt(Pt, 1)} kW / ${fmt(St, 2)} kVA = <b>${fmt(Pt / St, 2)}</b>.`, { abs: 0.011, time: 70, wrongs: [
          { v: St / Pt, tag: 'cos_kehrwert', msg: 'Falsch herum: cos φ = P / S. Er ist nie größer als 1.' },
          { v: Qt / St, tag: 'sin_cos', msg: 'Das ist sin φ = Q / S. cos φ = P / S.' }] })
    ];
  }

  /* ---------- Act 6: Einlass – Fakt oder Fake / R, L oder C ---------- */
  const FACTS = [
    { id: 'k_xlf', topic: 'xlxc', t: 'X<sub>L</sub> steigt mit der Frequenz.', a: true, ex: 'X<sub>L</sub> = 2π · f · L.' },
    { id: 'k_xcf', topic: 'xlxc', t: 'X<sub>C</sub> steigt mit der Frequenz.', a: false, tag: 'xl_f', ex: 'X<sub>C</sub> = 1 / (2π · f · C) sinkt mit f.' },
    { id: 'k_rf', topic: 'xlxc', t: 'Ein ohmscher Widerstand hängt nicht von der Frequenz ab.', a: true, ex: 'R ist frequenzunabhängig.' },
    { id: 'k_xcform', topic: 'xlxc', t: 'X<sub>C</sub> = 2π · f · C', a: false, tag: 'xl_xc', ex: 'X<sub>C</sub> = 1 / (2π · f · C).' },
    { id: 'k_cdc', topic: 'xlxc', t: 'Ein Kondensator lässt Gleichstrom durch.', a: false, tag: 'xl_f', ex: 'Bei f = 0 sperrt der Kondensator.' },
    { id: 'k_ldc', topic: 'xlxc', t: 'Bei Gleichstrom wirkt an der Spule nur ihr Drahtwiderstand.', a: true, ex: 'f = 0 → X<sub>L</sub> = 0.' },
    { id: 'k_lnach', topic: 'phase', t: 'Bei der Spule eilt der Strom der Spannung um 90° nach.', a: true, ex: 'An der Spule kommt der Strom zu spät.' },
    { id: 'k_cnach', topic: 'phase', t: 'Beim Kondensator eilt der Strom der Spannung um 90° nach.', a: false, tag: 'phase_lc', ex: 'Beim Kondensator eilt der Strom vor.' },
    { id: 'k_rphase', topic: 'phase', t: 'Am ohmschen Widerstand sind Strom und Spannung in Phase.', a: true, ex: 'φ = 0°.' },
    { id: 'k_dreh', topic: 'zeiger', t: 'Zeiger drehen sich gegen den Uhrzeigersinn.', a: true, ex: 'Mathematisch positiver Drehsinn.' },
    { id: 'k_iref', topic: 'zeiger', t: 'In der Reihenschaltung ist der Strom in allen Bauteilen gleich.', a: true, ex: 'Darum ist I der Bezugszeiger.' },
    { id: 'k_uadd', topic: 'rl', t: `In der RL-Reihenschaltung gilt U = ${UR} + ${UL}.`, a: false, tag: 'arith_add', ex: `U = √(${UR}² + ${UL}²).` },
    { id: 'k_upyth', topic: 'rl', t: `U² = ${UR}² + ${UL}²`, a: true, ex: 'Pythagoras im Spannungsdreieck.' },
    { id: 'k_zadd', topic: 'rl', t: 'Z = R + X<sub>L</sub>', a: false, tag: 'arith_add', ex: 'Z = √(R² + X<sub>L</sub>²).' },
    { id: 'k_ohmm', topic: 'rl', t: 'Das Ohmmeter misst an einer Spule nur den Wirkwiderstand R.', a: true, ex: 'Es misst mit Gleichstrom.' },
    { id: 'k_cosrz', topic: 'rl', t: 'cos φ = R / Z', a: true, ex: 'Ankathete durch Hypotenuse.' },
    { id: 'k_cos1', topic: 'rl', t: 'cos φ kann größer als 1 sein.', a: false, tag: 'cos_kehrwert', ex: 'cos φ liegt zwischen 0 und 1.' },
    { id: 'k_pw', topic: 'leistung', t: 'Wirkleistung wird in W angegeben.', a: true, ex: 'P in Watt.' },
    { id: 'k_qva', topic: 'leistung', t: 'Blindleistung wird in VA angegeben.', a: false, tag: 'einheit_var', ex: 'Q in var, S in VA.' },
    { id: 'k_sui', topic: 'leistung', t: 'S = U · I', a: true, ex: 'Scheinleistung in VA.' },
    { id: 'k_pmot', topic: 'leistung', t: 'Beim Motor gilt P = U · I.', a: false, tag: 'cos_vergessen', ex: 'P = U · I · cos φ.' },
    { id: 'k_spq', topic: 'leistung', t: 'S² = P² + Q²', a: true, ex: 'Leistungsdreieck.' },
    { id: 'k_heiz1', topic: 'leistung', t: 'Beim Heizstrahler ist cos φ = 1.', a: true, ex: 'Rein ohmsche Last: P = S.' },
    { id: 'k_schaum', topic: 'leistung', t: 'Im Weizenbier-Modell ist der Schaum die Wirkleistung.', a: false, tag: 'pqs', ex: 'Schaum = Blindleistung Q.' },
    { id: 'k_ipu', topic: 'leistung', t: 'I = P / (U · cos φ)', a: true, ex: 'Strom aus der Wirkleistung.' },
    { id: 'k_kleincos', topic: 'leistung', t: 'Je kleiner cos φ, desto kleiner der Strom bei gleicher Wirkleistung.', a: false, tag: 'cos_vergessen', ex: 'Kleiner cos φ → größerer Strom.' },
    { id: 'k_pendel', topic: 'leistung', t: 'Blindleistung pendelt zwischen Netz und Spule hin und her.', a: true, ex: 'Sie wird nicht in Wärme umgesetzt.' }
  ];
  const RLC = [
    { id: 'r_vor', t: 'Strom eilt 90° vor', a: 'C', tag: 'phase_lc' },
    { id: 'r_nach', t: 'Strom eilt 90° nach', a: 'L', tag: 'phase_lc' },
    { id: 'r_phi0', t: 'φ = 0°', a: 'R', tag: 'phase_r' },
    { id: 'r_steigt', t: 'Widerstand steigt mit f', a: 'L', tag: 'xl_f', topic: 'xlxc' },
    { id: 'r_sinkt', t: 'Widerstand sinkt mit f', a: 'C', tag: 'xl_f', topic: 'xlxc' },
    { id: 'r_konst', t: 'Widerstand unabhängig von f', a: 'R', tag: 'xl_f', topic: 'xlxc' },
    { id: 'r_sperrt', t: 'Sperrt Gleichstrom', a: 'C', tag: 'xl_f', topic: 'xlxc' },
    { id: 'r_formL', t: 'X = 2π · f · L', a: 'L', tag: 'xl_xc', topic: 'xlxc' },
    { id: 'r_formC', t: 'X = 1 / (2π · f · C)', a: 'C', tag: 'xl_xc', topic: 'xlxc' },
    { id: 'r_heiz', t: 'Heizdraht im Heizstrahler', a: 'R', tag: 'phase_r', ex: 'Wird warm, keine Phasenverschiebung' },
    { id: 'r_schuetz', t: 'Schützspule', a: 'L', tag: 'phase_lc' },
    { id: 'r_selbst', t: 'Selbstinduktion', a: 'L', tag: 'selbstind' },
    { id: 'r_oL', vis: true, osz: 'L', a: 'L', tag: 'phase_lc', ex: 'i kommt später' },
    { id: 'r_oC', vis: true, osz: 'C', a: 'C', tag: 'phase_lc', ex: 'i kommt früher' },
    { id: 'r_oR', vis: true, osz: 'R', a: 'R', tag: 'phase_r', ex: 'gleichzeitig' },
    { id: 'r_zL', vis: true, zg: 'L', a: 'L', tag: 'phase_lc', ex: 'I zeigt nach unten (eilt nach)' },
    { id: 'r_zC', vis: true, zg: 'C', a: 'C', tag: 'phase_lc', ex: 'I zeigt nach oben (eilt vor)' }
  ];
  const rlcCard = c => Object.assign({}, c, {
    topic: c.topic || 'phase',
    html: c.osz ? `<div class="cardvis">${AC.scope2(PHI[c.osz], { small: true })}</div>` : c.zg ? `<div class="cardvis z">${AC.phasorUI(PHI[c.zg])}</div>` : c.t
  });
  function act6() {
    const vis = rnd.sample(RLC.filter(c => c.vis), 4), txt = rnd.sample(RLC.filter(c => !c.vis), 5);
    return [
      game('a2_fakt', 'mix', 'swipe', 'FAKT oder FAKE? LAG schmuggelt Falschinfos aufs Gelände. ← FAKE · FAKT →', { mode: 'fact', cards: rnd.sample(FACTS, 10) }, '', { noTimer: true, base: 60 }),
      game('a2_rlc', 'phase', 'sort3', 'Sortier die Bauteile: <b>R, L oder C?</b> Tasten 1 · 2 · 3', { cards: rnd.shuffle([...vis, ...txt]).map(rlcCard) }, '', { noTimer: true, base: 60 })
    ];
  }

  /* ---------- Act 7: BOSS DJ LAG ---------- */
  function hausmeister(id = 'boss_haus', pre = '') {
    const P = rnd.pick([1100, 1500, 2200]), c = rnd.pick([0.75, 0.8, 0.85]), I = P / (230 * c);
    return num(id, 'leistung', `${pre}Der Hausmeister rechnet für einen Motor mit <b>P = ${fmt(P / 1000, 1)} kW</b>: „I = ${P} W / 230 V = ${fmt(P / 230, 2)} A.“ Der Motor hat aber <b>cos φ = ${fmt(c, 2)}</b>. Welcher Strom fließt wirklich?`, I, 'A',
      `I = P / (U · cos φ) = ${P} W / (230 V · ${fmt(c, 2)}) = <b>${fmt(I, 2)} A</b>. Der Hausmeister hat den Blindstrom vergessen – mit seinem Wert wäre die Leitung zu knapp bemessen.`, { time: 80, base: 170, wrongs: [
        { v: P / 230, tag: 'cos_vergessen', msg: 'Das ist der Wert vom Hausmeister: cos φ vergessen. I = P / (U · cos φ).' },
        { v: P * c / 230, tag: 'cos_kehrwert', msg: 'Mit cos φ malgenommen statt geteilt: I = P / (U · cos φ).' }] });
  }
  function bossQ(id = 'boss_q', pre = '') {
    const [p, q, s] = rnd.pick([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [12, 5, 13]]);
    const k = rnd.pick([200, 250, 500]);
    return num(id, 'leistung', `${pre}LAGs Nebelmaschinen-Park: <b>S = ${fmt(s * k, 0)} VA</b>, <b>P = ${fmt(p * k, 0)} W</b>. Wie viel <b>Blindleistung Q</b> pumpt er ins Netz?`, q * k, 'var',
      `Q = √(S² − P²) = √(${s * k}² − ${p * k}²) = <b>${fmt(q * k, 0)} var</b>.`, { wrongs: [
        { v: (s - p) * k, tag: 'arith_add', msg: 'Einfach subtrahiert. Q = √(S² − P²).' },
        { v: Math.hypot(s, p) * k, tag: 'pyth_minus', msg: 'Plus statt minus: Q = √(S² − P²).' }] });
  }
  function bossZ(id, pre, R, X, Z) {
    return num(id, 'rl', `${pre}LAGs Drossel: <b>R = ${R} Ω</b>, <b>${XL} = ${X} Ω</b>. Scheinwiderstand Z?`, Z, 'Ω',
      `Z = √(R² + ${XL}²) = √(${R}² + ${X}²) Ω = <b>${Z} Ω</b>.`, { wrongs: [
        { v: R + X, tag: 'arith_add', msg: 'Einfach addiert. Z = √(R² + X<sub>L</sub>²).' },
        { v: Math.sqrt(Math.abs(X * X - R * R)), tag: 'pyth_minus', msg: 'Minus statt plus.' }] });
  }
  function act7() {
    const k = rnd.pick(['L', 'C', 'R', 'L']);
    const f = rnd.pick([50, 100, 200]), LmH = rnd.pick([50, 100, 200, 300]), xl = PI2 * f * LmH / 1000;
    const [R, X, Z] = rnd.pick(RTRI.filter(t => t[2] <= 200));
    const c = R / Z;
    return [
      compTask('boss_comp', k, 'oszi', '„Bei mir kommt alles zu spät!“ ', { time: 35, base: 150 }),
      num('boss_xl', 'xlxc', `LAG dreht die Frequenz auf <b>f = ${f} Hz</b>. Seine Spule hat <b>L = ${LmH} mH</b>. Wie groß ist ${XL}?`, xl, 'Ω',
        `${XL} = 2π · f · L = 2π · ${f} 1/s · ${fmt(LmH / 1000, 3)} H = <b>${fmt(xl, 1)} Ω</b>.`, { base: 170, wrongs: [
          { v: f * LmH / 1000, tag: 'zwei_pi', msg: '2π vergessen.' },
          { v: xl * 1000, tag: 'einheit', msg: 'mH nicht in H umgerechnet.' },
          { v: 1 / xl, tag: 'xl_xc', msg: 'Das ist die Kondensator-Formel.' }] }),
      bossZ('boss_z', '', R, X, Z),
      num('boss_i', 'rl', `Die Drossel (Z = ${Z} Ω) hängt am <b>230-V-Netz</b>. Welcher Strom fließt?`, 230 / Z, 'A',
        `I = U / Z = 230 V / ${Z} Ω = <b>${fmt(230 / Z, 2)} A</b>.`, { base: 170, wrongs: [
          { v: 230 / R, tag: 'r_statt_z', msg: 'Mit R statt Z gerechnet.' },
          { v: 230 / (R + X), tag: 'arith_add', msg: 'R und X<sub>L</sub> einfach addiert.' }] }),
      num('boss_cos', 'rl', `cos φ der Drossel? (R = ${R} Ω, Z = ${Z} Ω)`, c, '',
        `cos φ = R / Z = ${R} / ${Z} = <b>${fmt(c, 2)}</b>.`, { abs: 0.011, base: 170, wrongs: [
          { v: Z / R, tag: 'cos_kehrwert', msg: 'Falsch herum: cos φ = R / Z.' },
          { v: X / Z, tag: 'sin_cos', msg: 'Das ist sin φ.' }] }),
      hausmeister(),
      bossQ(),
      mc('boss_final', 'rl', 'FINISHER! Welche Aussage über die Reihenschaltung aus R und L stimmt?', [
        `U = √(${UR}² + ${UL}²), der Strom eilt der Spannung nach, cos φ = R / Z`,
        { t: `U = ${UR} + ${UL}, der Strom eilt der Spannung nach, cos φ = R / Z`, tag: 'arith_add' },
        { t: `U = √(${UR}² + ${UL}²), der Strom eilt der Spannung vor, cos φ = R / Z`, tag: 'phase_lc' },
        { t: `U = √(${UR}² + ${UL}²), der Strom eilt der Spannung nach, cos φ = Z / R`, tag: 'cos_kehrwert' }],
        `Geometrische Addition, Strom eilt nach (induktiv), <b>cos φ = R / Z</b> (zwischen 0 und 1).`, { time: 45, base: 200 })
    ];
  }
  function reload() {
    const [R, X, Z] = rnd.pick(RTRI.filter(t => t[2] <= 200));
    return [compTask('boss_comp', rnd.pick(['L', 'C', 'R']), 'oszi', 'LAG lädt nach! ', { base: 150 }), bossZ('boss_z', 'LAG lädt nach! ', R, X, Z), hausmeister('boss_haus', 'LAG lädt nach! '), bossQ('boss_q', 'LAG lädt nach! ')];
  }

  /* ---------- Beschriftungen für die Auswertung ---------- */
  const LABELS = {
    g_flab: 'Frequenz-Labor: R, L, C zuordnen', m_f2: 'f verdoppelt: X_L doppelt, X_C halb', n_xl: 'X_L berechnen', n_xc: 'X_C berechnen', m_xf: 'X-f-Diagramm erkennen',
    m_dc: 'Spule und Kondensator bei Gleichstrom', n_fxl: 'f aus X_L berechnen', m_blind: 'Warum Blindwiderstand?',
    g_phz: 'Stromzeiger für R, L, C einstellen', m_osz1: 'Bauteil am Oszillogramm erkennen', m_osz2: 'Bauteil am Oszillogramm erkennen (2)', m_merk: 'Strom eilt vor/nach: welches Bauteil?',
    m_zg1: 'Bauteil am Zeigerdiagramm erkennen', m_5ms: 'Phasenverschiebung in ms', m_warumL: 'Ursache: Selbstinduktion',
    g_messrl: 'RL-Labor: U_R, U_L, U, I messen', m_sum: 'U_R + U_L ≠ U: geometrische Addition', n_ugeo: 'U aus U_R und U_L', m_ohm: 'Schützspule: R vom Ohmmeter reicht nicht',
    n_z: 'Z = U / I', n_xl2: 'X_L = √(Z² − R²)', n_L: 'L aus X_L berechnen',
    g_vpu: 'Zeigerdiagramm RL zeichnen', m_bezug: 'Strom als Bezugszeiger', n_z2: 'Z aus R und X_L', n_i2: 'I = U / Z', n_cos: 'cos φ = R / Z', n_phi: 'φ aus cos φ', m_dreieck: 'Widerstandsdreieck',
    g_messp: 'Leistungs-Messkoffer: P, U, I', m_puizu: 'Warum P < U · I beim Motor', m_bier: 'Weizenbier-Modell P, Q, S', n_s: 'S = U · I', n_p: 'P = U · I · cos φ', n_q: 'Q aus S und P',
    g_vpp: 'Leistungsdreieck zeichnen', n_cos2: 'cos φ = P / S',
    a2_fakt: 'Einlass Nacht 2: Fakt oder Fake', a2_rlc: 'Einlass Nacht 2: R, L oder C?',
    boss_comp: 'Boss: Bauteil am Oszillogramm', boss_xl: 'Boss: X_L berechnen', boss_z: 'Boss: Z berechnen', boss_i: 'Boss: I = U / Z', boss_cos: 'Boss: cos φ',
    boss_haus: 'Boss: I = P / (U · cos φ) (Hausmeister)', boss_q: 'Boss: Blindleistung Q', boss_final: 'Boss: Aussagen RL-Reihenschaltung'
  };
  const plain = s => String(s).replace(/<sub>(.*?)<\/sub>/g, '_$1').replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '');
  FACTS.forEach(f => { LABELS[f.id] = 'Fakt/Fake: ' + plain(f.t) + (f.a ? ' (stimmt)' : ' (falsch)'); });
  RLC.forEach(c => { LABELS[c.id] = 'R, L oder C: ' + (c.t ? plain(c.t) : c.osz ? 'Oszillogramm' : 'Zeigerdiagramm') + ' → ' + c.a; });

  Object.assign(T.ERR, ERR);
  Object.assign(T.LABELS, LABELS);
  T.TOPICS2 = TOPICS;
  T.ACTS2 = [act1, act2, act3, act4, act5, act6, act7];
  T.reload2 = reload;
  T.reload1 = () => { const S = T.signal({ big: true, net: true }); return ['uh', 'U', 'T', 'f'].map(k => T.oszi(k, S, 'FLATLINE lädt nach! ')); };
})();
