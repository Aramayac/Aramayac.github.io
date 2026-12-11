// Chronomètre d'étude, minuteur Pomodoro, pauses guidées et rappels de test.
import {state, save, addTime, timeToday, LESSONS, dueRecalls} from './store.js';
import {h, esc, mmss, hms, modal, toast, I} from './ui.js';

const T = {running: true, idle: 0, pomo: null, lastTick: Date.now(), studied: []};
let el;

export function initTimer(node) {
  el = node;
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(e => addEventListener(e, () => { T.idle = 0; if (T.autoPaused) { T.autoPaused = false; T.running = true; render(); } }, {passive: true}));
  document.addEventListener('visibilitychange', () => { T.lastTick = Date.now(); });
  setInterval(tick, 1000);
  el.addEventListener('click', openPanel);
  render();
}

function tick() {
  const now = Date.now(); const dt = Math.min(5, Math.round((now - T.lastTick) / 1000)); T.lastTick = now;
  if (document.hidden) return;
  T.idle += dt;
  if (T.running && T.idle > 300 && !T.pomo) { T.running = false; T.autoPaused = true; toast('Chrono en pause : aucune activité depuis 5 minutes.'); }
  if (T.running) addTime(dt);
  if (T.pomo) {
    T.pomo.left -= dt;
    if (T.pomo.left <= 0) {
      if (T.pomo.phase === 'work') { startBreak(); }
      else { endBreak(); }
    }
  }
  render();
}

