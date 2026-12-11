/* Lehrkraft-Auswertung */
(() => {
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = Tasks;
  Stage.set({ level: 6, hype: 60 });

  try { $('#kl').value = localStorage.getItem('wf_teacher_klasse') || ''; $('#nacht').value = localStorage.getItem('wf_teacher_nacht') || '1'; } catch (e) { /* egal */ }
  if (!Board.online) $('#status').textContent = 'Hinweis: Keine Supabase-Verbindung in js/config.js – es werden nur Ergebnisse dieses Geräts angezeigt.';

  async function load() {
    const klasse = $('#kl').value.trim().toUpperCase().replace(/\s+/g, '');
    try { localStorage.setItem('wf_teacher_klasse', klasse); } catch (e) { /* egal */ }
    const per = $('#per').value, nacht = +$('#nacht').value || 1;
    try { localStorage.setItem('wf_teacher_nacht', String(nacht)); } catch (e) { /* egal */ }
    const TOP = nacht === 2 ? T.TOPICS2 : T.TOPICS;
    let since = null;
    if (per === 'day') { const d = new Date(); d.setHours(0, 0, 0, 0); since = d.toISOString(); }
    else if (per !== 'all') since = new Date(Date.now() - { week: 7, month: 30 }[per] * 864e5).toISOString();
    $('#out').innerHTML = '<div class="card">Lade …</div>';
    let rows;
    try { rows = await Board.list({ klasse, since, nacht, withStats: true, raw: true, limit: 2000 }); }
    catch (e) { $("#out").innerHTML = `<div class="card">Die Online-Rangliste ist gerade nicht erreichbar (${esc(e.message)}). Bitte später neu laden.</div>`; return; }
    if (!rows.length) { $('#out').innerHTML = '<div class="card">Keine Spielrunden in diesem Zeitraum.</div>'; return; }

    const players = new Map(), topic = {}, miss = {}, err = {};
    let accSum = 0, actsSum = 0, wins = 0;
    rows.forEach(r => {
      const k = String(r.name).toLowerCase() + '|' + r.klasse;
      const p = players.get(k) || { name: r.name, klasse: r.klasse, runs: 0, best: 0, accSum: 0, maxActs: 0, won: false, last: r.created_at };
      p.runs++; p.best = Math.max(p.best, r.score); p.accSum += r.accuracy; p.maxActs = Math.max(p.maxActs, r.acts);
      if (r.created_at > p.last) p.last = r.created_at;
      const st = r.stats || {};
      if (st.won) { p.won = true; wins++; }
      players.set(k, p);
      accSum += r.accuracy; actsSum += r.acts;
      Object.keys(TOP).forEach(t => { if (Array.isArray(st[t])) { topic[t] = topic[t] || [0, 0]; topic[t][0] += st[t][0]; topic[t][1] += st[t][1]; } });
      (Array.isArray(st.miss) ? st.miss : []).forEach(id => { miss[id] = (miss[id] || 0) + 1; });
      Object.entries(st.err || {}).forEach(([tag, n]) => { err[tag] = (err[tag] || 0) + (n | 0); });
    });

    const bars = Object.keys(TOP).filter(t => topic[t]).map(t => {
      const [c, n] = topic[t], p = Math.round(100 * c / n);
      return `<div class="trow"><span>${TOP[t]}</span><div class="tbar2"><i style="width:${p}%" class="${p >= 80 ? 'g' : p >= 60 ? 'y' : 'r'}"></i></div><b>${p}% <small>(${c}/${n})</small></b></div>`;
    }).join('');
    const errList = Object.entries(err).sort((a, b) => b[1] - a[1]).slice(0, 10)
      .map(([tag, n]) => `<li><b>${n}×</b><span>${esc(T.ERR[tag] || tag)}</span></li>`).join('');
    const topMiss = Object.entries(miss).sort((a, b) => b[1] - a[1]).slice(0, 12)
      .map(([id, n]) => `<li><b>${n}×</b><span>${esc(T.LABELS[id] || id)}</span></li>`).join('');
    const list = [...players.values()].sort((a, b) => b.best - a.best);
    const fmtD = s => new Date(s).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

    $('#out').innerHTML = `
      <div class="kpis">
        <div class="kpi"><b>${list.length}</b><span>Gamertags</span></div>
        <div class="kpi"><b>${rows.length}</b><span>Spielrunden</span></div>
        <div class="kpi"><b>${Math.round(accSum / rows.length)}%</b><span>Ø Trefferquote</span></div>
        <div class="kpi"><b>${(actsSum / rows.length).toLocaleString('de-DE', { maximumFractionDigits: 1 })}</b><span>Ø geschaffte Acts (von 7)</span></div>
        <div class="kpi"><b>${wins}</b><span>Runden mit Boss-Sieg</span></div>
      </div>
      <div class="card"><h2>TREFFERQUOTE NACH THEMA</h2>${bars || '<p>Noch keine Daten.</p>'}</div>
      <div class="card"><h2>TYPISCHE FEHLER</h2><p class="expl">Aus den falschen Antworten erkannt, z. B. ${nacht === 2 ? 'Spannungen einfach addiert statt geometrisch oder cos φ vergessen' : 'halbe Periode abgelesen oder ms nicht in s umgerechnet'}.</p>${errList ? `<ul class="miss">${errList}</ul>` : '<p>Keine typischen Fehler erkannt.</p>'}</div>
      <div class="card"><h2>HÄUFIGSTE FALSCHE AUFGABEN</h2>${topMiss ? `<ul class="miss">${topMiss}</ul>` : '<p>Keine Fehler – stark!</p>'}</div>
      <div class="card"><h2>SPIELENDE</h2><div class="table-wrap"><table class="runs">
        <tr><th>Gamertag</th><th>Klasse</th><th>Runden</th><th>Bester Score</th><th>Ø Quote</th><th>Max. Acts</th><th>Boss besiegt</th><th>Zuletzt</th></tr>
        ${list.map(p => `<tr><td>${esc(p.name)}</td><td>${esc(p.klasse)}</td><td class="num">${p.runs}</td><td class="num">${p.best.toLocaleString('de-DE')}</td>
          <td class="num">${Math.round(p.accSum / p.runs)}%</td><td class="num">${p.maxActs}/7</td><td>${p.won ? '✓' : ''}</td><td>${fmtD(p.last)}</td></tr>`).join('')}
      </table></div></div>`;
  }

  $('#load').onclick = load;
  $('#kl').addEventListener('keydown', e => { if (e.key === 'Enter') load(); });
  $('#nacht').addEventListener('change', load);
  load();
})();
