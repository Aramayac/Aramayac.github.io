import {state, card, rateCard, deckStats} from '../store.js';
import {h, esc, answerHTML, shuffle, I, LV} from '../ui.js';
import {speak, stopSpeak, canSpeak} from '../speech.js';
import {ports, sigles, chiffres, commandes} from '../../data/glossary.js';
import QA from '../../data/qa.js';

const DECKS = {
  qa: {t: 'Questions du jury', d: 'Les 380 questions-réponses, des bases aux pièges.', items: () => QA.qs.map(q => ({id: q.id, f: `<span class="tag ${q.lvl}">${LV[q.lvl]}</span><p class="q mt1">${esc(q.q)}</p><p class="muted" style="font-size:13px">${esc(QA.parts[q.p].t.replace(/^Partie \d+\. /, ''))}</p>`, b: answerHTML(q.a), say: q.q, p: q.p, lvl: q.lvl}))},
  sigles: {t: 'Sigles', d: `${sigles.length} sigles du mémoire.`, items: () => sigles.map((s, i) => ({id: i, f: `<span class="big">${esc(s.s)}</span>`, b: `<p class="q">${esc(s.f)}</p><p class="mt1">${esc(s.d)}</p>`, say: s.s}))},
  ports: {t: 'Ports', d: `${ports.length} ports et leur rôle dans l'infrastructure.`, items: () => ports.map((p, i) => ({id: i, f: `<span class="big">Port ${esc(p.p)}</span><p class="muted mt1">${esc(p.tr)} · quel service ?</p>`, b: `<p class="q">${esc(p.s)}</p><p class="mt1">${esc(p.role)}</p><p><b>Dans le mémoire.</b> ${esc(p.mem)}</p>`, say: 'Port ' + p.p}))},
  chiffres: {t: 'Chiffres clés', d: `${chiffres.length} chiffres à citer sans hésiter.`, items: () => chiffres.map((c, i) => ({id: i, f: `<p class="q">${esc(c.q)} ?</p>`, b: `<span class="big o">${esc(c.v)}</span><p class="muted mt1">${esc(c.ref)}</p>`, say: c.q}))},
  commandes: {t: 'Commandes et preuves', d: `${commandes.length} commandes : ce qu'elles ont prouvé.`, items: () => commandes.map((c, i) => ({id: i, f: `<code class="mono" style="font-size:22px;font-weight:700">${esc(c.c)}</code><p class="muted mt1">Que fait-elle, et qu'a-t-elle prouvé ?</p>`, b: `<p class="q">${esc(c.d)}</p><p class="mt1"><b>Preuve.</b> ${esc(c.r)}</p>`, say: c.c}))}
};

export function render(root, _, params) {
  const deck = params.deck;
  if (deck && DECKS[deck]) return session(root, deck, params);
  root.append(h(`<div class="fade">
    <section class="pagehead"><div class="wrap"><span class="kicker">05 · Cartes mémoire</span><h1>Retenir pour de bon.</h1>
      <p class="lead">Répétition espacée : une carte sue revient plus tard (1 jour, 3 jours, 1 semaine, 3 semaines) ; une carte ratée revient tout de suite. C'est la méthode la plus efficace pour mémoriser durablement.</p></div></section>
    <section class="sec"><div class="wrap"><div class="grid g3">${Object.entries(DECKS).map(([k, d]) => { const it = d.items(); const s = deckStats(k, it.map(x => x.id)); const pct = Math.round(s.known / s.total * 100); return `
      <div class="card ${k === 'qa' ? 'or' : ''}"><span class="no" ${k === 'qa' ? 'style="color:#fff"' : ''}>${it.length} CARTES</span><h3>${d.t}</h3><p>${d.d}</p>
      <div class="row sb mt2"><span class="num" style="font-size:30px">${pct}%</span><span style="font-size:13px;opacity:.8">${s.known} sues · ${s.due} à revoir</span></div><div class="bar ${k === 'qa' ? '' : 'co'}" ${k === 'qa' ? 'style="background:rgba(255,255,255,.3)"' : ''}><i style="width:${pct}%;${k === 'qa' ? 'background:#fff' : ''}"></i></div>
      <div class="row mt2"><a class="btn sm" ${k === 'qa' ? 'style="background:#fff;color:var(--orange);border-color:#fff"' : ''} href="#/cartes?deck=${k}">Réviser 20 cartes</a></div></div>`; }).join('')}</div>
      <div class="card mt3"><span class="kicker">Questions du jury par niveau</span><div class="row mt1">
        <a class="btn ghost sm" href="#/cartes?deck=qa&lvl=B">Bases (L1, L2)</a><a class="btn ghost sm" href="#/cartes?deck=qa&lvl=M">Mémoire</a><a class="btn ghost sm" href="#/cartes?deck=qa&lvl=J">Pièges du jury</a><a class="btn ghost sm" href="#/cartes?deck=qa&n=50">Session longue (50)</a></div></div>
    </div></section></div>`));
}

