import {state, save, LESSONS, lessonScore, mastery, timeTotal, resetAll, exportData, importData} from '../store.js';
import {h, esc, hms, toast, I, today} from '../ui.js';
import QA from '../../data/qa.js';
import {MIC_MODES, micMode, isMobile} from '../speech.js';

const JOURJ = [
  'Noms du jury complétés sur les pages de garde (la date du 19/12/2026 est déjà en place).',
  'Champs mis à jour dans Word (Ctrl+A puis F9) et PDF vérifié.',
  'Version exacte de Windows Server connue.',
  'Présentation enchaînée et chronométrée sous 15 minutes ; pitch de 60 secondes su par cœur.',
  'Option « Block private networks » recochée sur PF-MASTER.',
  'Diaporama en .pptx et en PDF sur clé USB, et dans votre messagerie.',
  'Calculs /26 refaits sans aide.',
  'Mémoire imprimé avec des onglets sur les pages clés : Figure 2.1, Tableau 2.3, Figure 2.23, Tableau 3.1, Tableau 3.3, Tableau 3.4, Tableau 3.5.',
  'Si possible, la maquette prête à démarrer (avec les instantanés) pour une démonstration.'
];

export function render(root) {
  const m = mastery(); state.checks = state.checks || {}; state.notes = state.notes || {};
  const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return [d, state.time.days[k] || 0]; });
  const max = Math.max(600, ...days.map(d => d[1]));
  const verify = QA.parts[20].secs[0].items.map(x => x.replace(/^- /, ''));
  const conseils = QA.parts[20].secs[1].items.map(x => x.replace(/^- /, ''));
  const jury = state.jury.slice(-30); const javg = jury.length ? Math.round(jury.reduce((a, x) => a + x.score, 0) / jury.length) : null;
  const el = h(`<div class="fade">
    <section class="pagehead"><div class="wrap"><span class="kicker">10 · Progrès</span><h1>Mon tableau de bord.</h1>
      <p class="lead">Temps d'étude, maîtrise par compétence, leçons, jury, répétitions, et la liste de vérification du jour J.</p></div></section>
    <section class="sec cobalt"><div class="wrap"><div class="grid g4">
      <div class="stat"><b>${m.all}%</b><span>Maîtrise globale</span></div>
      <div class="stat"><b>${hms(timeTotal())}</b><span>Temps d'étude total</span></div>
      <div class="stat"><b>${javg ?? '–'}${javg != null ? '%' : ''}</b><span>Score jury (30 dernières)</span></div>
      <div class="stat"><b>${state.oral.runs.length}</b><span>Répétitions complètes</span></div></div></div></section>
    <section class="sec"><div class="wrap">
      <div class="grid g2">
        <div class="card"><span class="kicker">Temps d'étude, 14 derniers jours</span>
          <svg viewBox="0 0 560 200" style="width:100%;height:auto;margin-top:14px" role="img" aria-label="Temps d'étude par jour">${days.map(([d, s], i) => { const hh = Math.round(s / max * 150); return `<rect x="${i * 40 + 6}" y="${170 - hh}" width="28" height="${hh}" fill="${i === 13 ? '#EE4E1C' : '#1F4FDE'}"/><text x="${i * 40 + 20}" y="190" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${d.getDate()}</text>${s ? `<text x="${i * 40 + 20}" y="${164 - hh}" text-anchor="middle" font-size="10" fill="currentColor">${Math.round(s / 60)}</text>` : ''}`; }).join('')}</svg>
          <p class="muted" style="font-size:13px">En minutes. Aujourd'hui en orange.</p></div>
        <div class="card"><span class="kicker">Les quatre compétences</span>${[['Comprendre', m.comp, 'Leçons lues aux trois niveaux et quiz réussis'], ['Retenir', m.ret, 'Cartes du jury sues (boîte 3 et plus)'], ['Répondre', m.rep, 'Scores de simulation de jury'], ['Présenter', m.pres, 'Diapositives répétées deux fois et répétitions complètes']].map(([t, v, d]) => `<div class="mt2"><div class="row sb"><b>${t}</b><span class="num" style="font-size:22px">${v}%</span></div><div class="bar"><i style="width:${v}%"></i></div><p class="muted mb0" style="font-size:13px">${d}</p></div>`).join('')}</div>
      </div>
      <div class="card mt2"><span class="kicker">Leçons</span><div class="tblwrap mt1"><table class="tbl"><thead><tr><th>Leçon</th><th>Niveaux</th><th>Quiz</th><th>Score</th></tr></thead><tbody>${LESSONS.map(l => { const L = state.lessons[l.id] || {lv: {}}; return `<tr><td><a href="#/apprendre/${l.id}">${esc(l.ref)} · ${esc(l.t)}</a></td><td>${['simple', 'tech', 'ing'].map(k => L.lv[k] ? '■' : '□').join(' ')}</td><td>${L.quiz != null ? Math.round(L.quiz * 100) + ' %' : '–'}</td><td class="num" style="font-size:20px">${lessonScore(l.id)}%</td></tr>`; }).join('')}</tbody></table></div></div>
    </div></section>
    <section class="sec alt"><div class="wrap">
      <div class="head"><div><span class="kicker">À vérifier dans votre laboratoire</span><h2 class="mt1">Ce que le mémoire ne dit pas.</h2></div><p>Le jury peut demander ces points absents du mémoire. Vérifiez-les dans votre laboratoire et notez la réponse exacte ici, pour ne jamais inventer.</p></div>
      <div class="stack" data-ver>${verify.map((v, i) => `<div class="card"><label class="toggle"><input type="checkbox" data-c="v${i}" ${state.checks['v' + i] ? 'checked' : ''}> ${esc(v)}</label><input class="input mt1" data-note="v${i}" placeholder="Ma réponse vérifiée" value="${esc(state.notes['v' + i] || '')}"></div>`).join('')}</div>
    </div></section>
    <section class="sec"><div class="wrap"><div class="grid g2">
      <div class="card"><span class="kicker">Liste de vérification avant de partir</span><div class="stack mt1">${JOURJ.map((v, i) => `<label class="toggle"><input type="checkbox" data-c="j${i}" ${state.checks['j' + i] ? 'checked' : ''}> ${esc(v)}</label>`).join('')}</div></div>
      <div class="card dark"><span class="kicker" style="color:#fff">Derniers conseils pour le jour J</span><ul class="keys mt1">${conseils.map(c => `<li style="border-color:#2a2a30">${esc(c)}</li>`).join('')}</ul></div>
    </div></div></section>
    <section class="sec alt"><div class="wrap"><span class="kicker">Réglages et sauvegarde</span>
      <div class="field mt2" style="max-width:520px"><label>Micro${isMobile ? ' (sur ce téléphone)' : ''}</label><select class="input" data-mic>${Object.entries(MIC_MODES).map(([k, v]) => `<option value="${k}" ${(state.settings.micMode || 'auto') === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
        <span class="muted" style="font-size:13px">Mode utilisé maintenant : <b data-micnow>${MIC_MODES[micMode()]}</b>. Sur téléphone, le micro ne peut faire qu'une chose à la fois : la transcription donne les mesures (débit, mots parasites, couverture du script), l'enregistrement permet de se réécouter.</span></div>
      <div class="row mt2"><label class="toggle"><input type="checkbox" data-s="voice" ${state.settings.voice ? 'checked' : ''}> Lecture à voix haute activée</label></div>
      <p class="muted mt1">Votre progression est enregistrée dans ce navigateur. Pour la transférer sur un autre appareil (téléphone, autre PC), exportez-la puis importez-la.</p>
      <div class="row mt1"><button class="btn ghost sm" data-a="exp">Exporter ma progression</button><label class="btn ghost sm">Importer<input type="file" accept="application/json" hidden data-imp></label><button class="btn ghost sm" data-a="reset">Tout remettre à zéro</button></div>
    </div></section></div>`);
  root.append(el);
  el.addEventListener('change', e => {
    const c = e.target.closest('[data-c]'); if (c) { state.checks[c.dataset.c] = c.checked; save(); }
    const n = e.target.closest('[data-note]'); if (n) { state.notes[n.dataset.note] = n.value; save(); toast('Noté.'); }
    const s = e.target.closest('[data-s]'); if (s) { state.settings[s.dataset.s] = s.checked; save(); }
    const mc = e.target.closest('[data-mic]'); if (mc) { state.settings.micMode = mc.value; save(); el.querySelector('[data-micnow]').textContent = MIC_MODES[micMode()]; toast('Mode du micro enregistré.'); }
    const imp = e.target.closest('[data-imp]'); if (imp && imp.files[0]) { imp.files[0].text().then(t => { try { importData(t); } catch (err) { toast('Fichier invalide.'); } }); }
  });
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'exp') { const d = exportData().replace(/"key":"[^"]*"/, '"key":""'); const u = URL.createObjectURL(new Blob([d], {type: 'application/json'})); const l = document.createElement('a'); l.href = u; l.download = `progression-soutenance-${today()}.json`; l.click(); }
    if (a === 'reset' && confirm('Effacer toute la progression de cet appareil ?')) resetAll();
  });
}
