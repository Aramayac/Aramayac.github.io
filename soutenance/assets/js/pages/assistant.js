import {state} from '../store.js';
import {h, esc, md, I, toast} from '../ui.js';
import {hasAI, search, ask, systemPrompt, contextBlock, highlight, settingsPanel, loadKB, engineLabel} from '../ai.js';
import {speak, stopSpeak, canSpeak, listen, canListen} from '../speech.js';

const SUGG = [
  'Pourquoi des commutateurs dédiés plutôt que des VLAN pour le LAN Admin ?', 'Explique la différence entre CARP, pfsync et XMLRPC.',
  'Que prouve la Figure 2.23 ?', 'Pourquoi la bascule ne dure-t-elle pas zéro seconde ?', 'Qu\'est-ce que l\'angle mort du NAT ?',
  'Pourquoi 454 est-il devenu 554 ?', 'Quelles sont les limites de mon travail ?', 'Le jury me demande le taux de faux positifs : que répondre ?',
  'Explique le découpage en /26 comme à un enfant.', 'Pourquoi Active Directory alors que le projet est open-source ?'
];

export function render(root, _, params) {
  let level = 'tech'; const conv = [];
  const el = h(`<div class="fade">
    <section class="pagehead"><div class="wrap"><span class="kicker">09 · Assistant IA</span><h1>Demandez à votre mémoire.</h1>
      <p class="lead">Chaque réponse est construite à partir des passages de vos documents (mémoire, 380 questions-réponses, dictionnaire, guide, analyse critique, script), cités entre crochets. Si l'information n'y est pas, l'assistant le dit.</p>
      <div class="row mt2" data-status></div></div></section>
    <section class="sec"><div class="wrap" style="max-width:920px">
      <div class="row sb"><div class="lvls" data-lv><button data-l="simple">Simple<small>sans connaissances</small></button><button data-l="tech">Technique<small>vocabulaire exact</small></button><button data-l="ing">Ingénieur<small>preuves et limites</small></button></div>
      <button class="btn ghost sm" data-a="clear">Nouvelle conversation</button></div>
      <div class="chips mt2" data-sugg>${SUGG.map(s => `<button class="chip">${esc(s)}</button>`).join('')}</div>
      <div class="chat mt3" data-chat></div>
      <div class="composer mt2"><textarea rows="1" placeholder="Posez votre question (Entrée pour envoyer, Maj+Entrée pour aller à la ligne)" data-in></textarea>
        ${canListen ? `<button class="iconbtn" data-a="mic" title="Dicter">${I.mic}</button>` : ''}<button class="btn" data-a="send">${I.send}</button></div>
    </div></section></div>`);
  root.append(el);
  const chat = el.querySelector('[data-chat]'), inp = el.querySelector('[data-in]');
  const status = () => {
    el.querySelector('[data-status]').innerHTML = hasAI()
      ? `<span class="tag" style="color:var(--green)">IA libre active · ${esc(engineLabel())}</span><button class="btn ghost sm" data-a="set">${I.spark} Réglages de l'IA</button>`
      : `<span class="tag">Recherche dans vos documents (sans modèle)</span><button class="btn sm" data-a="set">${I.spark} Activer l'IA libre, sans clé</button>`;
  };
  status();
  const syncLv = () => el.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', b.dataset.l === level)); syncLv();
  loadKB();

  const add = (who, html) => { const m = h(`<div class="msg ${who === 'me' ? 'me' : ''}">${html}</div>`); chat.append(m); m.scrollIntoView({block: 'end', behavior: 'smooth'}); return m; };
  const send = async (q) => {
    q = (q || inp.value).trim(); if (!q) return; inp.value = ''; inp.style.height = '';
    add('me', esc(q));
    const prevQ = conv.filter(c => c.role === 'user').slice(-1)[0]?.content || '';
    const ctx = await search(q + ' ' + (q.length < 60 ? prevQ.replace(/^[\s\S]*QUESTION : /, '') : ''), 5);
    const srcHTML = ctx.length ? `<div class="src"><b>Sources :</b> ${ctx.map((c, i) => `[${i + 1}] ${esc(c.src)} · ${esc(c.ref)}`).join(' · ')}</div>` : '';
    if (!hasAI()) {
      add('ai', ctx.length ? `<p><b>Passages de vos documents qui répondent à la question :</b></p>${ctx.map((c, i) => `<div class="extract"><b>[${i + 1}] ${esc(c.src)} · ${esc(c.ref)}</b><br>${highlight(c.t, q)}</div>`).join('')}<p class="muted" style="font-size:13px">Pour une réponse rédigée et adaptée à votre niveau, activez l'IA libre (bouton en haut) : gratuite, sans clé, open source.</p>`
        : '<p>Je ne trouve rien sur ce point dans vos documents. Essayez avec d\'autres mots (par exemple un sigle, un numéro de figure ou de port).</p>');
      return;
    }
    const m = add('ai', '<p class="pulse">Lecture de vos documents, puis rédaction (le premier message peut prendre un peu plus de temps, le temps de charger le modèle)…</p>');
    const user = `EXTRAITS :\n${contextBlock(ctx)}\n\nQUESTION : ${q}`;
    const msgs = [...conv.slice(-4), {role: 'user', content: user}];
    try {
      const out = await ask({system: systemPrompt(level), messages: msgs, onDelta: t => { m.innerHTML = md(t); m.scrollIntoView({block: 'end'}); }});
      m.innerHTML = md(out) + srcHTML + (canSpeak ? `<div class="row mt1"><button class="btn ghost xs" data-say>${I.vol} Écouter</button></div>` : '');
      m.querySelector('[data-say]')?.addEventListener('click', () => speak(out.replace(/\[\d+\]/g, '').replace(/[*#`]/g, '')));
      conv.push({role: 'user', content: `QUESTION : ${q}`}, {role: 'assistant', content: out});
    } catch (err) {
      m.innerHTML = `<p>${esc(err.message === 'noai' ? 'Activez l\'IA dans les réglages.' : err.message)}</p><p class="muted">En attendant, voici les passages trouvés :</p>${ctx.map((c, i) => `<div class="extract"><b>[${i + 1}] ${esc(c.src)} · ${esc(c.ref)}</b><br>${highlight(c.t, q)}</div>`).join('')}`;
    }
  };
  let S = null;
  el.addEventListener('click', async e => {
    const a = e.target.closest('[data-a]')?.dataset.a; const l = e.target.closest('[data-l]'); const sg = e.target.closest('[data-sugg] .chip');
    if (l) { level = l.dataset.l; syncLv(); }
    if (sg) send(sg.textContent);
    if (a === 'send') send();
    if (a === 'set') settingsPanel(status);
    if (a === 'clear') { conv.length = 0; chat.innerHTML = ''; stopSpeak(); }
    if (a === 'mic') { const b = e.target.closest('[data-a]'); if (!S) { b.style.background = 'var(--orange)'; S = listen({onText: t => inp.value = t, mode: 'transcribe'}); } else { const r = await S.stop(); S = null; b.style.background = ''; inp.value = r.text; inp.focus(); } }
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  inp.addEventListener('input', () => { inp.style.height = 'auto'; inp.style.height = Math.min(200, inp.scrollHeight) + 'px'; });
  if (params.q) setTimeout(() => send(params.q), 200);
  return () => { stopSpeak(); if (S) S.stop(); };
}
