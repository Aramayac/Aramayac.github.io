import {state, save, clearRecall, LESSONS, CHAPTERS, lessonState} from '../store.js';
import {h, esc, toast, I} from '../ui.js';
import {build, SOURCES} from '../qgen.js';

export function render(root, _, params) {
  if (params.recall) {
    const ids = params.recall.split(',').filter(Boolean);
    const qs = build({sources: ['lecons'], n: +params.n || 6, lessonIds: ids.length ? ids : null});
    ids.forEach(clearRecall);
    return run(root, qs, {title: 'Test de rappel', recall: ids});
  }
  let cl = null;
  const cfg = {sources: params.src ? [params.src] : ['lecons'], chapters: [], n: 10, timed: false};
  const el = h(`<div class="fade">
    <section class="pagehead"><div class="wrap"><span class="kicker">04 · QCM</span><h1>Se tester.</h1>
      <p class="lead">Choisissez les sources, le nombre de questions et, si vous voulez de la pression, un chrono de 20 secondes par question. Toutes les questions sont tirées du mémoire et de ses documents.</p></div></section>
    <section class="sec"><div class="wrap" style="max-width:900px">
      <div class="field"><label>Sources</label><div class="chips" data-src>${SOURCES.map(s => `<button class="chip" data-s="${s.id}">${s.t} <span class="n">${s.n()}</span></button>`).join('')}</div></div>
      <div class="field"><label>Chapitres (pour les leçons)</label><div class="chips" data-ch>${CHAPTERS.map(c => `<button class="chip" data-c="${c.n}">${c.n < 4 ? 'Chapitre ' + c.n : 'Conclusion'}</button>`).join('')}</div></div>
      <div class="field"><label>Nombre de questions</label><div class="chips" data-n>${[10, 20, 40, 80].map(n => `<button class="chip" data-v="${n}">${n}</button>`).join('')}</div></div>
      <label class="toggle"><input type="checkbox" data-t> Chrono de 20 secondes par question</label>
      <div class="row mt3"><button class="btn orange" data-go>${I.play} Commencer</button><button class="btn ghost" data-mix>Examen blanc : tout mélanger, 40 questions</button></div>
      ${state.quiz.length ? `<hr class="hr"><span class="kicker">Derniers résultats</span><div class="tblwrap mt1"><table class="tbl"><tbody>${state.quiz.slice(-6).reverse().map(r => `<tr><td>${new Date(r.at).toLocaleString('fr-FR', {dateStyle: 'short', timeStyle: 'short'})}</td><td>${esc(r.t)}</td><td class="num" style="font-size:20px">${r.ok} / ${r.n}</td></tr>`).join('')}</tbody></table></div>` : ''}
    </div></section></div>`);
  root.append(el);
  const sync = () => {
    el.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', cfg.sources.includes(b.dataset.s)));
    el.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', cfg.chapters.includes(+b.dataset.c)));
    el.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', +b.dataset.v === cfg.n));
  };
  el.addEventListener('click', e => {
    const s = e.target.closest('[data-s]'), c = e.target.closest('[data-c]'), v = e.target.closest('[data-v]');
    if (s) { const k = s.dataset.s; cfg.sources = cfg.sources.includes(k) ? cfg.sources.filter(x => x !== k) : [...cfg.sources, k]; }
    if (c) { const k = +c.dataset.c; cfg.chapters = cfg.chapters.includes(k) ? cfg.chapters.filter(x => x !== k) : [...cfg.chapters, k]; }
    if (v) cfg.n = +v.dataset.v;
    if (e.target.closest('[data-go]')) {
      if (!cfg.sources.length) return toast('Choisissez au moins une source.');
      cfg.timed = el.querySelector('[data-t]').checked;
      const qs = build({sources: cfg.sources, n: cfg.n, chapters: cfg.chapters.length ? cfg.chapters : null});
      root.innerHTML = ''; cl = run(root, qs, {title: SOURCES.filter(x => cfg.sources.includes(x.id)).map(x => x.t).join(', '), timed: cfg.timed}); return;
    }
    if (e.target.closest('[data-mix]')) { const qs = build({sources: SOURCES.map(s => s.id), n: 40}); root.innerHTML = ''; cl = run(root, qs, {title: 'Examen blanc', timed: true}); return; }
    sync();
  });
  sync();
  return () => cl && cl();
}

