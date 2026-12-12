import {state, save, rateCard, LESSONS} from '../store.js';
import {h, esc, answerHTML, shuffle, toast, I, LV, mmss, md} from '../ui.js';
import {listen, analyze, keywords, tokens, speak, stopSpeak, canListen, canSpeak} from '../speech.js';
import {hasAI as hasKey, search, ask, systemPrompt, contextBlock, parseJSON, settingsPanel} from '../ai.js';
import {lessonQA} from './learn.js';
import QA from '../../data/qa.js';

export function render(root, _, params) {
  const cfg = {lvl: ['B', 'M', 'J'], parts: [], n: 10, time: 60, oral: canListen, voice: canSpeak && state.settings.voice, lesson: params.lesson || null};
  const parts = QA.parts.map((p, i) => [i, p.t.replace(/^Partie \d+\. /, ''), QA.qs.filter(q => q.p === i).length]).filter(x => x[2]);
  const L = cfg.lesson && LESSONS.find(l => l.id === cfg.lesson);
  const hist = state.jury.slice(-30);
  const el = h(`<div class="fade">
    <section class="pagehead"><div class="wrap"><span class="kicker">07 · Simulation de jury</span><h1>Face au jury.</h1>
      <p class="lead">Le jury pose la question à voix haute. Vous réfléchissez 5 secondes, puis vous répondez à l'oral, chronomètre lancé. Le site compare votre réponse à la réponse de référence tirée de vos documents${hasKey() ? ', et l\'IA vous corrige comme un vrai jury' : ''}.</p></div></section>
    <section class="sec"><div class="wrap" style="max-width:960px">
      ${L ? `<div class="notice">Session ciblée sur la leçon <b>${esc(L.t)}</b> (${lessonQA(L.id).length} questions). <a href="#/jury">Revenir à toutes les questions</a></div>` : `
      <div class="field"><label>Niveau des questions</label><div class="chips" data-lv>${['B', 'M', 'J'].map(k => `<button class="chip" data-k="${k}"><span class="tag ${k}" style="border:0;background:transparent;padding:0">${LV[k]}</span><span class="n">${QA.qs.filter(q => q.lvl === k).length}</span></button>`).join('')}</div></div>
      <div class="field"><label>Thèmes (aucun = tous)</label><div class="chips" data-pt>${parts.map(([i, t, n]) => `<button class="chip" data-p="${i}">${esc(t)} <span class="n">${n}</span></button>`).join('')}</div></div>`}
      <div class="grid g3">
        <div class="field"><label>Nombre de questions</label><select class="input" data-n>${[5, 10, 15, 20, 30].map(n => `<option ${n === 10 ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div class="field"><label>Temps de réponse</label><select class="input" data-t>${[[45, '45 s'], [60, '1 min'], [90, '1 min 30'], [120, '2 min']].map(([v, t]) => `<option value="${v}" ${v === 60 ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="field"><label>Réponse</label><select class="input" data-o><option value="1" ${canListen ? 'selected' : ''} ${canListen ? '' : 'disabled'}>À l'oral (micro)</option><option value="0" ${canListen ? '' : 'selected'}>À l'écrit</option></select></div>
      </div>
      <div class="row"><label class="toggle"><input type="checkbox" data-v ${cfg.voice ? 'checked' : ''} ${canSpeak ? '' : 'disabled'}> Le jury lit la question à voix haute</label></div>
      ${!canListen ? '<p class="notice warn mt2">La reconnaissance vocale fonctionne dans Chrome ou Edge. Ici, vous répondrez à l\'écrit (l\'enregistrement audio reste possible si le micro est autorisé).</p>' : ''}
      <div class="row mt3"><button class="btn orange" data-go>${I.mic} Commencer la simulation</button>${hasKey() ? '<span class="tag" style="color:var(--green)">Correction par IA libre active</span>' : `<button class="btn ghost" data-ai>${I.spark} Activer la correction par IA libre</button>`}</div>
      ${hist.length ? `<hr class="hr"><span class="kicker">Vos dernières réponses</span><p class="mt1">Score moyen sur les ${hist.length} dernières : <b class="num" style="font-size:24px">${Math.round(hist.reduce((a, x) => a + x.score, 0) / hist.length)} %</b></p>` : ''}
    </div></section></div>`);
  root.append(el);
  const sync = () => { el.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', cfg.lvl.includes(b.dataset.k))); el.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', cfg.parts.includes(+b.dataset.p))); };
  let cl = null;
  el.addEventListener('click', e => {
    const k = e.target.closest('[data-k]'), p = e.target.closest('[data-p]');
    if (k) { const v = k.dataset.k; cfg.lvl = cfg.lvl.includes(v) ? cfg.lvl.filter(x => x !== v) : [...cfg.lvl, v]; }
    if (p) { const v = +p.dataset.p; cfg.parts = cfg.parts.includes(v) ? cfg.parts.filter(x => x !== v) : [...cfg.parts, v]; }
    if (e.target.closest('[data-ai]')) settingsPanel(() => { root.innerHTML = ''; render(root, _, params); });
    if (e.target.closest('[data-go]')) {
      cfg.n = +el.querySelector('[data-n]').value; cfg.time = +el.querySelector('[data-t]').value; cfg.oral = el.querySelector('[data-o]').value === '1'; cfg.voice = el.querySelector('[data-v]').checked;
      let pool = L ? lessonQA(L.id) : QA.qs.filter(q => cfg.lvl.includes(q.lvl) && (!cfg.parts.length || cfg.parts.includes(q.p)));
      if (!pool.length) return toast('Aucune question avec ces filtres.');
      // priorité aux questions jamais vues ou mal sues
      const c = state.cards.qa || {}; pool = shuffle(pool).sort((a, b) => ((c[a.id]?.b || 0) - (c[b.id]?.b || 0)));
      root.innerHTML = ''; cl = session(root, pool.slice(0, cfg.n).map(q => ({id: q.id, q: q.q, ref: q.a, lvl: q.lvl, p: q.p})), cfg);
    }
    sync();
  });
  sync();
  return () => cl && cl();
}

function session(root, qs, cfg) {
  let k = 0, S = null, tm = null, alive = true; const results = [];
  const el = h(`<div class="fade"><section class="sec"><div class="wrap" style="max-width:980px">
    <div class="gamebar"><div class="stat"><b data-k>1</b><span>sur ${qs.length}</span></div><div class="stat"><b data-c>--</b><span>chrono</span></div><div style="flex:1;min-width:160px"><div class="meter"><i data-m style="width:0"></i></div><span class="muted" style="font-size:12px">Volume de votre voix</span></div><a class="btn ghost sm" href="#/jury">Arrêter</a></div>
    <div data-b></div></div></section></div>`);
  root.append(el);
  const b = el.querySelector('[data-b]'), chrono = el.querySelector('[data-c]'), meter = el.querySelector('[data-m]');
  let EV = null;
  b.addEventListener('click', e => {
    if (!EV) return; const {cur, text, refTxt, rec} = EV;
    const g = e.target.closest('[data-g]');
    if (g) { const v = +g.dataset.g; rec.self = v; rec.score = rec.ai != null ? rec.score : Math.round(rec.auto * .4 + v * 50 * .6); if (typeof cur.id === 'number') rateCard('qa', cur.id, v); b.querySelectorAll('[data-g]').forEach(x => { x.style.background = x === g ? 'var(--fg)' : ''; x.style.color = x === g ? 'var(--bg)' : ''; }); }
    if (e.target.closest('[data-a=ai]')) aiGrade(cur, text, refTxt, b.querySelector('[data-ai]'), rec);
    if (e.target.closest('[data-a=relance]')) relance(cur, text, b.querySelector('[data-ai]'));
    if (e.target.closest('[data-next]')) { EV = null; state.jury.push(rec); state.jury = state.jury.slice(-300); save(); k++; next(); }
  });
  const stopAll = async () => { clearInterval(tm); stopSpeak(); if (S) { const s = S; S = null; return s.stop(); } };

  const ask1 = (cur) => {
    el.querySelector('[data-k]').textContent = k + 1;
    b.innerHTML = `<span class="tag ${cur.lvl || 'J'}">${cur.lvl ? LV[cur.lvl] : 'Relance'}</span><h2 class="mt1" style="font-family:var(--f-body);text-transform:none;font-weight:700;font-size:clamp(24px,3vw,34px);line-height:1.25">${esc(cur.q)}</h2>
      <p class="muted" data-st>${cfg.voice ? 'Le jury lit la question…' : 'Réfléchissez…'}</p><div data-ans></div>`;
    const think = () => { if (!alive) return; let t = 5; const st = b.querySelector('[data-st]'); st.innerHTML = `Réfléchissez : <b class="num" style="font-size:22px">${t}</b> s. Méthode : reformuler, répondre, justifier, prouver.`;
      tm = setInterval(() => { t--; if (t > 0) st.querySelector('b').textContent = t; else { clearInterval(tm); answer(cur); } }, 1000); };
    if (cfg.voice) speak(cur.q, {onend: think}); else think();
  };

  const answer = (cur) => {
    const st = b.querySelector('[data-st]'), box = b.querySelector('[data-ans]');
    st.innerHTML = cfg.oral ? `${I.mic} <b>Parlez.</b> Votre réponse s'affiche en direct.` : '<b>Écrivez votre réponse.</b>';
    box.innerHTML = `${cfg.oral ? '<div class="card mt1" style="min-height:120px;font-size:18px" data-live><span class="muted">…</span></div>' : '<textarea class="input mt1" rows="6" data-w placeholder="Votre réponse"></textarea>'}
      <div class="row mt2"><button class="btn orange" data-done>${I.check} J'ai terminé</button><button class="btn ghost" data-skip>Je ne sais pas</button></div>`;
    let left = cfg.time; chrono.textContent = mmss(left);
    if (cfg.oral) { S = listen({onText: t => { const l = box.querySelector('[data-live]'); if (l) l.textContent = t; }, onLevel: v => meter.style.width = (v * 100) + '%'}); }
    else box.querySelector('[data-w]').focus();
    tm = setInterval(() => { left--; chrono.textContent = mmss(Math.max(0, left)); if (left === 10) chrono.classList.add('o'); if (left <= 0) finish(); }, 1000);
    let fin = false;
    const finish = async (skip = false) => {
      if (fin) return; fin = true; clearInterval(tm); chrono.classList.remove('o'); meter.style.width = '0';
      let text = '', dur = cfg.time - left, s = null;
      if (cfg.oral) { s = await stopAll(); text = s ? s.text : ''; dur = s ? s.dur : dur; } else text = box.querySelector('[data-w]').value;
      if (skip) text = '';
      evaluate(cur, text, dur, s);
    };
    box.querySelector('[data-done]').onclick = () => finish();
    box.querySelector('[data-skip]').onclick = () => finish(true);
  };

  const evaluate = (cur, text, dur, s) => {
    const refTxt = Array.isArray(cur.ref) ? cur.ref.join(' ') : cur.ref;
    const kw = keywords(refTxt).slice(0, 30); const said = new Set(tokens(text));
    const hit = kw.filter(w => said.has(w)), miss = kw.filter(w => !said.has(w));
    const auto = text.trim() ? Math.min(100, Math.round(hit.length / Math.max(6, kw.length * .6) * 100)) : 0;
    const a = analyze(text, dur);
    const rec = {id: cur.id, q: cur.q, score: auto, auto, at: Date.now()};
    const url = s && s.blob ? URL.createObjectURL(s.blob) : null;
    b.innerHTML = `<span class="kicker">Correction · question ${k + 1}</span><h3 class="mt1" style="text-transform:none;font-family:var(--f-body);font-weight:700">${esc(cur.q)}</h3>
      <div class="metrics mt2">
        <div class="${auto >= 60 ? 'good' : 'warn'}"><b>${auto}%</b><span>mots clés couverts</span></div>
        <div><b>${mmss(dur)}</b><span>durée</span></div>
        ${cfg.oral ? `<div class="${a.wpm >= 110 && a.wpm <= 160 ? 'good' : 'warn'}"><b>${a.wpm || '–'}</b><span>mots / minute</span></div><div class="${a.fill <= 2 ? 'good' : 'warn'}"><b>${a.fill}</b><span>mots parasites</span></div>` : ''}
        ${text.trim() ? `<div class="${a.je ? 'warn' : 'good'}"><b>${a.je}</b><span>« je », « mon », « ma » sur le travail ?</span></div>` : ''}
      </div>
      ${cfg.oral && s && !text.trim() ? '<p class="notice warn mt2">Aucune transcription reçue. Si vous avez parlé, la reconnaissance vocale (Chrome, Edge) a sans doute besoin d\'Internet ou de l\'autorisation du micro. Réécoutez-vous et évaluez-vous vous-même ci-dessous.</p>' : ''}
      ${url ? `<div class="mt2"><span class="kicker">Réécoutez-vous</span><audio controls src="${url}" class="mt1" style="width:100%"></audio></div>` : ''}
      <div class="grid g2 mt2">
        <div class="card"><span class="kicker">Votre réponse</span><p class="mt1">${text.trim() ? esc(text) : '<span class="muted">(aucune réponse)</span>'}</p>
          ${a.je ? `<p class="o"><b>« Nous » ou « je » :</b> ${a.je} forme(s) au singulier détectée(s). Pour ce qui a été fait (choix, configuration, essais, résultats), dites « nous avons », « notre maquette » ; gardez « je » pour vous-même (« si je comprends bien votre question »).</p>` : ''}
          ${a.fill ? `<p class="muted">Mots parasites : ${Object.entries(a.fillers).map(([w, n]) => `« ${esc(w)} » × ${n}`).join(', ')}</p>` : ''}</div>
        <div class="card"><span class="kicker">Réponse de référence</span><div class="mt1">${Array.isArray(cur.ref) ? answerHTML(cur.ref) : `<p>${esc(cur.ref)}</p>`}</div></div>
      </div>
      <div class="card mt2"><span class="kicker">Mots clés</span><div class="chips mt1">${hit.map(w => `<span class="chip" style="background:var(--green-soft);border-color:var(--green);color:var(--green)">${esc(w)}</span>`).join('')}${miss.map(w => `<span class="chip" style="opacity:.6">${esc(w)}</span>`).join('')}</div>
        <p class="muted mt1" style="font-size:13px">En vert, les notions de la référence que vous avez citées ; en gris, celles qui manquent. C'est un indicateur : le sens compte plus que les mots exacts.</p></div>
      <div data-ai class="mt2"></div>
      <div class="card mt2"><span class="kicker">Votre propre évaluation</span><p class="mt1">Honnêtement, votre réponse était :</p>
        <div class="row"><button class="btn ghost" data-g="0">À revoir</button><button class="btn ghost" data-g="1">Correcte mais incomplète</button><button class="btn ghost" data-g="2">Solide</button>
        ${hasKey() ? `<button class="btn cobalt" data-a="ai">${I.spark} Correction par l'IA</button>` : ''}</div></div>
      <div class="row mt2"><button class="btn" data-next>${k + 1 < qs.length ? 'Question suivante' : 'Voir le bilan'} ${I.arrow}</button></div>`;
    results[k] = rec;
    EV = {cur, text, refTxt, rec};
  };

  const aiGrade = async (cur, text, refTxt, box, rec) => {
    box.innerHTML = '<div class="card"><p class="pulse">L\'IA relit votre réponse et vos documents… (sur un PC sans carte graphique dédiée, comptez 20 à 60 secondes)</p></div>';
    try {
      const ctx = await search(cur.q + ' ' + refTxt, 4);
      const out = await ask({system: systemPrompt('ing', 'Tu joues un membre du jury exigeant mais bienveillant. Tu réponds en JSON strict, sans texte autour.'), maxTokens: 700, json: true,
        messages: [{role: 'user', content: `EXTRAITS :\n${contextBlock(ctx)}\n\nQUESTION DU JURY : ${cur.q}\nRÉPONSE DE RÉFÉRENCE : ${refTxt}\nRÉPONSE DE L'ÉTUDIANT (transcription orale, peut contenir des fautes de reconnaissance) : ${text || '(aucune réponse)'}\n\nÉvalue la réponse. Renvoie uniquement ce JSON : {"note": entier de 0 à 10, "verdict": "une phrase", "points_forts": ["..."], "manques": ["éléments de la référence absents"], "erreurs": ["affirmations fausses ou contraires au mémoire, sinon liste vide"], "reformulation": "la réponse idéale en 3 à 5 phrases, à dire à l'oral, avec « nous » pour le travail réalisé et « je » seulement pour l'orateur, fondée sur les extraits"}`}]});
      const j = parseJSON(out);
      rec.ai = j.note; rec.score = Math.round(j.note * 10);
      box.innerHTML = `<div class="card co"><div class="row sb"><span class="kicker" style="color:#fff">Correction de l'IA</span><span class="num" style="font-size:44px">${j.note}/10</span></div><p class="mt1"><b>${esc(j.verdict || '')}</b></p>
        ${(j.points_forts || []).length ? `<p class="mt1"><b>Points forts</b></p><ul>${j.points_forts.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${(j.manques || []).length ? `<p><b>Ce qui manque</b></p><ul>${j.manques.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${(j.erreurs || []).length ? `<p><b>Erreurs</b></p><ul>${j.erreurs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        <p><b>Réponse idéale</b></p><p>${esc(j.reformulation || '')}</p>
        <div class="row mt1">${canSpeak ? `<button class="btn sm" style="background:#fff;color:var(--cobalt);border-color:#fff" data-sayref>${I.vol} Écouter la réponse idéale</button>` : ''}<button class="btn sm ghost" style="color:#fff;border-color:#fff" data-a="relance">Le jury relance</button></div></div>`;
      const sr = box.querySelector('[data-sayref]'); if (sr) sr.onclick = () => speak(j.reformulation || '');
    } catch (err) { box.innerHTML = `<div class="notice warn">${esc(err.message === 'noai' ? 'Activez l\'IA dans les réglages.' : err.message)}</div>`; }
  };

  const relance = async (cur, text, box) => {
    box.insertAdjacentHTML('beforeend', '<p class="pulse mt1" data-rl>Le jury prépare une question de relance…</p>');
    try {
      const ctx = await search(cur.q, 4);
      const out = await ask({system: systemPrompt('ing', 'Tu joues un membre du jury. Réponds en JSON strict.'), json: true, maxTokens: 600,
        messages: [{role: 'user', content: `EXTRAITS :\n${contextBlock(ctx)}\n\nQuestion posée : ${cur.q}\nRéponse de l'étudiant : ${text}\n\nPose UNE question de relance courte et précise, comme un jury qui creuse un point faible, dont la réponse se trouve dans les extraits. JSON : {"question": "...", "attendu": "réponse attendue en 2 à 4 phrases, tirée des extraits"}`}]});
      const j = parseJSON(out); qs.splice(k + 1, 0, {id: 'r' + Date.now(), q: j.question, ref: j.attendu, lvl: null});
      box.querySelector('[data-rl]').outerHTML = `<p class="notice mt1">Relance ajoutée : elle arrive à la question suivante.</p>`;
    } catch (err) { box.querySelector('[data-rl]').outerHTML = `<p class="notice warn mt1">${esc(err.message)}</p>`; }
  };

  const next = () => {
    if (k >= qs.length) {
      const avg = Math.round(results.reduce((a, r) => a + (r?.score || 0), 0) / Math.max(1, results.length));
      b.innerHTML = `<span class="kicker">Bilan de la simulation</span><h1 class="display mt1" style="font-size:clamp(70px,12vw,140px)">${avg}<span class="o">%</span></h1>
        <p class="lead">${avg >= 75 ? 'Prêt pour le jury sur ce périmètre.' : avg >= 50 ? 'Les bases sont là. Retravaillez les questions faibles ci-dessous.' : 'Reprenez les leçons concernées, puis refaites une simulation.'}</p>
        <div class="tblwrap mt2"><table class="tbl"><thead><tr><th>Question</th><th>Score</th></tr></thead><tbody>${results.map(r => r ? `<tr><td>${esc(r.q)}</td><td class="num" style="font-size:20px">${r.score}%</td></tr>` : '').join('')}</tbody></table></div>
        <div class="row mt2"><a class="btn" href="#/jury">Nouvelle simulation</a><a class="btn ghost" href="#/cartes?deck=qa">Revoir en cartes</a></div>`;
      chrono.textContent = '--'; return;
    }
    ask1(qs[k]);
  };
  next();
  return () => { alive = false; stopAll(); };
}