function render() {
  if (!el) return;
  const p = T.pomo;
  el.className = 'clock' + (T.running ? '' : ' paused') + (p ? ' pomo' : '');
  el.innerHTML = p
    ? `<span class="dot"></span><span class="lbl">${p.phase === 'work' ? 'Focus' : 'Pause'}</span><b>${mmss(p.left)}</b>`
    : `<span class="dot"></span><span class="lbl">Aujourd'hui</span><b>${fmt(timeToday())}</b>`;
  el.title = 'Temps d\'étude et minuteur';
}
const fmt = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`; };

export function noteStudied(id) { if (!T.studied.includes(id)) T.studied.push(id); }

function openPanel() {
  const s = state.settings;
  const box = h(`<div>
    <p class="kicker">Temps d'étude</p>
    <h2 class="mt1">${fmt(timeToday())} <span class="muted" style="font-size:.5em">aujourd'hui</span></h2>
    <div class="row mt2">
      <button class="btn ${T.running ? 'ghost' : ''}" data-a="toggle">${T.running ? I.pause + ' Mettre en pause' : I.play + ' Reprendre'}</button>
    </div>
    <hr class="hr">
    <p class="kicker">Minuteur Pomodoro</p>
    <p class="muted">Une période de concentration, puis une pause guidée, puis un test de rappel rapide sur ce que vous venez d'étudier.</p>
    <div class="row">
      <div class="field" style="width:140px"><label>Concentration (min)</label><input class="input" type="number" min="5" max="90" value="${s.pomoWork}" data-k="pomoWork"></div>
      <div class="field" style="width:140px"><label>Pause (min)</label><input class="input" type="number" min="1" max="30" value="${s.pomoBreak}" data-k="pomoBreak"></div>
    </div>
    <div class="row">
      ${T.pomo ? `<button class="btn orange" data-a="stop">${I.stop} Arrêter le minuteur (${mmss(T.pomo.left)})</button>` : `<button class="btn orange" data-a="start">${I.timer} Lancer ${s.pomoWork} min de concentration</button>`}
      <button class="btn ghost" data-a="breaknow">Faire une pause maintenant</button>
    </div>
  </div>`);
  const m = modal(box, {sm: true});
  box.querySelectorAll('input[data-k]').forEach(i => i.addEventListener('change', () => { s[i.dataset.k] = Math.max(1, +i.value || 1); save(); }));
  box.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'toggle') { T.running = !T.running; T.autoPaused = false; }
    if (a === 'start') { T.pomo = {phase: 'work', left: s.pomoWork * 60}; T.running = true; T.studied = []; toast(`Concentration : ${s.pomoWork} minutes. Le chrono tourne.`); }
    if (a === 'stop') { T.pomo = null; }
    if (a === 'breaknow') { m.close(); startBreak(); return; }
    m.close(); render();
  });
}

function beep() {
  try { const ctx = new (window.AudioContext || window.webkitAudioContext)(); const o = ctx.createOscillator(), g = ctx.createGain(); o.connect(g); g.connect(ctx.destination); o.frequency.value = 660; g.gain.setValueAtTime(.12, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .8); o.start(); o.stop(ctx.currentTime + .8); } catch (e) {}
}

let ov = null, stopBreath = null;
function startBreak() {
  beep();
  T.pomo = {phase: 'break', left: state.settings.pomoBreak * 60};
  T.running = false;
  ov = h(`<div class="breakov"><div>
    <p class="kicker" style="color:#fff">Pause</p>
    <h1 class="display" style="font-size:clamp(56px,9vw,120px)">Respirez.</h1>
    <p class="lead" style="color:#fff;margin:10px auto">Levez-vous, buvez de l'eau, regardez au loin. Suivez le cercle : 5 secondes pour inspirer, 5 pour expirer.</p>
    <div class="bslot"></div>
    <p class="num" style="font-size:42px" data-left></p>
    <div class="row" style="justify-content:center"><button class="btn" data-a="end">Terminer la pause</button><button class="btn ghost" data-a="skip">Ignorer</button></div>
  </div></div>`);
  ov.querySelector('.bslot').append(breathing({mode: 'coherence'}).el);
  document.body.append(ov);
  const upd = setInterval(() => { if (!ov || !T.pomo) return clearInterval(upd); const l = ov.querySelector('[data-left]'); if (l) l.textContent = mmss(T.pomo.left); }, 500);
  ov.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'end') endBreak(); if (a === 'skip') { closeOv(); T.pomo = null; T.running = true; render(); } });
}
function closeOv() { if (ov) { ov.dispatchEvent(new Event('destroy')); ov.remove(); ov = null; } }
function endBreak() {
  closeOv(); beep(); T.pomo = null; T.running = true; render();
  const ids = [...new Set([...T.studied, ...dueRecalls().map(r => r.id)])].slice(0, 4);
  const box = h(`<div><p class="kicker">Test de rappel</p><h2 class="mt1">Qu'avez-vous retenu ?</h2>
    <p class="muted">Quelques questions rapides sur ${ids.length ? 'ce que vous venez d\'étudier' : 'l\'ensemble du mémoire'}. Le rappel juste après une pause fixe la mémoire.</p>
    <div class="row mt2"><a class="btn orange" href="#/qcm?recall=${ids.join(',')}&n=6">Lancer 6 questions</a><button class="btn ghost" data-a="no">Plus tard</button>
    <button class="btn ghost" data-a="again">Nouveau cycle de ${state.settings.pomoWork} min</button></div></div>`);
  const m = modal(box, {sm: true});
  box.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'again') { T.pomo = {phase: 'work', left: state.settings.pomoWork * 60}; T.studied = []; } if (a || e.target.closest('a')) m.close(); render(); });
}

// Composant de respiration guidée : coherence (5/5) ou carree (4/4/4/4).
export function breathing({mode = 'coherence'} = {}) {
  const el = h(`<div class="breath"><div class="circle"><span>Prêt</span></div><p class="muted mt2" data-c></p></div>`);
  const c = el.querySelector('.circle'), lab = c.querySelector('span'), cnt = el.querySelector('[data-c]');
  const steps = mode === 'carree' ? [['Inspirez', 4, 1], ['Bloquez', 4, 1], ['Expirez', 4, .55], ['Bloquez', 4, .55]] : [['Inspirez', 5, 1], ['Expirez', 5, .55]];
  let i = 0, cycles = 0, alive = true, t;
  const run = () => {
    if (!alive || !el.isConnected && cycles > 0) return;
    const [w, d, sc] = steps[i];
    lab.textContent = w; c.style.transition = `transform ${d}s ease-in-out`; c.style.transform = `scale(${sc})`;
    i = (i + 1) % steps.length; if (i === 0) { cycles++; cnt.textContent = `${cycles} cycle${cycles > 1 ? 's' : ''}`; }
    t = setTimeout(run, d * 1000);
  };
  setTimeout(run, 400);
  return {el, stop: () => { alive = false; clearTimeout(t); }};
}
