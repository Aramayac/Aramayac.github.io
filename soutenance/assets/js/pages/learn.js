import {LESSONS, CHAPTERS, chLabel, lessonState, lessonScore, markLevel, save, scheduleRecall, rateCard} from '../store.js';
import {h, esc, figModal, answerHTML, shuffle, toast, I, LV} from '../ui.js';
import {noteStudied} from '../timer.js';
import {speak, stopSpeak, canSpeak} from '../speech.js';
import FIGS from '../../data/figs.js';
import QA from '../../data/qa.js';

export const QMAP = {
  contexte: [[1], [4, 'Contexte, périmètre et démarche']], problematique: [[1]], objectifs: [[4, 'Contexte, périmètre et démarche'], [1]],
  'notions-reseau': [[2, 'Modèles OSI et TCP/IP'], [2, 'Commutation, VLAN et routage'], [2, 'Protocoles et ports']], 'securite-si': [[3]], comparatif: [[4, 'Étude comparative']],
  architecture: [[5, "Vue d'ensemble"], [16, "Critiques sur l'architecture"]], laboratoire: [[5, 'Environnement du laboratoire'], [2, 'Virtualisation et outils de laboratoire']],
  adressage: [[5, "Plan d'adressage"], [2, 'Adressage IP et sous-réseaux']], matrice: [[5, 'Matrice des flux et politique de sécurité']],
  carp: [[6, 'Haute disponibilité']], 'regles-nat': [[6, 'Interfaces, règles, NAT et alias']], 'dhcp-vlan': [[6, 'DHCP et DNS'], [7]], dmz: [[8]], ad: [[9]],
  suricata: [[10]], zabbix: [[11]], audit: [[12, 'Méthode']], durcissement: [[12, 'Durcissement web et TLS'], [12, 'Durcissement SMTP'], [12, 'Haute disponibilité sous audit']],
  evaluation: [[13], [16, 'Critiques sur la méthode et les résultats'], [17]], cout: [[14]], conclusion: [[15], [19]]
};
export const lessonQA = id => (QMAP[id] || []).flatMap(([p, s]) => QA.qs.filter(q => q.p === p && (!s || q.s === s)));

export function render(root, [id], params) {
  if (id) return lesson(root, id);
  const ch = params.ch != null && params.ch !== '' ? +params.ch : null;
  root.append(h(`<div class="fade">
    <section class="pagehead"><div class="wrap">
      <span class="kicker">01 · Apprendre</span><h1>Le mémoire, leçon par leçon.</h1>
      <p class="lead">Chaque leçon existe en trois niveaux. <b>Simple</b> : comme si vous l'expliquiez à quelqu'un qui ne connaît rien à l'informatique. <b>Technique</b> : le vocabulaire exact. <b>Ingénieur</b> : les chiffres, les preuves, les limites et les pièges du jury.</p>
      <div class="chips mt2">${['<a class="chip ' + (ch === null ? 'on' : '') + '" href="#/apprendre">Tout</a>', ...CHAPTERS.map(c => `<a class="chip ${ch === c.n ? 'on' : ''}" href="#/apprendre?ch=${c.n}">${chLabel(c.n)}</a>`)].join('')}</div>
    </div></section>
    <section class="sec">${CHAPTERS.filter(c => ch === null || c.n === ch).map(c => `
      <div class="wrap" style="margin-bottom:36px"><div class="head"><div><span class="kicker">${c.n === 0 ? 'Avant le mémoire' : c.n < 4 ? 'Chapitre ' + c.n : 'Fin'}</span><h2 class="mt1">${esc(c.t)}</h2></div></div>
      <div class="grid lessonlist">${LESSONS.filter(l => l.ch === c.n).map(l => { const s = lessonScore(l.id); const L = lessonState(l.id); return `
        <a class="card link" href="#/apprendre/${l.id}">
          <span class="ref">${esc(l.ref.split(' ')[0])}</span>
          <div><h3 style="margin:0 0 .2em">${esc(l.t)}</h3><p class="mb0">${esc(l.sum)}</p>
            <div class="row mt1" style="gap:6px">${['simple', 'tech', 'ing'].map((k, i) => `<span class="tag" style="${L.lv[k] ? 'background:var(--fg);color:var(--bg)' : ''}">${['Simple', 'Technique', 'Ingénieur'][i]}</span>`).join('')}${L.quiz != null ? `<span class="tag">Quiz ${Math.round(L.quiz * 100)} %</span>` : ''}</div></div>
          <div class="ring" style="--p:${s};width:64px;height:64px"><b style="font-size:20px">${s}</b></div>
        </a>`; }).join('')}</div></div>`).join('')}
    </section></div>`));
}

