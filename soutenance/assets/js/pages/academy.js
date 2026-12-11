import {ports, protos, normes, outils, commandes, sigles, chiffres} from '../../data/glossary.js';
import {h, esc, norm, I} from '../ui.js';
import {speak, canSpeak} from '../speech.js';
import QA from '../../data/qa.js';

const TABS = [
  ['ports', 'Ports', ports.length], ['protos', 'Protocoles sans port', protos.length], ['normes', 'Normes et référentiels', normes.length],
  ['outils', 'Outils', outils.length], ['commandes', 'Commandes et preuves', commandes.length], ['sigles', 'Sigles', sigles.length], ['chiffres', 'Chiffres clés', chiffres.length]
];
const ST = {ouvert: 'Ouvert depuis Internet', filtre: 'Filtré (testé)', interne: 'Interne seulement', detection: 'Vu par la détection', info: 'À connaître'};

export function render(root, _, params) {
  let tab = params.t || 'ports', q = '', filt = '';
  const el = h(`<div class="fade">
    <section class="pagehead"><div class="wrap"><span class="kicker">03 · Académie</span><h1>Protocoles, ports, normes, outils.</h1>
      <p class="lead">Tout le vocabulaire technique du mémoire. Pour chaque élément : une image simple pour comprendre, puis exactement ce qu'il fait dans votre infrastructure.</p>
      <div class="chips mt2" data-tabs>${TABS.map(([k, t, n]) => `<button class="chip" data-t="${k}">${t} <span class="n">${n}</span></button>`).join('')}</div>
    </div></section>
    <section class="sec"><div class="wrap">
      <div class="row sb"><div class="search field" style="flex:1;min-width:240px;max-width:460px;margin:0">${I.search}<input class="input" placeholder="Rechercher (ex. 445, Kerberos, VRFY)" data-q></div>
      <div class="row" data-act></div></div>
      <div class="chips mt2" data-filt></div>
      <div class="mt2" data-list></div>
    </div></section></div>`);
  root.append(el);
  const list = el.querySelector('[data-list]'), act = el.querySelector('[data-act]'), fl = el.querySelector('[data-filt]');
  const match = s => !q || norm(s).includes(norm(q));
  const draw = () => {
    el.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    act.innerHTML = {ports: `<a class="btn sm" href="#/jeux/ports">Jouer au mémo des ports</a><a class="btn ghost sm" href="#/cartes?deck=ports">Réviser en cartes</a>`, sigles: `<a class="btn sm" href="#/cartes?deck=sigles">Réviser en cartes</a><a class="btn ghost sm" href="#/qcm?src=sigles">QCM sigles</a>`, chiffres: `<a class="btn sm" href="#/jeux/chiffres">Chiffres éclairs</a><a class="btn ghost sm" href="#/cartes?deck=chiffres">Réviser en cartes</a>`, normes: `<a class="btn ghost sm" href="#/qcm?src=normes">QCM normes</a>`, commandes: `<a class="btn ghost sm" href="#/qcm?src=commandes">QCM commandes</a>`}[tab] || '';
    fl.innerHTML = tab === 'ports' ? ['', 'ouvert', 'filtre', 'interne', 'detection'].map(k => `<button class="chip ${filt === k ? 'on' : ''}" data-f="${k}">${k ? `<span class="tag ${k}" style="padding:1px 6px">${ST[k]}</span>` : 'Tous les ports'}</button>`).join('') : '';
    let html = '';
    if (tab === 'ports') html = `<div class="grid g3">${ports.filter(p => (!filt || p.st === filt) && match(p.p + ' ' + p.s + ' ' + p.role + ' ' + p.mem)).map(p => `
      <div class="card"><div class="row sb"><span class="num" style="font-size:44px;line-height:1">${esc(p.p)}</span><span class="tag ${p.st}">${ST[p.st]}</span></div>
      <h3 class="mt1" style="margin-bottom:.1em">${esc(p.s)}</h3><span class="muted" style="font-size:13px">${esc(p.tr)}</span>
      <p class="mt1"><i>${esc(p.img)}</i></p><p>${esc(p.role)}</p><p style="color:var(--fg)"><b>Dans le mémoire.</b> ${esc(p.mem)}</p>
      ${canSpeak ? `<button class="btn xs ghost" data-say="Port ${esc(p.p)}, ${esc(p.s)}. ${esc(p.role)}">${I.vol} Écouter</button>` : ''}</div>`).join('')}</div>`;
    if (tab === 'protos') html = `<div class="grid g3">${protos.filter(p => match(p.n + p.role + p.mem)).map(p => `<div class="card"><span class="no">${esc(p.num)}</span><h3>${esc(p.n)}</h3><p>${esc(p.role)}</p><p style="color:var(--fg)"><b>Dans le mémoire.</b> ${esc(p.mem)}</p></div>`).join('')}</div>`;
    if (tab === 'normes') html = `<div class="tblwrap"><table class="tbl"><thead><tr><th>Référence</th><th>Ce qu'elle définit</th><th>Dans le mémoire</th></tr></thead><tbody>${normes.filter(n => match(n.n + n.d + n.mem)).map(n => `<tr><td><b>${esc(n.n)}</b></td><td>${esc(n.d)}</td><td>${esc(n.mem)}</td></tr>`).join('')}</tbody></table></div>`;
    if (tab === 'outils') html = `<div class="grid g3">${outils.filter(o => match(o.n + o.d + o.mem + o.cat)).map(o => `<div class="card"><span class="no">${esc(o.cat.toUpperCase())}</span><h3>${esc(o.n)}</h3><p>${esc(o.d)}</p><p style="color:var(--fg)"><b>Dans le mémoire.</b> ${esc(o.mem)}</p></div>`).join('')}</div>`;
    if (tab === 'commandes') html = `<div class="grid g2">${commandes.filter(c => match(c.c + c.d + c.r)).map(c => `<div class="card"><code class="mono" style="font-size:16px;font-weight:700;background:var(--bg-2);padding:6px 10px;display:inline-block">${esc(c.c)}</code><p class="mt1">${esc(c.d)}</p><p style="color:var(--fg)"><b>Ce qu'elle a prouvé.</b> ${esc(c.r)}</p></div>`).join('')}</div>`;
    if (tab === 'sigles') html = `<div class="tblwrap"><table class="tbl"><thead><tr><th>Sigle</th><th>Forme développée</th><th>En clair</th></tr></thead><tbody>${sigles.filter(s => match(s.s + ' ' + s.f + ' ' + s.d)).map(s => `<tr><td><b class="num" style="font-size:20px">${esc(s.s)}</b></td><td>${esc(s.f)}</td><td>${esc(s.d)}</td></tr>`).join('')}</tbody></table></div>`;
    if (tab === 'chiffres') {
      const sheet = QA.parts[0].secs[1].items;
      html = `<div class="grid g4">${chiffres.filter(c => match(c.v + c.q + c.ref)).map(c => `<div class="card"><span class="num o" style="font-size:36px;line-height:1">${esc(c.v)}</span><p class="mt1">${esc(c.q)}</p><span class="tag">${esc(c.ref)}</span></div>`).join('')}</div>
      <div class="card mt3"><span class="kicker">Fiche des chiffres clés (questions-réponses)</span><ul class="keys mt1">${sheet.map(s => `<li>${esc(s.replace(/^- /, ''))}</li>`).join('')}</ul></div>`;
    }
    list.innerHTML = html || '<p class="muted">Aucun résultat.</p>';
  };
  el.querySelector('[data-tabs]').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; filt = ''; draw(); } });
  fl.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filt = b.dataset.f; draw(); } });
  el.querySelector('[data-q]').addEventListener('input', e => { q = e.target.value; draw(); });
  list.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say); });
  draw();
}
