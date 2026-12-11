/* WAVEFEST – Spielablauf */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const screen = $('#screen'), hud = $('#hud'), fx = $('#fx'), app = $('#app');
  const T = Tasks, USS = T.USS;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtFans = n => Math.round(n).toLocaleString('de-DE');
  const fmtTime = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const fmtNum = x => { const a = Math.abs(x); const d = a >= 100 ? 1 : a >= 10 ? 2 : 3; return (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('de-DE', { maximumFractionDigits: d }); };

  const store = {
    get(k, d) { try { const v = localStorage.getItem('wf_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('wf_' + k, JSON.stringify(v)); } catch (e) { /* egal */ } }
  };

  /* ---------- Running Order ---------- */
  const ACTS1 = [
    { time: '18:00', name: 'Aggregat-Zelt', npc: 'kofi', who: 'Kofi · Aggregate', topic: 'Wie entsteht Wechselspannung?',
      intro: 'Yo, ich bin Kofi – ich kümmere mich um die Aggregate. FLATLINE hat mein Messgerät lahmgelegt. Ich muss wissen, wie die Leiterschleife im Magnetfeld steht, wenn die Spannung null oder maximal ist. Dreh du mal – das Oszi zeigt dir, was passiert.',
      info: '<p>Dreht sich eine <b>Leiterschleife im Magnetfeld</b>, schneiden die Leiter Feldlinien. Dabei wird eine Spannung <b>induziert</b>.</p><ul><li>Leiter bewegen sich <b>quer</b> zu den Feldlinien → u ist maximal (90°, 270°)</li><li>Leiter bewegen sich <b>entlang</b> der Feldlinien → u = 0 (0°, 180°)</li><li>Eine Umdrehung = eine Periode: <b>u = û · sin α</b></li></ul>',
      outro: 'Läuft! Das Aggregat brummt. Jetzt muss es noch ans Netz.' },
    { time: '19:00', name: 'Netzkupplung', npc: 'kofi', who: 'Kofi · Aggregate', topic: 'Frequenz, Periodendauer, Drehzahl',
      intro: 'Jetzt wird’s ernst: Unsere Aggregate sollen ins Festivalnetz einspeisen. Dafür müssen sie exakt im Takt laufen – gleiche Frequenz, gleiche Phase. Sonst: KNALL. Die Synchronlampen zeigen dir den richtigen Moment.',
      info: '<ul><li><b>Frequenz f</b> = Perioden pro Sekunde, Einheit Hertz (Hz)</li><li>Unser Aggregat: 1 Umdrehung = 1 Periode → 50 Hz = 50 Umdrehungen pro Sekunde = <b>3000 1/min</b></li><li><b>Periodendauer T = 1 / f</b> → bei 50 Hz: T = 0,02 s = 20 ms</li><li>Kuppeln, wenn die Synchronlampen <b>dunkel</b> sind: Dann passt die Phase.</li></ul>',
      outro: 'Beide Aggregate laufen synchron. Das Netz steht – Licht an!' },
    { time: '20:00', name: 'Technik-Container', npc: 'marco', who: 'Marco · Kollege', topic: 'Wer hat recht: 325 V oder 230 V?',
      intro: 'Stopp, stopp, STOPP! Ich hab mit dem Oszi an der Unterverteilung 325 V gemessen. Das ist viel zu viel – ich brech die Show ab! … Was, dein Multimeter zeigt 230 V? Einer von uns misst Mist. Miss nach!',
      info: `<ul><li><b>Scheitelwert û</b> (u<sub>s</sub>): größter Augenblickswert – zeigt das <b>Oszilloskop</b></li><li><b>Effektivwert U</b>: zeigt das <b>Multimeter (V~)</b>. An einem Widerstand entsteht genauso viel Wärme wie bei einer gleich großen Gleichspannung.</li><li><b>û = √2 · U ≈ 1,41 · U</b> und U = û / √2</li><li><b>Spitze-Tal-Wert ${USS} = 2 · û</b></li></ul>`,
      outro: 'Okay, okay … beide Geräte messen richtig. Die Show läuft weiter. Sorry für den Stress!' },
    { time: '21:00', name: 'Front of House', npc: 'emre', who: 'Emre · Ton', topic: 'Oszillogramme auswerten',
      intro: 'Hey, ich bin Emre vom Front of House. FLATLINE hat alle Messwerte vom Mischpult gelöscht. Ich hab nur noch die Oszillogramme. Lies sie für mich aus – Kästchen zählen, mal Teilung, fertig.',
      info: `<ul><li><b>û</b> = Kästchen von der Mittellinie bis zur Spitze · V/DIV</li><li><b>${USS}</b> = Kästchen vom Tal bis zur Spitze · V/DIV</li><li><b>T</b> = Kästchen für eine <b>ganze</b> Periode · ms/DIV</li><li><b>f = 1 / T</b> – T vorher in Sekunden umrechnen!</li><li><b>U = û / √2</b></li></ul>`,
      outro: 'Alle Werte zurück, der Sound ist sauber. Ich schulde dir ein Getränk!' },
    { time: '22:00', name: 'Bass-Drop', npc: 'nova', who: 'DJ NOVA · Headlinerin', topic: 'f = 1 / T – mit den Ohren',
      intro: 'Hi, ich bin NOVA! Um Mitternacht spiele ich die Mainstage – aber FLATLINE hat meine Synthies verstellt. Ich sag dir die Frequenz, du stellst die Periodendauer ein. Und dann: DROP! (Mit Ton macht’s mehr Spaß.)',
      info: '<ul><li><b>f = 1 / T</b> und <b>T = 1 / f</b></li><li>Kurze Periodendauer → hohe Frequenz → <b>hoher Ton</b></li><li>Mit Sekunden rechnen: 1 ms = 0,001 s</li><li>Beispiel: 200 Hz → T = 1 / 200 s = 0,005 s = <b>5 ms</b></li></ul>',
      outro: 'Der Bass sitzt perfekt. Wir sehen uns um Mitternacht auf der Mainstage!' },
    { time: '23:00', name: 'Einlass', npc: 'mo', who: 'Mo · Security', topic: 'Blitzrunde: Fakt oder Fake?', arcade: true,
      intro: 'Ich bin Mo vom Einlass. FLATLINE schleust Fake-Infos aufs Gelände. Nur echte Fakten kommen rein. Danach sortierst du die Bändchen: Scheitelwert oder Effektivwert. Zack, zack – die Schlange ist lang!',
      info: '<ul><li>Pfeiltasten <b>← →</b>, die Buttons oder am Handy <b>wischen</b></li><li>Jede Karte hat einen Timer – je schneller, desto mehr Fans</li><li>Mindestens 60 % richtig, sonst kippt die Stimmung</li></ul>',
      outro: 'Gelände sauber. Hier kommt kein Fake mehr rein. Respekt!' },
    { time: '00:00', name: 'Mainstage', npc: 'flatline', who: 'DJ FLATLINE', topic: 'BOSS: Hol dir die Bühne zurück', boss: true,
      intro: 'HAHAHA! Mitternacht – und die Mainstage gehört MIR! Auf meiner LED-Wand gibt es nur eine Linie: FLACH. Gleich ist geil! Willst du deine Welle zurück? Dann knack meine Signale!',
      info: '<ul><li>Jede richtige Antwort trifft FLATLINE</li><li>Jeder Fehler kostet viel Hype</li><li>Zum Schluss der <b>Augenblickswert</b>: u = û · sin(360° · f · t). Taschenrechner auf <b>DEG</b> stellen!</li></ul>',
      outro: '' }
  ];

  const ACTS2 = [
    { time: '18:00', name: 'Backstage-Lager', npc: 'kofi', who: 'Kofi · Aggregate', topic: 'R, L oder C? Die Frequenz verrät es',
      intro: 'Nacht zwei, Crew! Im Lager stehen drei Kisten ohne Beschriftung: ein Widerstand, eine Spule, ein Kondensator. Bei 50 Hz verhalten sich alle drei gleich – fies. Mit dem Funktionsgenerator kriegen wir raus, wer wer ist.',
      info: '<ul><li><b>Wirkwiderstand R</b>: hängt nicht von der Frequenz ab</li><li><b>Induktiver Blindwiderstand X<sub>L</sub> = 2π · f · L</b>: steigt mit f</li><li><b>Kapazitiver Blindwiderstand X<sub>C</sub> = 1 / (2π · f · C)</b>: sinkt mit f</li><li>Umrechnen: 1 mH = 0,001 H, 1 µF = 0,000001 F</li></ul>',
      outro: 'Kisten beschriftet, Lager sauber. Fast hätten wir den Kondensator in die Drossel-Kiste gepackt!' },
    { time: '19:00', name: 'Lichtpult', npc: 'ayla', who: 'Ayla · Lichttechnik', topic: 'Wer ist zuerst da: Strom oder Spannung?',
      intro: 'Hi, ich bin Ayla, ich mach das Licht. Ein Typ namens DJ LAG hat sich ins Lichtpult gehackt, jetzt kommt jeder Effekt zu spät. Zum Reparieren brauche ich die Phasenlage an R, L und C – im Linien- und im Zeigerdiagramm.',
      info: '<ul><li><b>Widerstand R:</b> u und i in Phase, φ = 0°</li><li><b>Spule L:</b> Strom eilt der Spannung um 90° <b>nach</b></li><li><b>Kondensator C:</b> Strom eilt der Spannung um 90° <b>vor</b></li><li>Liniendiagramm: Wessen Maximum weiter links liegt, ist zuerst da. Zeiger drehen <b>gegen den Uhrzeigersinn</b>.</li></ul>',
      outro: 'Die Lichtshow läuft wieder im Takt. Strom und Spannung haben keine Geheimnisse mehr vor uns.' },
    { time: '20:00', name: 'Schaltschrank', npc: 'marco', who: 'Marco · Kollege', topic: 'Reihenschaltung R und L: Wer hat sich vermessen?',
      intro: 'Ich dreh durch! An der Leuchte mit Drossel ergeben Lampenspannung plus Drosselspannung weit mehr als 230 V. Und die Schützspule zieht viel weniger Strom, als das Ohmmeter verspricht. Irgendwas stimmt hier nicht. Miss du mal nach!',
      info: '<ul><li>In der Reihenschaltung fließt durch R und L <b>derselbe Strom</b></li><li>U<sub>R</sub> und U<sub>L</sub> sind um 90° verschoben → <b>geometrisch addieren</b>: U = √(U<sub>R</sub>² + U<sub>L</sub>²)</li><li>Das Ohmmeter misst mit Gleichstrom nur <b>R</b>. Bei Wechselstrom zählt der <b>Scheinwiderstand Z = U / I</b></li><li>X<sub>L</sub> = √(Z² − R²)</li></ul>',
      outro: 'Okay … niemand hat sich vermessen. Pythagoras war schuld. Sorry für die Panik!' },
    { time: '21:00', name: 'Rigging', npc: 'jo', who: 'Meisterin Jo', topic: 'Zeigerdiagramm, Z und cos φ',
      intro: 'Jetzt zeig ich dir, wie Profis das machen: das Zeigerdiagramm wie im Tabellenbuch. Erst der Strom als Bezug, dann die Spannungen. Wer das sauber zeichnet, sieht Z und cos φ fast von selbst. Danach rechnen wir die Drossel der Bühnenleuchten durch.',
      info: '<ul><li>Reihenschaltung: <b>I waagerecht</b> als Bezug (fließt durch alle Bauteile)</li><li><b>U<sub>R</sub></b> in Phase mit I → waagerecht. <b>U<sub>L</sub></b> eilt I um 90° vor → senkrecht nach oben</li><li>Widerstandsdreieck: <b>Z = √(R² + X<sub>L</sub>²)</b>, I = U / Z</li><li><b>cos φ = R / Z = U<sub>R</sub> / U</b> · Taschenrechner auf DEG!</li></ul>',
      outro: 'Sauber gezeichnet, sauber gerechnet. So will ich das auch in der Prüfung sehen.' },
    { time: '22:00', name: 'Bierzelt', npc: 'sepp', who: 'Sepp · Bierzelt', topic: 'Wirk-, Blind- und Scheinleistung',
      intro: 'Servus! Mein Netzbetreiber meckert, weil im Bierzelt so viel Strom fließt – obwohl meine Geräte gar nicht so viel leisten. Erklär mir das mal. Am besten mit einem Weizen, mit Schaum kenn ich mich aus.',
      info: '<ul><li><b>Scheinleistung S = U · I</b> in VA – das ganze Glas</li><li><b>Wirkleistung P = U · I · cos φ</b> in W – das Bier, wird wirklich genutzt</li><li><b>Blindleistung Q = U · I · sin φ</b> in var – der Schaum, pendelt nur hin und her</li><li>Leistungsdreieck: <b>S² = P² + Q²</b>, cos φ = P / S, <b>I = P / (U · cos φ)</b></li></ul>',
      outro: 'Jetzt hab ich’s: Der Schaum füllt das Glas, aber satt macht nur das Bier. Und bezahlen muss ich trotzdem das ganze Glas.' },
    { time: '23:00', name: 'Einlass', npc: 'mo', who: 'Mo · Security', topic: 'Blitzrunde: Fakt oder Fake? R, L oder C?', arcade: true,
      intro: 'Mo hier. LAG schleust wieder Fake-Infos aufs Gelände. Erst Fakt oder Fake, dann sortierst du Bauteile: R, L oder C? Schnell sein – die Schlange ist noch länger als gestern!',
      info: '<ul><li>Fakt oder Fake: Pfeiltasten <b>← →</b>, Buttons oder wischen</li><li>R, L oder C: Tasten <b>1 2 3</b> oder die Buttons</li><li>Jede Karte hat einen Timer – mindestens 60 % richtig</li></ul>',
      outro: 'Hier kommt nichts mehr rein, was nicht stimmt. Saubere Arbeit!' },
    { time: '00:00', name: 'Mainstage', npc: 'lag', who: 'DJ LAG', topic: 'BOSS: Bring die Show in Phase', boss: true,
      intro: 'Ha … ha … ha … Sorry, kleine Verzögerung. Ich bin DJ LAG! Bei mir kommt der Strom immer zu spät, und das Netz ist voller Blindleistung. Deine Show? Buffering … Knack meine Aufgaben, wenn du kannst!',
      info: '<ul><li>Jede richtige Antwort trifft LAG</li><li>Jeder Fehler kostet viel Hype</li><li>Alles aus Nacht 2: Phasenlage, X<sub>L</sub>, Z, cos φ, P, Q, S. Taschenrechner auf <b>DEG</b>!</li></ul>',
      outro: '' }
  ];
  const RANKS = [[0, 'Rookie'], [3000, 'Roadie'], [8000, 'Techie'], [14000, 'Stage-Profi'], [21000, 'Headliner'], [29000, 'Festival-Legende']];
  const rankFor = s => RANKS.filter(r => s >= r[0]).pop()[1];
  const PRAISE = ['SAUBER!', 'KRASS!', 'NICE!', 'STARK!', 'LÄUFT!', 'BOMBE!', 'VOLLTREFFER!', 'ON POINT!', 'IN SYNC!', 'WELLE!'];
  const FAIL = ['KNALL!', 'AUTSCH!', 'DANEBEN!', 'FLATLINE!', 'RÜCKKOPPLUNG!'];
  const TAUNT1 = ['Gleich ist geil!', 'Wellen sind sooo 1890!', 'Flach ist das neue Laut!', 'Ohne Welle keine Party – genau mein Plan!', 'Deine Sinuskurve ist mir zu kurvig!', 'Hast du überhaupt einen Taschenrechner?'];
  const OUCH1 = ['ARGH! Meine Linie wackelt!', 'NEIN! Da ist ja wieder eine Welle!', 'Hör auf, Kenngrößen zu berechnen!', 'Woher weißt du DAS?!', 'Das … ist … sinusförmig!'];
  const TAUNT2 = ['Bei mir kommt der Strom immer zu spät!', 'Buffering … buffering …', 'cos φ = 0, Baby!', 'Mehr Spulen! Mehr Blindleistung!', 'Ping 999 ms!', 'Dein Zeiger zeigt in die falsche Richtung!'];
  const OUCH2 = ['Mein Lag … weg?!', 'NEIN! Alles in Phase!', 'Wie hast du DAS so schnell gerechnet?!', 'Error 404: Blindleistung not found!', 'Hör auf, Pythagoras zu benutzen!'];
  const TIPS = {
    xlxc: 'X<sub>L</sub> = 2π · f · L steigt mit f, X<sub>C</sub> = 1 / (2π · f · C) sinkt mit f. mH und µF vorher in H und F umrechnen!',
    phase: 'Spule: Der Strom kommt zu spät (eilt 90° nach). Kondensator: Der Strom eilt 90° vor. Widerstand: in Phase.',
    rl: 'In der RL-Reihenschaltung geometrisch addieren: U = √(U<sub>R</sub>² + U<sub>L</sub>²), Z = √(R² + X<sub>L</sub>²), cos φ = R / Z.',
    zeiger: 'I waagerecht als Bezug, U<sub>R</sub> in Richtung von I, U<sub>L</sub> senkrecht nach oben. U ist die Hypotenuse.',
    leistung: 'S = U · I, P = S · cos φ, Q = S · sin φ, S² = P² + Q². Strom: I = P / (U · cos φ).',
    erzeugung: 'Stell dir die Leiter vor: Schneiden sie Feldlinien (Bewegung quer zum Feld) → Spannung. Laufen sie entlang der Feldlinien → keine Spannung.',
    frequenz: 'f = 1 / T. Immer mit Sekunden rechnen: 20 ms = 0,02 s → f = 1 / 0,02 s = 50 Hz.',
    werte: 'Oszi → Scheitelwert û, Multimeter → Effektivwert U. û = √2 · U. Spitze-Tal-Wert = 2 · û.',
    oszi: 'Kästchen zählen und mit der Teilung (V/DIV oder ms/DIV) multiplizieren. Für T eine GANZE Periode nehmen.',
    augen: 'u = û · sin α mit α = 360° · f · t. t in Sekunden und den Taschenrechner auf DEG!'
  };
  const TECH1 = `
    <table class="tech"><thead><tr><th>Größe</th><th>Zeichen</th><th>So bekommst du sie</th></tr></thead><tbody>
      <tr><td>Periodendauer</td><td>T</td><td>Zeit für eine ganze Periode (s, ms)</td></tr>
      <tr><td>Frequenz</td><td>f</td><td>f = 1 / T, Einheit Hz = 1/s</td></tr>
      <tr><td>Scheitelwert</td><td>û (u<sub>s</sub>)</td><td>größter Augenblickswert, û = √2 · U</td></tr>
      <tr><td>Spitze-Tal-Wert</td><td>${USS}</td><td>${USS} = 2 · û</td></tr>
      <tr><td>Effektivwert</td><td>U</td><td>U = û / √2 ≈ 0,707 · û (zeigt das Multimeter)</td></tr>
      <tr><td>Augenblickswert</td><td>u</td><td>u = û · sin α = û · sin(360° · f · t)</td></tr>
    </tbody></table>
    <ul class="tech-list">
      <li>Generator mit einem Polpaar: 1 Umdrehung = 1 Periode. 50 Hz = 3000 1/min.</li>
      <li>Oszilloskop: Wert = Kästchen (DIV) · Teilung (V/DIV bzw. ms/DIV)</li>
      <li>Netz: U = 230 V, û ≈ 325 V, f = 50 Hz, T = 20 ms</li>
      <li>Tabellenbuch: S. 35 (Kenngrößen), S. 126 (Oszilloskop)</li>
    </ul>`;


  const TECH2 = `
    <table class="tech"><thead><tr><th>Größe</th><th>Formel</th><th>Merke</th></tr></thead><tbody>
      <tr><td>Induktiver Blindwiderstand</td><td>X<sub>L</sub> = 2π · f · L</td><td>steigt mit f</td></tr>
      <tr><td>Kapazitiver Blindwiderstand</td><td>X<sub>C</sub> = 1 / (2π · f · C)</td><td>sinkt mit f</td></tr>
      <tr><td>Gesamtspannung (R und L in Reihe)</td><td>U = √(U<sub>R</sub>² + U<sub>L</sub>²)</td><td>nicht einfach addieren!</td></tr>
      <tr><td>Scheinwiderstand</td><td>Z = √(R² + X<sub>L</sub>²) = U / I</td><td>X<sub>L</sub> = √(Z² − R²)</td></tr>
      <tr><td>Leistungsfaktor</td><td>cos φ = R / Z = U<sub>R</sub> / U = P / S</td><td>zwischen 0 und 1</td></tr>
      <tr><td>Scheinleistung</td><td>S = U · I</td><td>in VA</td></tr>
      <tr><td>Wirkleistung</td><td>P = U · I · cos φ</td><td>in W</td></tr>
      <tr><td>Blindleistung</td><td>Q = U · I · sin φ</td><td>in var</td></tr>
    </tbody></table>
    <ul class="tech-list">
      <li>Phasenlage: Widerstand φ = 0° · Spule: I eilt 90° nach · Kondensator: I eilt 90° vor</li>
      <li>Zeigerdiagramm Reihenschaltung: I waagerecht, U<sub>R</sub> in Phase mit I, U<sub>L</sub> 90° voraus (nach oben)</li>
      <li>Leistungsdreieck: S² = P² + Q² · Strom aus der Wirkleistung: I = P / (U · cos φ)</li>
      <li>1 mH = 0,001 H · 1 µF = 0,000001 F · 1 mA = 0,001 A</li>
    </ul>`;

  const NIGHTS = [
    { id: 1, short: 'Nacht 1', name: 'Die Welle', sub: 'Erzeugung · Frequenz · Effektivwert · Oszilloskop', villain: 'flatline', villainName: 'DJ FLATLINE', attack: 'FLATLINE-ATTACKE!',
      acts: ACTS1, tasks: T.ACTS, reload: T.reload1, topics: T.TOPICS, tech: TECH1, taunt: TAUNT1, ouch: OUCH1,
      tag: 'DJ FLATLINE hat das Festival sabotiert: kein Strom, kein Sound, keine Welle.',
      story: 'Hi, ich bin Jo – Elektromeisterin und Chefin der Festival-Elektrik. Willkommen in der Crew von WAVEFEST! Um Mitternacht legt DJ NOVA auf. Problem: DJ FLATLINE hat unsere Technik sabotiert – er hasst Wellen. Ohne Wechselspannung kein Sound, kein Licht, keine Party. Arbeite die Running Order ab: Aggregat starten, ins Netz kuppeln, messen, Sound checken. Und achte auf den HYPE: Jeder Fehler kostet Stimmung. Ist die Crowd weg, ist die Show vorbei.',
      finale: 'FLATLINE ist raus – und die Welle ist zurück! Mitternacht, volle Crowd, sauberer Sinus. Das ist euer Moment, Crew. 3 … 2 … 1 … DROP!',
      win: ['DIE WELLE IST ZURÜCK!', 'Du hast DJ FLATLINE besiegt und die Mainstage gerettet.'] },
    { id: 2, short: 'Nacht 2', name: 'Lag Attack', sub: 'X<sub>L</sub> und X<sub>C</sub> · Phasenlage · RL-Reihenschaltung · Leistung', villain: 'lag', villainName: 'DJ LAG', attack: 'LAG-ATTACKE!',
      acts: ACTS2, tasks: T.ACTS2, reload: T.reload2, topics: T.TOPICS2, tech: TECH2, taunt: TAUNT2, ouch: OUCH2,
      tag: 'DJ LAG verschiebt die Phasen: Bei ihm kommt der Strom immer zu spät.',
      story: 'Willkommen zurück, Crew – Nacht zwei! FLATLINE ist Geschichte, aber jetzt macht DJ LAG Ärger. Bei ihm kommt alles zu spät: das Licht, der Sound und vor allem der Strom. Er hängt Spulen ins Netz und pumpt es voll mit Blindleistung. Arbeite die Running Order ab: Bauteile erkennen, Phasenlage verstehen, Zeigerdiagramm zeichnen, Leistung berechnen. Der HYPE zählt wie immer: Ist die Crowd weg, ist die Show vorbei.',
      finale: 'LAG ist offline – kein Buffering mehr! Strom und Spannung sind wieder im Griff, die Blindleistung auch. Zweite Nacht, volle Crowd. Crew, das ist euer Drop: 3 … 2 … 1 …',
      win: ['ALLES IN PHASE!', 'Du hast DJ LAG besiegt – kein Buffering mehr auf der Mainstage.'] }
  ];
  const bestKey = n => (n.id === 1 ? 'best' : 'best' + n.id);
  let N = NIGHTS[store.get('night', 0)] || NIGHTS[0], ACTS = N.acts, playMode = 'run';
  function setNight(i) { N = NIGHTS[i] || NIGHTS[0]; ACTS = N.acts; store.set('night', NIGHTS.indexOf(N)); }

  let player = store.get('player', { name: '', klasse: '', avatar: 0 });
  let run = null, keyFn = null;
  const storySeen = {};

  /* ---------- Aufräumen ---------- */
  const cleanups = [];
  function later(fn, ms) { const id = setTimeout(fn, ms); cleanups.push(() => clearTimeout(id)); return id; }
  function clearScreen() {
    timer.stop(); keyFn = null;
    while (cleanups.length) { try { cleanups.pop()(); } catch (e) { /* egal */ } }
    closeTech();
    app.scrollTop = 0;
  }

  /* ---------- Timer ---------- */
  const timer = {
    raf: 0, t0: 0, dur: 1, onEnd: null, el: null, lastSec: 99,
    start(sec, el, onEnd) {
      this.stop();
      this.t0 = performance.now(); this.dur = sec * 1000; this.onEnd = onEnd; this.el = el; this.lastSec = 99;
      const tick = now => {
        const f = Math.max(0, 1 - (now - this.t0) / this.dur);
        if (this.el) { this.el.style.width = (f * 100) + '%'; this.el.classList.toggle('low', f < 0.25); }
        const left = Math.ceil((this.dur - (now - this.t0)) / 1000);
        if (left <= 5 && left < this.lastSec && left > 0) { this.lastSec = left; SFX.tick(); }
        if (f <= 0) { this.raf = 0; const cb = this.onEnd; this.onEnd = null; if (cb) cb(); return; }
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    },
    frac() { return this.raf ? Math.max(0, 1 - (performance.now() - this.t0) / this.dur) : 1; },
    stop() { if (this.raf) cancelAnimationFrame(this.raf); this.raf = 0; this.onEnd = null; }
  };

  /* ---------- Effekte ---------- */
  function flash(kind) { const d = document.createElement('div'); d.className = 'flash ' + kind; fx.appendChild(d); setTimeout(() => d.remove(), 700); }
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
  function floatAt(el, text, cls = '') {
    if (!el) return;
    const r = el.getBoundingClientRect(), d = document.createElement('div');
    d.className = 'float ' + cls; d.textContent = text;
    d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = (r.top + Math.min(r.height / 2, 60)) + 'px';
    fx.appendChild(d); setTimeout(() => d.remove(), 1400);
  }
  function banner(text, cls = '') { const d = document.createElement('div'); d.className = 'banner ' + cls; d.textContent = text; fx.appendChild(d); setTimeout(() => d.remove(), 1300); }
  function typeText(el, txt) {
    let i = 0; el.textContent = '';
    const id = setInterval(() => {
      i = Math.min(txt.length, i + 2); el.textContent = txt.slice(0, i);
      if (i % 10 === 0) SFX.tick();
      if (i >= txt.length) clearInterval(id);
    }, 20);
    cleanups.push(() => clearInterval(id));
    el.parentElement.onclick = () => { i = txt.length - 1; };
  }

  /* ---------- HUD, Punkte, Hype ---------- */
  const mult = c => (c >= 10 ? 4 : c >= 6 ? 3 : c >= 3 ? 2 : 1);
  function renderHud() {
    if (!run) { hud.hidden = true; hud.innerHTML = ''; return; }
    hud.hidden = false;
    hud.innerHTML = `
      <div class="hud-l">${Pixel.avatar(player.avatar, 32)}<span class="pname">${esc(player.name)}</span></div>
      <div class="hud-c">${run.training ? '<span class="train-b">TRAINING</span>' : ''}<span class="clock" id="clock">${ACTS[Math.min(run.ai, 6)].time}</span><span class="fans">${Pixel.svg('crowd', 26)}<b id="fans">${fmtFans(run.shown)}</b></span><span class="combo" id="combo"></span></div>
      <div class="hud-r"><div class="hype" title="Hype der Crowd"><span>HYPE</span><div class="hype-bar"><i id="hype"></i></div></div>
        <button class="icon-btn" id="techBtn" title="Formelkarte" aria-label="Formelkarte">ƒ</button>
        <button class="icon-btn" id="sndBtn" title="Ton an/aus" aria-label="Ton an/aus">${SFX.on ? '♪' : '–'}</button>
        <button class="icon-btn" id="quitBtn" title="Abbrechen" aria-label="Spiel abbrechen">✕</button></div>`;
    $('#sndBtn').onclick = () => { SFX.toggle(); $('#sndBtn').textContent = SFX.on ? '♪' : '–'; };
    $('#quitBtn').onclick = quitRun;
    $('#techBtn').onclick = openTech;
    updateHud();
  }
  function updateHud() {
    if (!run) return;
    const h = $('#hype');
    if (h) { h.style.width = run.hype + '%'; h.className = run.hype < 30 ? 'low' : run.hype < 60 ? 'mid' : ''; }
    const c = $('#combo');
    if (c) { const m = mult(run.combo); c.textContent = m > 1 ? `x${m}` : ''; c.className = 'combo m' + m; }
    const cl = $('#clock'); if (cl) cl.textContent = ACTS[Math.min(run.ai, 6)].time;
    Stage.set({ hype: run.hype });
    countFans();
  }
  function countFans() {
    if (countFans.raf) return;
    const step = () => {
      if (!run) { countFans.raf = 0; return; }
      const el = $('#fans'), diff = run.score - run.shown;
      if (Math.abs(diff) < 1) { run.shown = run.score; if (el) el.textContent = fmtFans(run.shown); countFans.raf = 0; return; }
      run.shown += diff > 0 ? Math.max(1, Math.ceil(diff / 7)) : Math.min(-1, Math.floor(diff / 7));
      if (el) el.textContent = fmtFans(run.shown);
      countFans.raf = requestAnimationFrame(step);
    };
    countFans.raf = requestAnimationFrame(step);
  }
  function record(topic, ok, id, tag) {
    if (N.topics[topic]) { const s = run.stats[topic] || (run.stats[topic] = [0, 0]); s[1]++; if (ok) s[0]++; }
    run.total++; run.actTotal++;
    if (ok) { run.correct++; run.actRight++; }
    else {
      if (run.miss.length < 80) run.miss.push(id);
      if (tag) run.err[tag] = (run.err[tag] || 0) + 1;
    }
  }
  function addHype(d) { run.hype = Math.max(0, Math.min(100, run.hype + d)); updateHud(); }
  function scoreRight(base, frac, topic, id, hype = 4) {
    const before = mult(run.combo);
    run.combo++; run.maxCombo = Math.max(run.maxCombo, run.combo);
    const m = mult(run.combo);
    const pts = Math.round((base + base * 0.5 * frac) * m / 10) * 10;
    run.score += pts; record(topic, true, id);
    addHype(hype);
    if (m > before) { later(() => SFX.combo(m), 250); banner(`HYPE x${m}!`, 'combo-b'); }
    return pts;
  }
  function scoreWrong(topic, id, tag, hype) {
    run.combo = 0; run.actErr++;
    record(topic, false, id, tag);
    addHype(-hype);
  }

  function newRun(training = false) {
    run = { training, done: [], score: 0, shown: 0, combo: 0, maxCombo: 0, hype: 80, ai: 0, ti: 0, tasks: [], stats: {}, err: {}, miss: [], correct: 0, total: 0,
      actsDone: 0, actErr: 0, actRight: 0, actTotal: 0, actScore0: 0, bossHP: 100, t0: Date.now(), resolved: false };
    Stage.set({ level: 0, mode: 'normal', hype: run.hype });
    renderHud();
  }
  function quitRun() {
    if (!confirm('Spiel abbrechen? Der Fortschritt geht verloren.')) return;
    SFX.synth.stop(); clearScreen(); run = null; renderHud(); title();
  }

  /* ---------- Formelkarte ---------- */
  function openTech() {
    if ($('#techCard')) { closeTech(); return; }
    SFX.click();
    const d = document.createElement('div');
    d.id = 'techCard'; d.className = 'overlay';
    d.innerHTML = `<div class="panel tech-panel" role="dialog" aria-label="Formelkarte"><h2>FORMELKARTE · ${N.short.toUpperCase()}</h2>${N.tech}<p class="hint">Die Zeit läuft weiter, während die Karte offen ist.</p><div class="row end"><button class="btn" id="techClose">Schließen</button></div></div>`;
    document.body.appendChild(d);
    d.onclick = e => { if (e.target === d) closeTech(); };
    $('#techClose').onclick = closeTech;
  }
  function closeTech() { const d = $('#techCard'); if (d) d.remove(); }

  /* ---------- Namensfilter ---------- */
  const BAD_SUB = ['fick', 'fuck', 'fotz', 'hure', 'nutte', 'schlampe', 'wichs', 'wixx', 'spast', 'schwuchtel', 'behindert', 'missgeburt', 'nazi', 'hitler',
    'neger', 'nigg', 'kanak', 'arsch', 'penis', 'pimmel', 'schwanz', 'titte', 'muschi', 'vagina', 'porn', 'bitch', 'shit', 'cunt', 'vergewalt', 'judensau', 'siegheil', 'hurensohn'];
  const BAD_EXACT = ['heil', 'hh', 'ss', 'kz', 'sex', 'dick', 'opfer', 'afd', 'sieg', 'nsdap'];
  function validName(n) {
    if (n.length < 2) return 'Dein Gamertag braucht mindestens 2 Zeichen.';
    if (!/^[\p{L}\p{N} _.\-]+$/u.test(n)) return 'Erlaubt sind Buchstaben, Zahlen, Leerzeichen und _ . -';
    const flat = n.toLowerCase().replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/[^a-zäöüß]/g, '');
    const tokens = n.toLowerCase().split(/[ _.\-]+/);
    if (BAD_SUB.some(w => flat.includes(w)) || BAD_EXACT.includes(flat) || tokens.some(t => BAD_EXACT.includes(t)) || /(^|\D)(88|1488)(\D|$)/.test(n))
      return 'Such dir bitte einen anderen Gamertag aus.';
    return '';
  }

  /* ---------- Bildschirme ---------- */
  function bindGo() { $$('[data-go]').forEach(b => { b.onclick = () => { SFX.unlock(); SFX.click(); go(b.dataset.go); }; }); }
  function go(name) { ({ title, setup, board, help }[name] || title)(); }

  function title() {
    clearScreen(); run = null; renderHud();
    Stage.set({ level: 4, mode: 'normal', hype: 75 });
    screen.className = 'scr-title';
    screen.innerHTML = `
      <div class="title-wrap">
        <div class="kicker center">LF 5 · WECHSELSTROMTECHNIK</div>
        <h1 class="logo" aria-label="Wavefest">WAVEFEST</h1>
        <svg class="logo-wave" viewBox="0 0 400 40" aria-hidden="true"><path d="M0 20 Q 25 -6 50 20 T 100 20 T 150 20 T 200 20 T 250 20 T 300 20 T 350 20 T 400 20 T 450 20 T 500 20"/></svg>
        <p class="tag">Zwei Festivalnächte, zwei Gegner, eine Elektro-Crew. Welche Nacht spielst du?</p>
        <div class="nights">${NIGHTS.map((n, i) => { const best = store.get(bestKey(n), 0); return `
          <div class="night-card n${n.id}">
            <div class="nc-head">${Pixel.svg(n.villain, 46)}<div><span class="nc-k">${n.short.toUpperCase()}</span><b>${n.name}</b></div></div>
            <p class="nc-sub">${n.sub}</p>
            <p class="nc-tag">${n.tag}</p>
            <div class="nc-btns"><button class="btn big" data-night="${i}" data-mode="run">▶ Spielen</button><button class="btn ghost small" data-night="${i}" data-mode="train" title="Einzelne Acts üben – ohne Rangliste">Act üben</button></div>
            ${best ? `<div class="nc-best">Dein Rekord: <b>${fmtFans(best)} Fans</b> · ${rankFor(best)}</div>` : ''}
          </div>`; }).join('')}</div>
        <div class="menu-row"><button class="btn cyan" data-go="board">★ Rangliste</button><button class="btn ghost" data-go="help">? Anleitung</button></div>
        ${Board.online ? '' : '<div class="note">Offline-Modus: Die Rangliste gilt nur auf diesem Gerät.</div>'}
      </div>`;
    bindGo();
    $$('[data-night]').forEach(b => { b.onclick = () => { SFX.unlock(); SFX.click(); setNight(+b.dataset.night); playMode = b.dataset.mode; setup(); }; });
    keyFn = e => { if (e.key === 'Enter') { SFX.unlock(); playMode = 'run'; setup(); } };
  }

  function setup() {
    clearScreen();
    Stage.set({ level: 2 });
    screen.className = 'scr-setup';
    screen.innerHTML = `
      <div class="panel setup">
        <div class="kicker">${N.short.toUpperCase()} · ${N.name.toUpperCase()}${playMode === 'train' ? ' · TRAINING' : ''}</div>
        <h2>Dein Crew-Pass</h2>
        <label class="fld"><span>Gamertag</span><input id="pName" maxlength="16" autocomplete="off" spellcheck="false" value="${esc(player.name)}" placeholder="z. B. SinusSniper"></label>
        <label class="fld"><span>Klasse</span><input id="pKlasse" maxlength="12" autocomplete="off" spellcheck="false" value="${esc(player.klasse)}" placeholder="z. B. E2EG3"></label>
        <div class="fld"><span>Avatar</span><div class="avatars">${Pixel.AVATARS.map((a, i) => `<button type="button" class="av ${i === (player.avatar | 0) ? 'on' : ''}" data-av="${i}" aria-label="Avatar ${i + 1}">${Pixel.avatar(i, 52)}</button>`).join('')}</div></div>
        <p class="hint">Kein echter Name nötig – nimm einen Gamertag. Beleidigende Namen werden gelöscht.</p>
        <div class="err" id="pErr" role="alert"></div>
        <div class="row"><button class="btn ghost" data-go="title">◀ Zurück</button><button class="btn big" id="startBtn">Crew-Pass holen ▶</button></div>
      </div>`;
    bindGo();
    let av = player.avatar | 0;
    $$('.av').forEach(b => { b.onclick = () => { av = +b.dataset.av; $$('.av').forEach(x => x.classList.toggle('on', x === b)); SFX.select(); }; });
    const start = () => {
      const name = $('#pName').value.trim().replace(/\s+/g, ' ');
      const klasse = $('#pKlasse').value.trim().toUpperCase().replace(/\s+/g, '');
      const err = validName(name) || (klasse.length < 2 ? 'Bitte gib deine Klasse ein (z. B. E2EG3).' : '');
      if (err) { $('#pErr').textContent = err; SFX.bad(); shake($('.setup')); return; }
      player = { name, klasse, avatar: av }; store.set('player', player);
      SFX.unlock(); SFX.click();
      newRun(playMode === 'train');
      if (storySeen[N.id]) lineup(); else story();
    };
    $('#startBtn').onclick = start;
    keyFn = e => { if (e.key === 'Enter') start(); };
    if (!player.name) $('#pName').focus();
  }

  function story() {
    clearScreen(); storySeen[N.id] = true;
    screen.className = 'scr-story';
    screen.innerHTML = `
      <div class="panel dialog">
        <div class="dialog-row">
          <div class="npc">${Pixel.svg('jo', 84)}<div class="npc-name">Meisterin Jo</div></div>
          <div class="bubble"><p id="typed"></p></div>
        </div>
        <div class="row end"><button class="btn big" id="nextBtn">Bin dabei ▶</button></div>
      </div>`;
    typeText($('#typed'), N.story);
    const next = () => { SFX.click(); lineup(); };
    $('#nextBtn').onclick = next;
    keyFn = e => { if (e.key === 'Enter') next(); };
  }

  function lineup() {
    clearScreen();
    Stage.set({ level: run.ai, mode: 'normal' });
    updateHud();
    const tr = run.training, cur = ACTS[run.ai];
    screen.className = 'scr-lineup';
    screen.innerHTML = `
      <div class="panel lineup">
        <div class="kicker">${tr ? 'TRAINING · ' + N.short.toUpperCase() + ' · WÄHLE EINEN ACT' : 'RUNNING ORDER · ' + N.short.toUpperCase() + ' · ' + N.name.toUpperCase()}</div>
        <ol class="ro">${ACTS.map((a, i) => {
          const done = tr ? run.done.includes(i) : i < run.ai, now = i === run.ai;
          return `
          <li class="${done ? 'done' : now ? 'now' : 'later'} ${a.boss ? 'boss' : ''} ${tr ? 'pick' : ''}" ${tr ? `data-i="${i}" tabindex="0" role="button" aria-label="${a.name} üben"` : ''}>
            <span class="ro-time">${a.time}</span>
            <span class="ro-npc">${Pixel.svg(a.npc, 34)}</span>
            <span class="ro-txt"><b>${a.name}</b><small>${a.topic}</small></span>
            <span class="ro-state">${done ? '✓' : now ? (tr ? '▶' : 'NEXT') : ''}</span>
          </li>`; }).join('')}</ol>
        ${tr ? '<p class="hint">Training: Tipp einen Act an, um ihn zu üben. Die Fans zählen nicht für die Rangliste, und bei leerem Hype geht es trotzdem weiter.</p>' : ''}
        <div class="row ${tr ? '' : 'end'}">${tr ? '<button class="btn ghost" id="endTr">Training beenden</button>' : ''}<button class="btn big ${cur.boss ? 'red' : ''}" id="goAct">▶ ${cur.time} · ${cur.name}</button></div>
      </div>`;
    const go2 = () => { SFX.click(); actIntro(); };
    $('#goAct').onclick = go2;
    if (tr) {
      $$('.ro li.pick').forEach(li => {
        const f = () => { run.ai = +li.dataset.i; updateHud(); Stage.set({ level: run.ai }); go2(); };
        li.onclick = f;
        li.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); f(); } };
      });
      $('#endTr').onclick = () => { SFX.click(); results(false); };
    }
    keyFn = e => { if (e.key === 'Enter') go2(); };
  }

  function actIntro() {
    clearScreen();
    const a = ACTS[run.ai];
    if (a.boss) { Stage.set({ mode: 'boss', villain: N.villain }); SFX.zap(); }
    screen.className = 'scr-story';
    screen.innerHTML = `
      <div class="panel dialog ${a.boss ? 'boss-card' : ''}">
        <div class="kicker">${a.time} · ${a.name.toUpperCase()}</div>
        <div class="dialog-row">
          <div class="npc">${Pixel.svg(a.npc, 84)}<div class="npc-name">${a.who}</div></div>
          <div class="bubble"><p id="typed"></p></div>
        </div>
        <div class="info-card"><div class="info-head">TECH-INFO · ${a.topic}</div>${a.info}</div>
        <div class="row end"><button class="btn big ${a.boss ? 'red' : ''}" id="nextBtn">${a.boss ? 'FIGHT! ⚡' : 'Los geht’s ▶'}</button></div>
      </div>`;
    typeText($('#typed'), a.intro);
    const next = () => {
      SFX.click();
      run.tasks = N.tasks[run.ai](); run.ti = 0;
      run.actErr = 0; run.actRight = 0; run.actTotal = 0; run.actScore0 = run.score;
      if (a.boss) run.bossHP = 100;
      runTask();
    };
    $('#nextBtn').onclick = next;
    keyFn = e => { if (e.key === 'Enter') next(); };
  }

  /* ---------- Aufgaben ---------- */
  function parseNum(str) {
    let s = String(str).trim().replace(/\s/g, '').replace(/−/g, '-');
    const m = s.match(/-?[\d.,]+/);
    if (!m) return NaN;
    s = m[0];
    if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    if ((s.match(/\./g) || []).length > 1) return NaN;
    return parseFloat(s);
  }

  function runTask() {
    clearScreen();
    run.resolved = false;
    const a = ACTS[run.ai], t = run.tasks[run.ti];
    const boss = !!a.boss;
    screen.className = 'scr-task';
    screen.innerHTML = `
      <div class="panel task ${boss ? 'boss' : ''}">
        ${boss ? `<div class="boss-bar"><div class="boss-sprite" id="bossSp">${Pixel.svg(N.villain, 56)}</div><div class="boss-hp"><span>${N.villainName}</span><div class="hp"><i id="bossHp" style="width:${run.bossHP}%"></i></div><div class="taunt" id="taunt">${pick(N.taunt)}</div></div></div>` : ''}
        <div class="task-head"><span class="kicker">${a.time} · ${a.name.toUpperCase()} · ${boss ? 'TREFFER ' + Math.round((100 - run.bossHP) / 12.5) + '/8' : (run.ti + 1) + '/' + run.tasks.length}</span></div>
        ${t.noTimer ? '' : '<div class="tbar"><i id="tb"></i></div>'}
        <div class="prompt">${t.prompt}</div>
        ${t.visual ? `<div class="visual">${t.visual}</div>` : ''}
        <div id="play"></div>
        <div class="feedback" id="fb" hidden></div>
      </div>`;
    const play = $('#play');
    $$('[data-play]', screen).forEach(b => { b.onclick = () => { SFX.unlock(); if (!SFX.on) { floatAt(b, 'Ton ist aus'); return; } SFX.beep(+b.dataset.play, 0.8); }; });

    if (t.type === 'choice') {
      play.innerHTML = `<div class="opts">${t.options.map((o, i) => `<button class="opt" data-i="${i}" type="button"><span class="k">${i + 1}</span><span class="o-t">${o.html}</span></button>`).join('')}</div>`;
      const choose = i => {
        if (run.resolved) return;
        const o = t.options[i], btns = $$('.opt', play);
        btns.forEach((b, j) => { b.disabled = true; if (t.options[j].ok) b.classList.add('right'); });
        if (!o.ok) btns[i].classList.add('wrong');
        resolve(o.ok, { tag: o.tag, el: btns[i] });
      };
      $$('.opt', play).forEach(b => { b.onclick = () => choose(+b.dataset.i); });
      keyFn = e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= t.options.length) choose(n - 1); };
    } else if (t.type === 'num') {
      play.innerHTML = `
        <form class="numf" autocomplete="off">
          <input id="nv" inputmode="decimal" placeholder="Zahl" aria-label="Antwort">
          ${t.unit ? `<span class="unit">${t.unit}</span>` : ''}
          <button class="btn" type="submit">OK</button>
        </form>
        <div class="hint">Komma oder Punkt – beides geht. Taschenrechner erlaubt.</div>`;
      const inp = $('#nv');
      $('.numf').onsubmit = e => {
        e.preventDefault();
        if (run.resolved) return;
        const v = parseNum(inp.value);
        if (!isFinite(v)) { shake(inp); inp.focus(); return; }
        const close = (x, w) => Math.abs(x - w) <= Math.max(t.abs, Math.abs(w) * t.tol);
        inp.disabled = true;
        if (close(v, t.answer)) { inp.classList.add('right'); resolve(true, { el: inp }); return; }
        inp.classList.add('wrong');
        const w = t.wrongs.find(x => close(v, x.v));
        resolve(false, { el: inp, tag: w ? w.tag : '', msg: w ? w.msg : '' });
      };
      setTimeout(() => inp.focus({ preventScroll: true }), 50);
    } else if (t.type === 'game') {
      const api = {
        finish: (ok, info = {}) => resolve(ok, info),
        card: (ok, c) => arcadeCard(ok, c, t),
        active: () => !!run && !run.resolved,
        later, shake, floatAt, banner, sfx: SFX
      };
      const stop = Games[t.game](play, t, api);
      if (stop) cleanups.push(stop);
    }
    if (!t.noTimer) timer.start(t.time, $('#tb'), () => {
      $$('button, input', play).forEach(x => { x.disabled = true; });
      resolve(false, { timeout: true });
    });
  }

  function arcadeCard(ok, c, t) {
    if (ok) {
      const pts = scoreRight(t.base, c.frac, c.topic, c.id, 2);
      floatAt(c.el, '+' + pts, 'good'); SFX.fans();
    } else {
      scoreWrong(c.topic, c.id, c.tag, 6); SFX.bad(); flash('bad');
    }
  }

  function resolve(ok, info = {}) {
    if (run.resolved) return;
    run.resolved = true;
    const t = run.tasks[run.ti], a = ACTS[run.ai];
    const frac = t.noTimer ? 1 : timer.frac();
    timer.stop(); keyFn = null;
    const fb = $('#fb');
    let head;
    if (info.arcade) {
      const p = Math.round(100 * info.right / info.total);
      if (ok) { SFX.good(); banner(p >= 90 ? 'PERFEKT!' : 'DURCH!', 'good'); }
      else { SFX.bad(); addHype(-10); banner('ZU VIELE FAKES!', 'bad'); }
      head = `<div class="fb-head ${ok ? 'ok' : 'bad'}">${info.right} von ${info.total} richtig (${p} %)</div>`;
    } else if (ok) {
      const pts = scoreRight(t.base, frac, t.topic, t.id);
      floatAt(info.el || fb.previousElementSibling, '+' + pts + ' Fans', 'good');
      const pr = pick(PRAISE);
      banner(pr, 'good'); SFX.good(); later(() => SFX.fans(), 250); Stage.flash(pick(['#ff3dbb', '#35f0ff', '#3dff8b']));
      head = `<div class="fb-head ok">✓ ${pr}</div>`;
      if (a.boss) bossHit();
    } else {
      scoreWrong(t.topic, t.id, info.tag || (info.timeout ? '' : (t.type === 'game' ? t.tag : '')), a.boss ? 20 : 14);
      SFX.bad(); flash('bad'); shake($('.task'));
      head = `<div class="fb-head bad">${info.timeout ? '⏱ ZEIT UM!' : '✗ ' + pick(FAIL)}</div>`;
      if (a.boss) bossAttack();
    }
    fb.hidden = false;
    fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = `${head}
      ${info.msg ? `<p class="fb-msg">${info.msg}</p>` : ''}
      ${!ok && t.type === 'num' ? `<p class="fb-sol">Richtig: <b>${fmtNum(t.answer)}${t.unit ? ' ' + t.unit : ''}</b></p>` : ''}
      ${t.explain ? `<div class="fb-ex">${t.explain}</div>` : ''}
      ${!ok && t.exVisual ? `<div class="visual">${t.exVisual}</div>` : ''}
      <div class="row end"><button class="btn big" id="nextBtn">Weiter ▶</button></div>`;
    const next = () => { SFX.click(); afterTask(); };
    $('#nextBtn').onclick = next;
    later(() => { keyFn = e => { if (e.key === 'Enter') next(); }; }, 350);
    later(() => fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);
  }

  function bossHit() {
    run.bossHP = Math.max(0, run.bossHP - 12.5);
    const hp = $('#bossHp'); if (hp) hp.style.width = run.bossHP + '%';
    const sp = $('#bossSp'); shake(sp); if (sp) sp.classList.add('hit');
    const tt = $('#taunt'); if (tt) tt.textContent = pick(N.ouch);
    later(() => SFX.hit(), 150);
  }
  function bossAttack() {
    const tt = $('#taunt'); if (tt) tt.textContent = pick(N.taunt);
    banner(N.attack, 'bad'); later(() => SFX.zap(), 120); flash('bad');
  }

  function afterTask() {
    if (run.hype <= 0) {
      if (!run.training) { gameOver(); return; }
      run.hype = 40; updateHud(); banner('NEUE CROWD!', 'combo-b');
    }
    const a = ACTS[run.ai];
    if (a.boss) {
      if (run.bossHP <= 0.01) { finale(); return; }
      run.ti++;
      if (run.ti >= run.tasks.length) {
        // Der Boss lädt nach: neue Aufgaben, bis er besiegt ist
        run.tasks.push(...N.reload());
      }
      runTask(); return;
    }
    run.ti++;
    if (run.ti >= run.tasks.length) actOutro(); else runTask();
  }

  function actOutro() {
    clearScreen();
    const a = ACTS[run.ai];
    const perfect = run.actErr === 0;
    if (perfect) addHype(15);
    const gained = run.score - run.actScore0;
    if (run.training) { if (!run.done.includes(run.ai)) run.done.push(run.ai); run.actsDone = run.done.length; run.ai = Math.min(run.ai + 1, ACTS.length - 1); }
    else { run.actsDone = run.ai + 1; run.ai++; }
    Stage.set({ level: run.ai });
    SFX.act(); later(() => SFX.cheer(), 600);
    screen.className = 'scr-story';
    screen.innerHTML = `
      <div class="panel dialog">
        <div class="kicker">${a.time} · ${a.name.toUpperCase()} · GESCHAFFT</div>
        <div class="dialog-row">
          <div class="npc">${Pixel.svg(a.npc, 84)}<div class="npc-name">${a.who}</div></div>
          <div class="bubble"><p id="typed"></p></div>
        </div>
        <div class="act-sum">
          <div><b>${run.actRight}/${run.actTotal}</b><span>richtig</span></div>
          <div><b>+${fmtFans(gained)}</b><span>Fans</span></div>
          <div><b>${run.hype}%</b><span>Hype</span></div>
        </div>
        ${perfect ? '<div class="perfect">★ PERFEKTER ACT · +15 % HYPE ★</div>' : ''}
        <div class="row end"><button class="btn big" id="nextBtn">Weiter ▶</button></div>
      </div>`;
    typeText($('#typed'), a.outro);
    const next = () => { SFX.click(); lineup(); };
    $('#nextBtn').onclick = next;
    keyFn = e => { if (e.key === 'Enter') next(); };
  }

  function gameOver() {
    clearScreen();
    Stage.set({ mode: 'normal', hype: 0 });
    SFX.over();
    results(false);
  }

  function finale() {
    clearScreen();
    const tr = run.training;
    if (tr) { if (!run.done.includes(6)) run.done.push(6); run.actsDone = run.done.length; }
    else { run.actsDone = 7; run.ai = 7; }
    Stage.set({ mode: 'win', level: 7, hype: 100 });
    SFX.win(); later(() => SFX.cheer(), 900); later(() => SFX.cheer(), 2200);
    screen.className = 'scr-story';
    screen.innerHTML = `
      <div class="panel dialog win-card">
        <div class="kicker">00:00 · MAINSTAGE · ${N.short.toUpperCase()}</div>
        <div class="dialog-row">
          <div class="npc">${Pixel.svg('nova', 84)}<div class="npc-name">DJ NOVA</div></div>
          <div class="bubble"><p id="typed"></p></div>
        </div>
        <div class="npc ko">${Pixel.svg(N.villain, 60)}</div>
        <div class="row end"><button class="btn big" id="nextBtn">${tr ? 'Zurück zur Auswahl ▶' : 'Zur Abrechnung ▶'}</button></div>
      </div>`;
    typeText($('#typed'), N.finale);
    later(() => SFX.drop(), 3800);
    const next = () => { SFX.click(); if (tr) { run.ai = 0; lineup(); } else results(true); };
    $('#nextBtn').onclick = next;
    keyFn = e => { if (e.key === 'Enter') next(); };
  }

  /* ---------- Ergebnis & Rangliste ---------- */
  function results(won) {
    clearScreen();
    const r = run, tr = r.training;
    const acc = r.total ? Math.round(100 * r.correct / r.total) : 0;
    const dur = Math.round((Date.now() - r.t0) / 1000);
    if (!tr) store.set(bestKey(N), Math.max(store.get(bestKey(N), 0), r.score));
    const entry = {
      nacht: N.id, name: player.name, klasse: player.klasse, avatar: player.avatar | 0, score: Math.min(60000, Math.round(r.score)),
      acts: r.actsDone, accuracy: acc, duration_s: Math.min(dur, 7200),
      stats: Object.assign({}, r.stats, { err: r.err, miss: r.miss, won })
    };
    const topicRows = Object.keys(N.topics).filter(k => r.stats[k]).map(k => {
      const [c, n] = r.stats[k], p = Math.round(100 * c / n);
      return `<div class="trow"><span>${N.topics[k]}</span><div class="tbar2"><i style="width:${p}%" class="${p >= 80 ? 'g' : p >= 60 ? 'y' : 'r'}"></i></div><b>${p}%</b></div>`;
    }).join('');
    const weak = Object.keys(N.topics).filter(k => r.stats[k] && r.stats[k][1] >= 2).map(k => ({ k, p: r.stats[k][0] / r.stats[k][1] })).sort((a, b) => a.p - b.p)[0];
    const topErr = Object.entries(r.err).sort((a, b) => b[1] - a[1])[0];
    screen.className = 'scr-results';
    screen.innerHTML = `
      <div class="panel results ${won || tr ? 'won' : 'lost'}">
        <h2>${tr ? 'TRAINING BEENDET' : won ? N.win[0] : 'SHOW ABGESAGT'}</h2>
        <p class="sub">${tr ? `Übungsrunde ${N.short}: ${r.done.length} von 7 Acts geschafft. Zählt nicht für die Rangliste.` : won ? N.win[1] : `Die Crowd ist weg – um ${ACTS[Math.min(r.ai, 6)].time} war Schluss. Nächster Versuch?`}</p>
        <div class="big-score">${Pixel.avatar(player.avatar, 54)}<div><b>${fmtFans(r.score)}</b><span>Fans</span></div></div>
        <div class="rank">Rang: <b>${rankFor(r.score)}</b></div>
        <div class="fstats">
          <div><b>${acc}%</b><span>Trefferquote</span></div>
          <div><b>${tr ? r.done.length : r.actsDone}/7</b><span>Acts</span></div>
          <div><b>${r.maxCombo}</b><span>beste Serie</span></div>
          <div><b>${fmtTime(dur)}</b><span>Zeit</span></div>
        </div>
        ${topicRows ? `<h3>Deine Themen</h3><div class="topics">${topicRows}</div>` : ''}
        ${weak && weak.p < 0.85 ? `<div class="tip"><b>Tipp · ${N.topics[weak.k]}:</b> ${TIPS[weak.k]}</div>` : ''}
        ${topErr ? `<div class="tip warn"><b>Dein häufigster Fehler:</b> ${T.ERR[topErr[0]] || topErr[0]}</div>` : ''}
        <div class="submit" id="submitMsg">Wird in die Rangliste eingetragen …</div>
        <div class="row center">
          <button class="btn big" id="againBtn">↻ Nochmal</button>
          <button class="btn cyan" data-go="board">★ Rangliste</button>
          <button class="btn ghost" data-go="title">Titel</button>
        </div>
      </div>`;
    bindGo();
    $('#againBtn').onclick = () => { SFX.click(); newRun(tr); lineup(); };
    run = null; renderHud();
    (async () => {
      let msg;
      if (tr) msg = 'Training – nicht in der Rangliste.';
      else if (r.total < 3) msg = 'Zu kurz gespielt – nicht in der Rangliste.';
      else {
        try {
          const res = await Board.submit(entry);
          msg = res.offline ? 'Offline gespeichert (nur dieses Gerät).' : '✓ In der Rangliste eingetragen!';
        } catch (e) { msg = 'Rangliste gerade nicht erreichbar – lokal gespeichert.'; }
      }
      const sm = $('#submitMsg'); if (sm) sm.innerHTML = msg;
    })();
  }

  function board() {
    clearScreen();
    Stage.set({ level: 5, mode: 'normal', hype: 80 });
    screen.className = 'scr-board';
    const kl = player.klasse || '';
    let nf = N.id, ff = 'all';
    playMode = 'run';
    screen.innerHTML = `
      <div class="panel board">
        <h2>★ RANGLISTE</h2>
        <div class="tabs ntabs">${NIGHTS.map(n => `<button class="tab" data-n="${n.id}">${n.short} · ${n.name}</button>`).join('')}</div>
        <div class="tabs ftabs">
          <button class="tab" data-f="all">Alle</button>
          ${kl ? `<button class="tab" data-f="class">${esc(kl)}</button>` : ''}
          <button class="tab" data-f="today">Heute</button>
        </div>
        <div id="list" class="list">Lade …</div>
        <div class="row"><button class="btn ghost" data-go="title">◀ Zurück</button><button class="btn" data-go="setup">▶ Spielen</button></div>
      </div>`;
    bindGo();
    async function load() {
      $$('.ftabs .tab').forEach(t => t.classList.toggle('on', t.dataset.f === ff));
      $$('.ntabs .tab').forEach(t => t.classList.toggle('on', +t.dataset.n === nf));
      $('#list').innerHTML = 'Lade …';
      const o = { nacht: nf };
      if (ff === 'class') o.klasse = kl;
      if (ff === 'today') { const d = new Date(); d.setHours(0, 0, 0, 0); o.since = d.toISOString(); }
      let rows, note = '';
      try { rows = await Board.list(o); }
      catch (e) {
        note = '<p class="err">Online-Rangliste gerade nicht erreichbar – hier die Ergebnisse von diesem Gerät.</p>';
        rows = await Board.list(Object.assign({ local: true }, o));
      }
      rows = rows.slice(0, 50);
      if (!rows.length) { $('#list').innerHTML = note + '<p class="hint">Noch keine Einträge. Sei die erste Crew!</p>'; return; }
      $('#list').innerHTML = note + `<ol class="lb">${rows.map((r, i) => `
        <li class="${r.name === player.name && r.klasse === player.klasse ? 'me' : ''}">
          <span class="pos">${i + 1}</span>${Pixel.avatar(r.avatar, 30)}
          <span class="who"><b>${esc(r.name)}</b><small>${esc(r.klasse)} · ${r.acts}/7 Acts · ${r.accuracy}%</small></span>
          <span class="pts">${fmtFans(r.score)}</span>
        </li>`).join('')}</ol>`;
    }
    $$('.ftabs .tab').forEach(t => { t.onclick = () => { SFX.click(); ff = t.dataset.f; load(); }; });
    $$('.ntabs .tab').forEach(t => { t.onclick = () => { SFX.click(); nf = +t.dataset.n; setNight(nf - 1); load(); }; });
    load();
  }

  function help() {
    clearScreen();
    screen.className = 'scr-help';
    screen.innerHTML = `
      <div class="panel help">
        <h2>? ANLEITUNG</h2>
        <p>Du bist Teil der Elektro-Crew von WAVEFEST. Jede Nacht arbeitest du die <b>Running Order</b> von 18:00 bis 00:00 ab – sieben Acts, jeder mit eigenem Spiel, am Ende ein Boss.</p>
        <h3>Nacht 1 · Die Welle</h3>
        <ol class="howto">
          <li><b>Aggregat-Zelt:</b> Leiterschleife im Magnetfeld drehen – wie entsteht die Sinusspannung?</li>
          <li><b>Netzkupplung:</b> Drehzahl bzw. Periodendauer einstellen und im richtigen Moment kuppeln.</li>
          <li><b>Technik-Container:</b> 325 V am Oszi, 230 V am Multimeter – wer hat recht?</li>
          <li><b>Front of House:</b> Oszillogramme auswerten: û, ${USS}, T, f, U.</li>
          <li><b>Bass-Drop:</b> Periodendauer für eine Frequenz einstellen – und hören.</li>
          <li><b>Einlass:</b> Karten wischen: Fakt oder Fake? Scheitelwert oder Effektivwert?</li>
          <li><b>Mainstage:</b> Boss-Kampf gegen DJ FLATLINE.</li>
        </ol>
        <h3>Nacht 2 · Lag Attack</h3>
        <ol class="howto">
          <li><b>Backstage-Lager:</b> Mit dem Funktionsgenerator herausfinden, welche Kiste R, L oder C ist.</li>
          <li><b>Lichtpult:</b> Stromzeiger drehen – wer ist zuerst da, Strom oder Spannung?</li>
          <li><b>Schaltschrank:</b> U<sub>R</sub> + U<sub>L</sub> ist mehr als 230 V? Nachmessen und verstehen.</li>
          <li><b>Rigging:</b> Zeigerdiagramm wie im Tabellenbuch zeichnen, Z und cos φ berechnen.</li>
          <li><b>Bierzelt:</b> Leistungen messen, Weizenbier-Modell, Leistungsdreieck.</li>
          <li><b>Einlass:</b> Fakt oder Fake? R, L oder C?</li>
          <li><b>Mainstage:</b> Boss-Kampf gegen DJ LAG.</li>
        </ol>
        <h3>Regeln</h3>
        <ul>
          <li><b>HYPE</b> = Stimmung der Crowd. Richtig: Hype steigt. Falsch: Hype sinkt. Bei 0 % ist die Show vorbei.</li>
          <li>Richtige Antworten bringen <b>Fans</b> (Punkte) – schneller = mehr. Serien geben bis zu x4.</li>
          <li>Ein fehlerfreier Act gibt +15 % Hype.</li>
          <li>Nach jedem Fehler siehst du den Lösungsweg – lies ihn!</li>
          <li><b>Act üben:</b> Im Training spielst du einzelne Acts ohne Rangliste und ohne Game Over.</li>
          <li>Taschenrechner erlaubt. Die <b>Formelkarte</b> (ƒ oben rechts) hilft – die Zeit läuft aber weiter.</li>
          <li>Tastatur: 1–4 für Antworten, Enter für Weiter, ← → in den Minispielen.</li>
        </ul>
        <details class="help-card"><summary>Formelkarte Nacht 1</summary>${TECH1}</details>
        <details class="help-card"><summary>Formelkarte Nacht 2</summary>${TECH2}</details>
        <div class="row"><button class="btn ghost" data-go="title">◀ Zurück</button></div>
      </div>`;
    bindGo();
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeTech(); return; }
    if (!keyFn) return;
    const tag = e.target.tagName;
    if ((tag === 'INPUT' || tag === 'TEXTAREA') && e.key !== 'Enter') return;
    if (tag === 'INPUT' && e.target.id === 'nv') return;
    if (tag === 'BUTTON' && e.key === 'Enter') return;
    keyFn(e);
  });
  document.addEventListener('pointerdown', () => SFX.unlock(), { once: true });

  title();
})();