function lesson(root, id) {
  const i = LESSONS.findIndex(l => l.id === id); const L = LESSONS[i];
  if (!L) { root.innerHTML = '<div class="wrap sec"><h2>Leçon introuvable</h2><a class="btn" href="#/apprendre">Retour</a></div>'; return; }
  const st = lessonState(id); noteStudied(id);
  let lv = !st.lv.simple ? 'simple' : !st.lv.tech ? 'tech' : !st.lv.ing ? 'ing' : 'simple';
  const prev = LESSONS[i - 1], next = LESSONS[i + 1];
  const figs = L.figs.map(f => FIGS.find(x => x.id === f)).filter(Boolean);
  const qs = lessonQA(id);
  const el = h(`<div class="fade">
    <section class="pagehead"><div class="wrap">
      <a class="crumb" href="#/apprendre?ch=${L.ch}">← ${chLabel(L.ch)} · leçon ${i + 1} sur ${LESSONS.length}</a>
      <p class="kicker mt2">Section ${esc(L.ref)}</p><h1>${esc(L.t)}</h1><p class="lead">${esc(L.sum)}</p>
      <div class="row mt2"><div class="lvls" role="tablist">
        <button data-lv="simple">Simple<small>sans connaissances</small></button>
        <button data-lv="tech">Technique<small>vocabulaire exact</small></button>
        <button data-lv="ing">Ingénieur<small>chiffres, preuves, pièges</small></button>
      </div>${canSpeak ? `<button class="btn ghost sm" data-a="read">${I.vol} Écouter</button>` : ''}
      <a class="btn ghost sm" href="#/ia?q=${encodeURIComponent('Explique-moi : ' + L.t)}">${I.spark} Demander à l'IA</a></div>
    </div></section>
    <section class="sec"><div class="wrap lesson">
      <div>
        <div data-body></div>
        <div class="row mt2"><button class="btn orange" data-a="got">${I.check} J'ai compris ce niveau</button><span class="muted" data-hint></span></div>
        <hr class="hr">
        <div data-quiz></div>
        ${qs.length ? `<hr class="hr"><span class="kicker">Ce que le jury peut demander</span><h3 class="mt1">${qs.length} questions liées</h3>
        <p class="muted">Essayez de répondre à voix haute avant d'afficher la réponse.</p><div data-qa></div>
        <div class="row mt1"><a class="btn ghost sm" href="#/jury?lesson=${id}">Simulation de jury sur cette leçon</a></div>` : ''}
        <div class="row sb mt3">${prev ? `<a class="btn ghost" href="#/apprendre/${prev.id}">${I.back} ${esc(prev.t)}</a>` : '<span></span>'}${next ? `<a class="btn" href="#/apprendre/${next.id}">${esc(next.t)} ${I.arrow}</a>` : '<a class="btn" href="#/qcm">Passer au QCM général</a>'}</div>
      </div>
      <aside class="side stack">
        <div class="card"><span class="kicker">À retenir</span><ul class="keys mt1">${L.keys.map(k => `<li>${esc(k)}</li>`).join('')}</ul></div>
        ${figs.length ? `<div class="card"><span class="kicker">Preuves du mémoire</span><div class="figs mt1">${figs.map(f => `<button data-fig="${f.id}"><img src="${f.src}" alt="" loading="lazy"><span>Figure ${f.id}</span></button>`).join('')}</div></div>` : ''}
        <div class="card dark"><span class="kicker" style="color:#fff">Méthode</span><p class="mt1">Lisez le niveau simple, puis expliquez-le à voix haute sans regarder. Passez ensuite au niveau technique, puis ingénieur. Le quiz valide la leçon et programme vos rappels.</p></div>
      </aside>
    </div></section></div>`);
  root.append(el);
  const body = el.querySelector('[data-body]');
  const show = () => {
    el.querySelectorAll('[data-lv]').forEach(b => b.classList.toggle('on', b.dataset.lv === lv));
    const paras = L[lv];
    body.innerHTML = (lv === 'simple' ? `<div class="analog"><b>L'image à retenir</b>${esc(L.analog)}</div>` : '') +
      `<div class="prose ${lv}">${paras.map(p => `<p>${esc(p)}</p>`).join('')}</div>`;
    el.querySelector('[data-hint]').textContent = st.lv[lv] ? 'Niveau déjà validé.' : '';
    stopSpeak();
  };
  show();
  el.querySelector('.lvls').addEventListener('click', e => { const b = e.target.closest('[data-lv]'); if (b) { lv = b.dataset.lv; show(); } });
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a; const f = e.target.closest('[data-fig]');
    if (f) figModal(FIGS.find(x => x.id === f.dataset.fig));
    if (a === 'read') speak((lv === 'simple' ? L.analog + ' ' : '') + L[lv].join(' '));
    if (a === 'got') {
      markLevel(id, lv); scheduleRecall(id);
      const order = ['simple', 'tech', 'ing']; const nx = order.find(k => !st.lv[k]);
      if (nx) { lv = nx; show(); toast('Niveau validé. Passons au suivant.'); window.scrollTo({top: 0, behavior: 'smooth'}); }
      else { toast('Les trois niveaux sont validés. Faites le quiz.'); el.querySelector('[data-quiz]').scrollIntoView({behavior: 'smooth'}); }
    }
  });
  miniQuiz(el.querySelector('[data-quiz]'), L, st);
  if (qs.length) qaList(el.querySelector('[data-qa]'), qs);
  return () => stopSpeak();
}

