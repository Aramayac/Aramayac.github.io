// Routeur et coque de l'application.
import {state, save} from './store.js';
import {$, I, esc} from './ui.js';
import {initTimer} from './timer.js';

export const NAV = [
  ['apprendre', 'Apprendre'], ['labo', 'Labo'], ['academie', 'Académie'], ['qcm', 'QCM'], ['cartes', 'Cartes'],
  ['jeux', 'Jeux'], ['jury', 'Jury'], ['oral', 'Oral'], ['ia', 'IA'], ['progres', 'Progrès']
];
const PAGES = {
  '': () => import('./pages/home.js'), apprendre: () => import('./pages/learn.js'), labo: () => import('./pages/lab.js'),
  academie: () => import('./pages/academy.js'), qcm: () => import('./pages/qcm.js'), cartes: () => import('./pages/cards.js'),
  jeux: () => import('./pages/games.js'), jury: () => import('./pages/jury.js'), oral: () => import('./pages/oral.js'),
  ia: () => import('./pages/assistant.js'), progres: () => import('./pages/progress.js')
};

const nav = $('#nav'), mnav = $('#mnav'), main = $('#main');
nav.innerHTML = NAV.map(([k, t]) => `<a href="#/${k}" data-k="${k}">${t}</a>`).join('');
mnav.innerHTML = `<a href="#/"><i>00</i>Accueil</a>` + NAV.map(([k, t], i) => `<a href="#/${k}"><i>${String(i + 1).padStart(2, '0')}</i>${t}</a>`).join('');
$('#menubtn').innerHTML = I.menu;
$('#menubtn').addEventListener('click', () => { const o = mnav.classList.toggle('open'); $('#menubtn').setAttribute('aria-expanded', o); $('#menubtn').innerHTML = o ? I.x : I.menu; });
mnav.addEventListener('click', e => { if (e.target.closest('a')) { mnav.classList.remove('open'); $('#menubtn').innerHTML = I.menu; } });

// thème
const themeBtn = $('#theme');
const applyTheme = () => {
  const t = state.settings.theme; const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'; themeBtn.innerHTML = dark ? I.sun : I.moon;
};
themeBtn.addEventListener('click', () => { state.settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); });
applyTheme();

initTimer($('#clock'));

let cleanup = null, seq = 0;
async function route() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  const parts = path.split('/').filter(Boolean);
  const key = parts[0] || '';
  const params = Object.fromEntries(new URLSearchParams(qs || ''));
  nav.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.k === key));
  const load = PAGES[key] || PAGES[''];
  const my = ++seq;
  try { cleanup && cleanup(); } catch (e) {}
  cleanup = null;
  let mod;
  try { mod = await load(); } catch (e) { main.innerHTML = `<div class="wrap sec"><h2>Erreur de chargement</h2><p>${esc(e.message)}</p></div>`; console.error(e); return; }
  if (my !== seq) return;
  main.innerHTML = '';
  window.scrollTo(0, 0);
  try { cleanup = await mod.render(main, parts.slice(1), params) || null; }
  catch (e) { console.error(e); main.innerHTML = `<div class="wrap sec"><h2>Oups</h2><p>${esc(e.message)}</p></div>`; }
  document.title = (main.querySelector('h1')?.textContent?.trim() || 'Accueil') + ' · Soutenance ARAMA';
}
addEventListener('hashchange', route);
// un lien vers la page courante relance la page (ex. « Nouveau QCM » depuis les résultats)
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); } });
route();

// Mise à jour automatique : dès qu'une nouvelle version du site est installée, la page se recharge une fois.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const had = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).then(reg => { reg.update(); setInterval(() => reg.update(), 30 * 60e3); }).catch(() => {});
}
import('./version.js').then(v => { const f = document.querySelector('.foot .wrap'); if (f) f.insertAdjacentHTML('beforeend', `<span>Version du ${v.BUILT}</span>`); }).catch(() => {});
