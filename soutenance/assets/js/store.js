// État local (navigateur uniquement) : progression, temps d'étude, réglages.
import lessons0 from '../data/lessons0.js';
import lessons1 from '../data/lessons1.js';
import lessons2 from '../data/lessons2.js';
import lessons3 from '../data/lessons3.js';
import {today} from './ui.js';

export const LESSONS = [...lessons0, ...lessons1, ...lessons2, ...lessons3];
export const CHAPTERS = [
  {n: 0, t: 'Les bases', s: 'OSI, adresses, sous-réseaux, VLAN, services, sécurité, virtualisation'},
  {n: 1, t: 'Introduction générale', s: 'Contexte, problématique, objectifs, notions, comparatif'},
  {n: 2, t: 'Conception et déploiement', s: 'Architecture, adressage, CARP, règles, VLAN, DMZ, AD'},
  {n: 3, t: 'Sécurisation, supervision, évaluation', s: 'Suricata, Zabbix, audit, durcissement, limites, coût'},
  {n: 4, t: 'Conclusion', s: 'Réponse à la problématique et perspectives'}
];
export const chLabel = n => n === 0 ? 'Les bases' : n < 4 ? 'Chapitre ' + n : 'Conclusion';
export const DEFENSE = new Date('2026-12-19T08:00:00');

const KEY = 'arama-soutenance-v1';
const base = () => ({
  v: 1, lessons: {}, cards: {}, quiz: [], jury: [], oral: {slides: {}, runs: []}, games: {}, time: {days: {}, sessions: 0},
  recall: [], settings: {theme: 'auto', pomoWork: 25, pomoBreak: 5, voice: true, ai: {engine: 'off', wmodel: 'Qwen2.5-3B-Instruct', wready: '', omodel: 'qwen2.5:3b', ourl: 'http://localhost:11434'}}
});
let S;
try { S = Object.assign(base(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = base(); }
S.settings = Object.assign(base().settings, S.settings || {});
S.settings.ai = Object.assign(base().settings.ai, S.settings.ai || {});
['key', 'provider', 'model', 'gmodel'].forEach(k => delete S.settings.ai[k]); // anciennes clés API : effacées
let timer = null;
export const state = S;
export function save() { clearTimeout(timer); timer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 150); }
export function saveNow() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
export function resetAll() { localStorage.removeItem(KEY); location.reload(); }
export function exportData() { return JSON.stringify(S); }
export function importData(txt) { const o = JSON.parse(txt); localStorage.setItem(KEY, JSON.stringify(o)); location.reload(); }

// ---- leçons
export function lessonState(id) { return S.lessons[id] || (S.lessons[id] = {lv: {}, quiz: null, done: false}); }
export function markLevel(id, lv) { const L = lessonState(id); if (!L.lv[lv]) { L.lv[lv] = Date.now(); save(); } }
export function lessonScore(id) {
  const L = S.lessons[id]; if (!L) return 0;
  const lv = ['simple', 'tech', 'ing'].filter(k => L.lv[k]).length / 3;
  const q = L.quiz == null ? 0 : L.quiz;
  return Math.round((lv * 0.5 + q * 0.5) * 100);
}
export function scheduleRecall(id) {
  const now = Date.now();
  S.recall = S.recall.filter(r => r.id !== id);
  [10 * 60e3, 60 * 60e3, 24 * 3600e3, 3 * 24 * 3600e3].forEach((d, i) => S.recall.push({id, at: now + d, step: i}));
  save();
}
export const dueRecalls = () => S.recall.filter(r => r.at <= Date.now());
export function clearRecall(id) { const now = Date.now(); S.recall = S.recall.filter(r => !(r.id === id && r.at <= now)); save(); }

// ---- cartes (Leitner, 5 boîtes)
const GAPS = [0, 10 * 60e3, 24 * 3600e3, 3 * 24 * 3600e3, 7 * 24 * 3600e3, 21 * 24 * 3600e3];
export function card(deck, id) { const d = S.cards[deck] || (S.cards[deck] = {}); return d[id] || (d[id] = {b: 0, due: 0, n: 0}); }
export function rateCard(deck, id, grade) { // grade: 0 à revoir, 1 partiel, 2 su
  const c = card(deck, id); c.n++;
  c.b = grade === 2 ? Math.min(5, c.b + 1) : grade === 1 ? Math.max(1, c.b) : 1;
  c.due = Date.now() + (grade === 0 ? 60e3 : GAPS[c.b]);
  save();
}
export function deckStats(deck, ids) {
  const d = S.cards[deck] || {};
  let seen = 0, known = 0, due = 0;
  for (const id of ids) { const c = d[id]; if (c && c.n) { seen++; if (c.b >= 3) known++; if (c.due <= Date.now()) due++; } else due++; }
  return {seen, known, due, total: ids.length};
}

// ---- temps
export function addTime(sec) { const d = today(); S.time.days[d] = (S.time.days[d] || 0) + sec; save(); }
export const timeToday = () => S.time.days[today()] || 0;
export const timeTotal = () => Object.values(S.time.days).reduce((a, b) => a + b, 0);

// ---- maîtrise globale : comprendre, retenir, répondre, présenter
export function mastery(qaCount = 380) {
  const comp = LESSONS.reduce((a, L) => a + lessonScore(L.id), 0) / LESSONS.length;
  const qa = S.cards.qa || {}; const known = Object.values(qa).filter(c => c.b >= 3).length;
  const ret = Math.min(100, known / qaCount * 100);
  const j = S.jury.slice(-40); const rep = j.length ? Math.min(100, j.reduce((a, x) => a + (x.score || 0), 0) / Math.max(20, j.length)) : 0;
  const slides = Object.values(S.oral.slides).filter(x => x.reps >= 2).length;
  const runs = S.oral.runs.length;
  const pres = Math.min(100, slides / 30 * 70 + Math.min(runs, 3) * 10);
  const all = Math.round(comp * .3 + ret * .25 + rep * .25 + pres * .2);
  return {comp: Math.round(comp), ret: Math.round(ret), rep: Math.round(rep), pres: Math.round(pres), all};
}