function miniQuiz(box, L, st) {
  const qs = L.quiz.map(q => { const o = shuffle(q.o.map((t, i) => ({t, ok: i === q.a}))); return {...q, o}; });
  let k = 0, good = 0;
  const draw = () => {
    if (k >= qs.length) {
      const sc = good / qs.length; st.quiz = Math.max(st.quiz || 0, sc); save(); scheduleRecall(L.id);
      box.innerHTML = `<span class="kicker">Quiz de la leçon</span><h3 class="mt1">${good} / ${qs.length}</h3><p>${sc === 1 ? 'Parfait. La leçon est validée ; des rappels sont programmés.' : 'Relisez le niveau ingénieur puis recommencez : la leçon est validée à 3 sur 3.'}</p><button class="btn ghost sm" data-r>Recommencer</button>`;
      box.querySelector('[data-r]').onclick = () => { k = 0; good = 0; draw(); };
      return;
    }
    const q = qs[k];
    box.innerHTML = `<span class="kicker">Quiz de la leçon · ${k + 1} / ${qs.length}</span><div class="qbox mt1"><h3 style="text-transform:none;font-family:var(--f-body);font-weight:700;font-size:20px;line-height:1.3">${esc(q.q)}</h3>
      ${q.o.map((o, i) => `<button class="qopt" data-i="${i}"><span class="k">${'ABCD'[i]}</span>${esc(o.t)}</button>`).join('')}<div data-w></div></div>`;
    box.querySelectorAll('.qopt').forEach(b => b.onclick = () => {
      const i = +b.dataset.i; const ok = q.o[i].ok; if (ok) good++;
      box.querySelectorAll('.qopt').forEach((x, j) => { x.disabled = true; if (q.o[j].ok) x.classList.add('ok'); else if (j === i) x.classList.add('ko'); });
      box.querySelector('[data-w]').innerHTML = `<div class="why">${ok ? '<b>Exact.</b> ' : '<b>Pas tout à fait.</b> '}${esc(q.w)}</div><button class="btn sm mt2" data-n>${k + 1 < qs.length ? 'Question suivante' : 'Voir le résultat'}</button>`;
      box.querySelector('[data-n]').onclick = () => { k++; draw(); };
    });
  };
  draw();
}

export function qaList(box, qs) {
  box.innerHTML = qs.map(q => `<details class="card" style="margin:8px 0;padding:14px 18px"><summary style="cursor:pointer;font-weight:600;list-style:none;display:flex;gap:10px;align-items:baseline"><span class="tag ${q.lvl}">${LV[q.lvl]}</span><span>${esc(q.q)}</span></summary>
    <div class="mt1">${answerHTML(q.a)}<div class="row mt1" style="gap:6px"><span class="muted" style="font-size:13px">Je la savais :</span><button class="chip" data-g="2" data-q="${q.id}">Oui</button><button class="chip" data-g="1" data-q="${q.id}">En partie</button><button class="chip" data-g="0" data-q="${q.id}">Non</button></div></div></details>`).join('');
  box.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { rateCard('qa', +b.dataset.q, +b.dataset.g); b.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b)); toast('Noté dans vos cartes mémoire.'); } });
}
