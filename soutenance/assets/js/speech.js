// Voix : reconnaissance vocale (Chrome, Edge), synthèse vocale, enregistrement et mesures d'élocution.
import {remplissage} from '../data/coach.js';
import {norm} from './ui.js';
import {state} from './store.js';

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = !!SR;
export const canSpeak = 'speechSynthesis' in window;
export const canRecord = !!(navigator.mediaDevices && window.MediaRecorder);

let frVoice = null;
function pickVoice() { if (!canSpeak) return; const v = speechSynthesis.getVoices(); frVoice = v.find(x => /fr[-_]FR/i.test(x.lang) && /google|natural|online/i.test(x.name)) || v.find(x => /^fr/i.test(x.lang)) || null; }
if (canSpeak) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

export function speak(text, {rate = 1, onend} = {}) {
  if (!canSpeak || !state.settings.voice) { onend && onend(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'fr-FR'; u.rate = rate; if (frVoice) u.voice = frVoice;
  u.onend = () => onend && onend(); u.onerror = () => onend && onend();
  speechSynthesis.speak(u);
}
export const stopSpeak = () => canSpeak && speechSynthesis.cancel();

// Session d'écoute : renvoie le texte final et intermédiaire, mesure le volume et les silences.
export function listen({onText, onLevel} = {}) {
  const S = {final: '', interim: '', start: performance.now(), pauses: 0, longest: 0, chunks: [], blob: null, levels: [], stopped: false};
  let rec = null, stream = null, ctx = null, mr = null, raf = null, silentSince = null;
  const p = (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}});
      if (canRecord) { mr = new MediaRecorder(stream); mr.ondataavailable = e => e.data.size && S.chunks.push(e.data); mr.start(500); }
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser(); an.fftSize = 1024; src.connect(an);
      const buf = new Float32Array(an.fftSize);
      const loop = () => {
        an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; const rms = Math.sqrt(s / buf.length);
        const lvl = Math.min(1, rms * 9); S.levels.push(lvl); onLevel && onLevel(lvl);
        const now = performance.now();
        if (lvl < 0.04) { if (silentSince == null) silentSince = now; }
        else if (silentSince != null) { const d = (now - silentSince) / 1000; if (d > 0.9 && now - S.start > 1500) S.pauses++; S.longest = Math.max(S.longest, d); silentSince = null; }
        raf = requestAnimationFrame(loop);
      };
      loop();
    } catch (e) { S.err = 'micro'; }
    if (SR) {
      rec = new SR(); rec.lang = 'fr-FR'; rec.continuous = true; rec.interimResults = true;
      rec.onresult = e => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) S.final += r[0].transcript + ' '; else interim += r[0].transcript; }
        S.interim = interim; onText && onText(S.final + interim);
      };
      rec.onend = () => { if (!S.stopped) { try { rec.start(); } catch (e) {} } };
      rec.onerror = ev => { if (ev.error === 'not-allowed') S.err = 'micro'; };
      try { rec.start(); } catch (e) {}
    }
  })();
  S.stop = async () => {
    S.stopped = true; await p;
    try { rec && rec.stop(); } catch (e) {}
    cancelAnimationFrame(raf);
    const done = new Promise(r => { if (mr && mr.state !== 'inactive') { mr.onstop = r; mr.stop(); } else r(); });
    await done;
    stream && stream.getTracks().forEach(t => t.stop());
    ctx && ctx.close();
    S.dur = (performance.now() - S.start) / 1000;
    if (S.chunks.length) S.blob = new Blob(S.chunks, {type: S.chunks[0].type || 'audio/webm'});
    S.text = (S.final + ' ' + S.interim).trim();
    return S;
  };
  return S;
}

// Mesures d'élocution à partir du texte reconnu et de la durée.
export function analyze(text, dur, ref = '') {
  const words = (text.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) || []);
  const n = words.length, wpm = dur > 2 ? Math.round(n / (dur / 60)) : 0;
  const t = ' ' + norm(text) + ' ';
  const fillers = {}; let fill = 0;
  for (const f of remplissage) { const re = new RegExp(`\\s${norm(f)}\\s`, 'g'); const c = (t.match(re) || []).length; if (c) { fillers[f] = c; fill += c; } }
  let cov = null, missing = [];
  if (ref) { const k = keywords(ref); const said = new Set(tokens(text)); const hit = k.filter(w => said.has(w)); cov = k.length ? Math.round(hit.length / k.length * 100) : null; missing = k.filter(w => !said.has(w)); }
  const je = (t.match(/\s(je|j|moi|mon|ma|mes)(?=\s)/g) || []).length;
  return {n, wpm, fill, fillers, cov, missing, je};
}

const STOP = new Set('le la les un une des du de d l et ou a au aux en dans sur pour par avec sans ce cet cette ces qui que quoi dont ou est sont etre ete fait faire il elle ils elles on nous vous je tu me te se mon ma mes ton ta tes son sa ses leur leurs notre nos votre vos y ne pas plus moins tres tout tous toute toutes si mais donc car ni or comme puis alors ainsi aussi bien deja encore entre vers chez apres avant depuis pendant sous lors cela ca ceci celui celle ceux celles meme autre autres chaque quand comment pourquoi peut peuvent doit doivent etait avait avons avez ont ai as sera seront voici voila c s n m j qu lui eux'.split(' '));
export const tokens = s => norm(s).split(/[^a-z0-9.]+/).map(w => w.replace(/^\.+|\.+$/g, '')).filter(w => w && !STOP.has(w));
export function keywords(s) {
  const seen = new Set(), out = [];
  for (const w of tokens(s)) { if ((w.length > 3 || /\d/.test(w)) && !seen.has(w)) { seen.add(w); out.push(w); } }
  return out;
}