function run(root, qs, {title, timed = false, recall = null}) {
  let k = 0, ok = 0, tmr = null, left = 20; const wrong = [];
  const el = h(`<div class="fade"><section class="sec"><div class="wrap" style="max-width:860px">
    <div class="gamebar"><div class="stat"><b data-k>1</b><span>sur ${qs.length}</span></div><div class="stat"><b data-ok>0</b><span>bonnes réponses</span></div>
    ${timed ? '<div class="stat"><b data-left>20</b><span>secondes</span></div>' : ''}<span class="muted" style="margin-left:auto">${esc(title)}</span><a class="btn ghost sm" href="#/qcm">Quitter</a></div>
    ${timed ? '<div class="bar"><i data-tb style="width:100%"></i></div>' : ''}
    <div data-q class="mt2"></div></div></section></div>`);
  root.append(el);
  const box = el.querySelector('[data-q]');
  const answer = i => {
    clearInterval(tmr); const q = qs[k]; const good = i === q.a; if (good) ok++; else wrong.push({q, i});
    box.querySelectorAll('.qopt').forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('ok'); else if (j === i) x.classList.add('ko'); });
    box.querySelector('[data-w]').innerHTML = `<div class="why">${i < 0 ? '<b>Temps écoulé.</b> ' : good ? '<b>Exact.</b> ' : '<b>Non.</b> '}${esc(q.w)}</div><button class="btn mt2" data-n>${k + 1 < qs.length ? 'Suivante' : 'Résultats'} ${I.arrow}</button>`;
    el.querySelector('[data-ok]').textContent = ok;
    box.querySelector('[data-n]').onclick = next; box.querySelector('[data-n]').focus();
  };
  const next = () => { k++; draw(); };
  const draw = () => {
    if (k >= qs.length) return finish();
    const q = qs[k]; el.querySelector('[data-k]').textContent = k + 1;
    box.innerHTML = `<span class="tag">${esc(q.tag || '')}</span><h2 class="mt1" style="font-family:var(--f-body);text-transform:none;font-weight:700;font-size:clamp(22px,2.4vw,28px);line-height:1.25">${esc(q.q)}</h2>
      ${q.o.map((o, i) => `<button class="qopt" data-i="${i}"><span class="k">${i + 1}</span>${esc(o)}</button>`).join('')}<div data-w></div>`;
    box.querySelectorAll('.qopt').forEach(b => b.onclick = () => answer(+b.dataset.i));
    if (timed) { left = 20; const tb = el.querySelector('[data-tb]'), lf = el.querySelector('[data-left]'); tmr = setInterval(() => { left -= .1; tb.style.width = Math.max(0, left / 20 * 100) + '%'; lf.textContent = Math.ceil(Math.max(0, left)); if (left <= 0) answer(-1); }, 100); }
  };
  const key = e => { const q = qs[k]; if (!q) return; const n = +e.key; if (n >= 1 && n <= q.o.length && !box.querySelector('.qopt[disabled]')) answer(n - 1); };
  document.addEventListener('keydown', key);
  const finish = () => {
    const pct = Math.round(ok / qs.length * 100);
    state.quiz.push({at: Date.now(), t: title, ok, n: qs.length}); state.quiz = state.quiz.slice(-100);
    // les questions de leçon réussies comptent dans la leçon
    const byL = {}; qs.forEach(q => { if (q.lesson) { byL[q.lesson] = byL[q.lesson] || {n: 0, ok: 0}; byL[q.lesson].n++; } });
    qs.forEach(q => { if (q.lesson && !wrong.find(w => w.q === q)) byL[q.lesson].ok++; });
    Object.entries(byL).forEach(([id, v]) => { const L = lessonState(id); L.quiz = Math.max(L.quiz || 0, v.ok / v.n * (v.n >= 3 ? 1 : .9)); });
    save();
    box.innerHTML = `<span class="kicker">${recall ? 'Test de rappel terminé' : 'Résultat'}</span><h1 class="display mt1" style="font-size:clamp(70px,12vw,140px)">${ok}<span class="o">/</span>${qs.length}</h1>
      <p class="lead">${pct >= 90 ? 'Excellent. Vous maîtrisez ce périmètre.' : pct >= 70 ? 'Bon niveau. Revoyez les erreurs ci-dessous.' : 'À retravailler : relisez les leçons concernées, puis refaites le test.'}</p>
      <div class="row mt2"><a class="btn" href="#/qcm">Nouveau QCM</a>${wrong.length ? `<button class="btn ghost" data-redo>Refaire mes ${wrong.length} erreurs</button>` : ''}</div>
      ${wrong.length ? `<hr class="hr"><span class="kicker">Mes erreurs</span>${wrong.map(({q, i}) => `<div class="card mt1"><b>${esc(q.q)}</b><p class="mt1">Bonne réponse : <b class="o">${esc(q.o[q.a])}</b>${i >= 0 ? ` · Vous : ${esc(q.o[i])}` : ''}</p><p class="muted">${esc(q.w)}</p></div>`).join('')}` : ''}`;
    const r = box.querySelector('[data-redo]'); if (r) r.onclick = () => { root.innerHTML = ''; run(root, wrong.map(w => w.q), {title: 'Mes erreurs', timed}); };
  };
  draw();
  return () => { clearInterval(tmr); document.removeEventListener('keydown', key); };
}
