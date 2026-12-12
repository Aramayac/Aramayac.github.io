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

// Mode du micro. Sur téléphone (Android surtout), Chrome ne donne le micro qu'à une seule fonction :
// reconnaissance vocale OU enregistrement, jamais les deux en même temps.
export const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
export const MIC_MODES = {auto: 'Automatique', transcribe: 'Transcription (mesures, sans réécoute)', record: 'Enregistrement (réécoute, sans transcription)', both: 'Les deux (ordinateur uniquement)'};
export function micMode() {
  const m = state.settings.micMode || 'auto';
  if (m === 'transcribe' && !SR) return 'record';
  if (m !== 'auto') return m;
  if (!SR) return 'record';
  return isMobile ? 'transcribe' : 'both';
}
const nrm = s => norm(s).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
function merge(a, b) {
  a = (a || '').trim(); b = (b || '').trim();
  if (!a) return b; if (!b) return a;
  const na = nrm(a), nb = nrm(b);
  if (nb.startsWith(na)) return b;          // Android renvoie parfois tout le texte depuis le début
  if (na.endsWith(nb) || na.includes(nb)) return a;
  return a + ' ' + b;
}

// Session d'écoute : texte reconnu, volume, silences et enregistrement selon le mode.
export function listen({onText, onLevel, mode: force} = {}) {
  const mode = force && (force !== 'transcribe' || SR) ? force : micMode();
  const S = {mode, final: '', interim: '', start: performance.now(), pauses: 0, longest: 0, chunks: [], blob: null, levels: [], stopped: false, netErr: 0};
  let rec = null, stream = null, ctx = null, mr = null, raf = null, silentSince = null, session = '', endWait = null, restartT = null;
  const useSR = SR && (mode === 'transcribe' || mode === 'both');
  const useMic = mode === 'record' || mode === 'both';
  const push = () => onText && onText(merge(S.final, session) + (S.interim ? ' ' + S.interim : ''));
  const startSR = () => {
    rec = new SR(); rec.lang = 'fr-FR'; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    session = '';
    rec.onresult = e => {
      let fin = '', interim = '';
      for (let i = 0; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) fin = merge(fin, r[0].transcript); else interim = r[0].transcript; }
      session = fin; S.interim = interim; push();
    };
    if (!useMic) {
      // pas d'accès direct au micro : on déduit l'activité de la voix des événements de reconnaissance
      rec.onspeechstart = () => { if (silentSince != null) { const d = (performance.now() - silentSince) / 1000; if (d > 0.9 && performance.now() - S.start > 1500) S.pauses++; S.longest = Math.max(S.longest, d); silentSince = null; } onLevel && onLevel(0.7); };
      rec.onspeechend = () => { silentSince = performance.now(); onLevel && onLevel(0.05); };
      rec.onaudiostart = () => onLevel && onLevel(0.15);
    }
    rec.onerror = ev => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed' || ev.error === 'audio-capture') S.err = 'micro';
      if (ev.error === 'network') { S.netErr++; if (S.netErr >= 3) S.err = 'reseau'; }
    };
    rec.onend = () => {
      S.final = merge(S.final, session); session = ''; S.interim = '';
      if (endWait) { endWait(); endWait = null; return; }
      if (!S.stopped && S.err !== 'micro' && S.err !== 'reseau') restartT = setTimeout(() => { if (!S.stopped) { try { startSR(); } catch (e) {} } }, 250);
    };
    try { rec.start(); } catch (e) {}
  };
  const p = (async () => {
    if (useMic) {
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
    }
    if (useSR) startSR();
  })();
  S.stop = async () => {
    S.stopped = true; await p; clearTimeout(restartT);
    if (rec) {
      // on laisse à la reconnaissance le temps de livrer les derniers mots
      await new Promise(res => { endWait = res; try { rec.stop(); } catch (e) { res(); } setTimeout(res, 1500); });
      endWait = null;
    }
    cancelAnimationFrame(raf);
    const done = new Promise(r => { if (mr && mr.state !== 'inactive') { mr.onstop = r; mr.stop(); } else r(); });
    await done;
    stream && stream.getTracks().forEach(t => t.stop());
    ctx && ctx.close();
    S.dur = (performance.now() - S.start) / 1000;
    if (S.chunks.length) { const b = new Blob(S.chunks, {type: S.chunks[0].type || 'audio/webm'}); if (b.size > 2000) S.blob = b; }
    S.text = merge(merge(S.final, session), S.interim).trim();
    return S;
  };
  return S;
}

export function silentNote(r) {
  if (r.err === 'micro' && r.blob) return 'La transcription automatique n\'a pas pu démarrer, mais l\'enregistrement a fonctionné : réécoutez-vous et évaluez-vous vous-même ci-dessous.';
  if (r.err === 'micro') return 'Le micro est refusé ou occupé par une autre application. Autorisez le micro pour ce site (icône du cadenas à côté de l\'adresse), fermez les autres applications qui l\'utilisent, puis réessayez.';
  if (r.err === 'reseau') return 'La reconnaissance vocale de Chrome a besoin d\'Internet et n\'a pas pu joindre son service. Vérifiez la connexion, ou passez en mode « Enregistrement » dans Progrès › Réglages pour vous réécouter.';
  if (r.mode === 'record') return 'Mode enregistrement : pas de transcription automatique. Réécoutez-vous et évaluez-vous vous-même ci-dessous.';
  return 'Aucune parole reconnue. Parlez plus près du téléphone, ou passez en mode « Enregistrement » dans Progrès › Réglages pour vous réécouter.';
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