function session(root, deck, params) {
  const D = DECKS[deck]; let items = D.items();
  if (params.lvl) items = items.filter(x => x.lvl === params.lvl);
  if (params.p) items = items.filter(x => x.p === +params.p);
  const now = Date.now(), n = +params.n || 20;
  const due = shuffle(items.filter(x => { const c = (state.cards[deck] || {})[x.id]; return c && c.n && c.due <= now; }));
  const fresh = items.filter(x => { const c = (state.cards[deck] || {})[x.id]; return !c || !c.n; });
  const later = items.filter(x => { const c = (state.cards[deck] || {})[x.id]; return c && c.n && c.due > now; }).sort((a, b) => state.cards[deck][a.id].due - state.cards[deck][b.id].due);
  let queue = [...due, ...fresh, ...later].slice(0, n);
  let k = 0, flipped = false; const res = [0, 0, 0];
  const el = h(`<div class="fade"><section class="sec"><div class="wrap">
    <div class="gamebar"><div class="stat"><b data-k>1</b><span>sur ${queue.length}</span></div><div class="stat"><b data-s class="c">0</b><span>sues</span></div>
    <span class="muted" style="margin-left:auto">${esc(D.t)}</span>${canSpeak ? `<button class="btn ghost sm" data-a="say">${I.vol} Lire</button>` : ''}<a class="btn ghost sm" href="#/cartes">Quitter</a></div>
    <div class="flash" data-f><div class="inner"><div class="face front"></div><div class="face back"></div></div></div>
    <p class="center muted mt2" data-hint>Cliquez la carte ou appuyez sur Espace pour la retourner.</p>
    <div class="row mt1" style="justify-content:center" data-g hidden>
      <button class="btn ghost" data-gr="0">1 · À revoir</button><button class="btn ghost" data-gr="1">2 · En partie</button><button class="btn" data-gr="2">3 · Je savais</button></div>
  </div></section></div>`);
  root.append(el);
  const f = el.querySelector('[data-f]'), g = el.querySelector('[data-g]');
  const draw = () => {
    if (k >= queue.length) {
      el.querySelector('.wrap').innerHTML = `<span class="kicker">Session terminée</span><h1 class="mt1">${res[2]} sues, ${res[1]} en partie, ${res[0]} à revoir.</h1><p class="lead">Les cartes ratées reviendront dans quelques minutes, les autres plus tard. Revenez demain : c'est la répétition qui fixe la mémoire.</p><div class="row mt2"><a class="btn" href="#/cartes?deck=${deck}">Encore 20 cartes</a><a class="btn ghost" href="#/cartes">Toutes les piles</a></div>`;
      return;
    }
    const it = queue[k]; flipped = false; f.classList.remove('flip'); g.hidden = true;
    f.querySelector('.front').innerHTML = it.f; setTimeout(() => f.querySelector('.back').innerHTML = it.b, 250);
    el.querySelector('[data-k]').textContent = k + 1;
  };
  const flip = () => { flipped = !flipped; f.classList.toggle('flip', flipped); if (flipped) g.hidden = false; };
  const grade = v => { if (!flipped) return; const it = queue[k]; rateCard(deck, it.id, v); res[v]++; if (v === 0) queue.push(it); el.querySelector('[data-s]').textContent = res[2]; k++; stopSpeak(); draw(); };
  f.addEventListener('click', flip);
  g.addEventListener('click', e => { const b = e.target.closest('[data-gr]'); if (b) grade(+b.dataset.gr); });
  el.addEventListener('click', e => { if (e.target.closest('[data-a=say]')) { const it = queue[k]; it && speak(it.say); } });
  const key = e => { if (e.target.closest('input,textarea')) return; if (e.code === 'Space') { e.preventDefault(); flip(); } if (['1', '2', '3'].includes(e.key)) grade(+e.key - 1); };
  document.addEventListener('keydown', key);
  if (!queue.length) { el.querySelector('.wrap').innerHTML = '<h2>Aucune carte dans cette sélection.</h2><a class="btn" href="#/cartes">Retour</a>'; return; }
  draw();
  return () => { document.removeEventListener('keydown', key); stopSpeak(); };
}
