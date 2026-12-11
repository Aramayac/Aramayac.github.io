// Petits outils d'interface partagés.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const pick = (a, n) => shuffle(a).slice(0, n);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ');
export const mmss = t => { t = Math.max(0, Math.round(t)); const m = Math.floor(t / 60), s = t % 60; return `${m}:${String(s).padStart(2, '0')}`; };
export const hms = t => { t = Math.max(0, Math.round(t)); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60); return h ? `${h} h ${String(m).padStart(2, '0')}` : `${m} min`; };
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

export function toast(msg, ms = 2600) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = h(`<div class="toast" role="status">${esc(msg)}</div>`);
  document.body.append(t); setTimeout(() => t.remove(), ms);
}

export function modal(inner, {sm = false, onClose} = {}) {
  const m = h(`<div class="modal" role="dialog" aria-modal="true"><div class="box ${sm ? 'sm' : ''}"><button class="iconbtn x" aria-label="Fermer">${I.x}</button><div class="mc"></div></div></div>`);
  const c = m.querySelector('.mc');
  if (typeof inner === 'string') c.innerHTML = inner; else c.append(inner);
  const close = () => { m.remove(); document.removeEventListener('keydown', k); onClose && onClose(); };
  const k = e => { if (e.key === 'Escape') close(); };
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('.x')) close(); });
  document.addEventListener('keydown', k);
  document.body.append(m);
  return {el: m, close, body: c};
}

export function figModal(f) {
  modal(`<p class="kicker">Figure ${esc(f.id)}</p><h3 class="mt1">${esc(f.cap)}</h3><img src="${esc(f.src)}" alt="${esc(f.cap)}" loading="lazy" class="mt2">`);
}

// Petit rendu Markdown sûr (gras, italique, listes, paragraphes, code).
export function md(t) {
  const lines = esc(t).split(/\n/);
  let out = '', ul = false;
  for (let L of lines) {
    L = L.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code class="mono">$1</code>').replace(/\[(\d+)\]/g, '<sup class="c">[$1]</sup>');
    if (/^\s*[-•]\s+/.test(L)) { if (!ul) { out += '<ul>'; ul = true; } out += `<li>${L.replace(/^\s*[-•]\s+/, '')}</li>`; continue; }
    if (ul) { out += '</ul>'; ul = false; }
    if (/^#{1,4}\s/.test(L)) out += `<p><b>${L.replace(/^#+\s/, '')}</b></p>`;
    else if (L.trim()) out += `<p>${L}</p>`;
  }
  if (ul) out += '</ul>';
  return out;
}

// Rendu des réponses de la banque Q&R (lignes, puces, indices entre parenthèses).
export function answerHTML(lines) {
  let out = '', ul = false;
  for (const L of lines) {
    if (L.startsWith('- ')) { if (!ul) { out += '<ul>'; ul = true; } out += `<li>${esc(L.slice(2))}</li>`; continue; }
    if (ul) { out += '</ul>'; ul = false; }
    if (/^\(.*\)$/.test(L.trim())) out += `<p class="muted"><i>${esc(L)}</i></p>`;
    else out += `<p>${esc(L)}</p>`;
  }
  if (ul) out += '</ul>';
  return `<div class="answer">${out}</div>`;
}

export const LV = {B: 'Base', M: 'Mémoire', J: 'Jury'};

// Icônes (traits simples, 24 px).
const sv = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
export const I = {
  x: sv('<path d="M18 6 6 18M6 6l12 12"/>'),
  menu: sv('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  moon: sv('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
  sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  play: sv('<path d="M7 4v16l13-8z"/>'),
  pause: sv('<path d="M7 4h4v16H7zM13 4h4v16h-4z"/>'),
  stop: sv('<rect x="6" y="6" width="12" height="12"/>'),
  mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  vol: sv('<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'),
  arrow: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  back: sv('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  check: sv('<path d="M4 12l5 5L20 6"/>'),
  search: sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
  spark: sv('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'),
  timer: sv('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>'),
  eye: sv('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
  redo: sv('<path d="M20 11A8 8 0 1 0 18 17M20 4v7h-7"/>'),
  full: sv('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
  send: sv('<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>'),
  key: sv('<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 21 2M17 6l3 3M15 8l2 2"/>')
};
