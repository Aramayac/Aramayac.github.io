// Générateur de QCM à partir des données du mémoire (aucune question inventée hors des données).
import {LESSONS} from './store.js';
import {ports, sigles, chiffres, normes, commandes, outils} from '../data/glossary.js';
import {hosts, flows} from '../data/lab.js';
import {shuffle, pick} from './ui.js';

const mk = (q, good, bad, w, tag) => { const o = shuffle([good, ...pick(bad.filter(x => x !== good), 3)]); return {q, o, a: o.indexOf(good), w, tag}; };
const uniq = a => [...new Set(a)];

export const SOURCES = [
  {id: 'lecons', t: 'Leçons du mémoire', n: () => LESSONS.reduce((a, l) => a + l.quiz.length, 0)},
  {id: 'ports', t: 'Ports et services', n: () => ports.length * 2},
  {id: 'sigles', t: 'Sigles', n: () => sigles.length},
  {id: 'chiffres', t: 'Chiffres clés', n: () => chiffres.length},
  {id: 'adresses', t: 'Adresses IP des machines', n: () => hosts.length},
  {id: 'flux', t: 'Matrice des flux', n: () => flows.length},
  {id: 'normes', t: 'Normes et référentiels', n: () => normes.length},
  {id: 'commandes', t: 'Commandes et preuves', n: () => commandes.length}
];

export function gen(src, {chapters = null, lessonIds = null} = {}) {
  const out = [];
  if (src === 'lecons') {
    for (const L of LESSONS) {
      if (chapters && !chapters.includes(L.ch)) continue;
      if (lessonIds && !lessonIds.includes(L.id)) continue;
      for (const q of L.quiz) { const o = shuffle(q.o.map((t, i) => ({t, ok: i === q.a}))); out.push({q: q.q, o: o.map(x => x.t), a: o.findIndex(x => x.ok), w: q.w, tag: `Leçon ${L.ref}`, lesson: L.id}); }
    }
  }
  if (src === 'ports') {
    const svc = uniq(ports.map(p => p.s)), nums = uniq(ports.map(p => p.p));
    for (const p of ports) {
      out.push(mk(`Quel service utilise le port ${p.p} (${p.tr}) ?`, p.s, svc, `${p.p} = ${p.s}. ${p.mem}`, 'Ports'));
      out.push(mk(`Sur quel port écoute ${p.s} ?`, p.p, nums, `${p.s} : ${p.p}/${p.tr}. ${p.role}`, 'Ports'));
    }
  }
  if (src === 'sigles') { const f = sigles.map(s => s.f); for (const s of sigles) out.push(mk(`Que signifie le sigle ${s.s} ?`, s.f, f, `${s.s} : ${s.f}. ${s.d}`, 'Sigles')); }
  if (src === 'chiffres') { const v = chiffres.map(c => c.v); for (const c of chiffres) out.push(mk(`${c.q} ?`, c.v, v, `Réponse : ${c.v} (${c.ref}).`, 'Chiffres')); }
  if (src === 'adresses') { const ips = hosts.map(x => x.ip); for (const x of hosts) out.push(mk(`Quelle est l'adresse de ${x.n} ?`, x.ip, ips, `${x.n} : ${x.ip}. ${x.role}`, 'Adressage')); }
  if (src === 'flux') for (const f of flows) out.push({q: `${f.s} vers ${f.d}, ${f.p} : ce flux est-il autorisé ?`, o: ['Autorisé', 'Refusé'], a: f.v ? 0 : 1, w: f.w, tag: 'Matrice'});
  if (src === 'normes') { const d = normes.map(n => n.d); for (const n of normes) out.push(mk(`Que définit ou traite ${n.n} ?`, n.d, d, `${n.n} : ${n.d} Dans le mémoire : ${n.mem}`, 'Normes')); }
  if (src === 'commandes') { const r = commandes.map(c => c.c); for (const c of commandes) out.push(mk(`Quelle commande a permis d'obtenir ce résultat : « ${c.r} » ?`, c.c, r, `${c.c} : ${c.d}`, 'Commandes')); }
  return out;
}

export function build({sources = ['lecons'], n = 10, chapters = null, lessonIds = null}) {
  let all = [];
  for (const s of sources) all = all.concat(gen(s, {chapters, lessonIds}));
  return pick(all, Math.min(n, all.length));
}
