import {state, LESSONS, CHAPTERS, DEFENSE, lessonScore, mastery, timeToday, timeTotal, dueRecalls, deckStats} from '../store.js';
import {h, esc, hms, pick} from '../ui.js';
import {chiffres} from '../../data/glossary.js';

export function render(root) {
  const m = mastery();
  const ms = DEFENSE - Date.now();
  const days = Math.max(0, Math.floor(ms / 864e5)), hours = Math.max(0, Math.floor(ms % 864e5 / 36e5));
  const next = LESSONS.find(l => lessonScore(l.id) < 100) || LESSONS[0];
  const due = dueRecalls();
  const ids = Array.from({length: 380}, (_, i) => i + 1);
  const cs = deckStats('qa', ids);
  const facts = pick(chiffres, 3);
  const mods = [
    ['apprendre', 'Apprendre', '22 leçons, du constat à la conclusion, chacune en trois niveaux : simple, technique, ingénieur.', ''],
    ['labo', 'Labo interactif', 'Votre infrastructure en direct : cliquez une machine, provoquez la panne du Master, lancez un scan.', 'dark'],
    ['academie', 'Académie', 'Ports, protocoles, normes, outils, commandes et sigles, expliqués simplement et reliés au mémoire.', ''],
    ['qcm', 'QCM', 'Des centaines de questions générées à partir du mémoire, avec chrono et explications.', ''],
    ['cartes', 'Cartes mémoire', 'Les 380 questions de jury en répétition espacée : le site vous les repose au bon moment.', 'or'],
    ['jeux', 'Jeux', 'Mémo des ports, autorisé ou refusé, calcul /26, chiffres éclairs, remettre dans l\'ordre.', ''],
    ['jury', 'Simulation de jury', 'Questions lues à voix haute, réponse à l\'oral, correction et note.', 'co'],
    ['oral', 'Oral et script', 'Chaque diapositive avec son texte, chronomètre, enregistrement, débit, mots parasites, respiration.', ''],
    ['ia', 'Assistant IA', 'Posez n\'importe quelle question : la réponse vient de vos documents, avec les sources.', '']
  ];
  root.append(h(`<div class="fade">
  <section class="hero"><div class="wrap">
    <div>
      <span class="kicker">Soutenance le 19 décembre 2026 · ISI Keur Massar</span>
      <h1 class="display mt2"><span>Maîtriser.</span><span>Défendre.</span><span class="o">Convaincre.</span></h1>
      <p class="lead">Ma plateforme pour connaître mon mémoire par cœur et le défendre avec aisance : « Conception et sécurisation d'une infrastructure réseau d'entreprise ». Tout ce que vous lisez ici vient du mémoire et de ses documents.</p>
      <div class="row">
        <a class="btn" href="#/apprendre/${next.id}">Reprendre : ${esc(next.t)} →</a>
        <a class="btn ghost" href="#/jury">S'entraîner au jury</a>
      </div>
    </div>
    <div class="portrait">
      <img src="assets/img/ara.jpg" alt="Yacouba ARAMA" width="600" height="800">
      <div class="badge"><div><b>J-${days}</b><span>${hours} h</span></div></div>
    </div>
  </div></section>

  <div class="ticker" aria-hidden="true"><div class="track">${Array(2).fill('<span>Segmenter</span><i>✦</i><span class="out">Détecter</span><i>✦</i><span>Centraliser</span><i>✦</i><span class="out">Superviser</span><i>✦</i><span>Auditer</span><i>✦</i><span class="out">Convaincre</span><i>✦</i>').join('')}</div></div>

  <section class="sec cobalt"><div class="wrap">
    <div class="head"><div><span class="kicker">Ma maîtrise</span><h2 class="mt1">${m.all} % du sujet maîtrisé</h2></div>
    <p>Calculé sur vos actions réelles : leçons lues et quiz réussis, cartes sues, réponses au jury, diapositives répétées. Viser 100 % avant le jour J.</p></div>
    <div class="grid g4">
      ${[['Comprendre', m.comp, 'Leçons et quiz'], ['Retenir', m.ret, `${cs.known} cartes sues sur 380`], ['Répondre', m.rep, 'Simulation de jury'], ['Présenter', m.pres, 'Diapositives répétées']].map(([t, v, s]) => `
      <div><div class="stat"><b>${v}%</b><span>${t}</span></div><div class="bar mt1"><i style="width:${v}%"></i></div><p style="font-size:14px;opacity:.8;margin:.5em 0 0">${s}</p></div>`).join('')}
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="grid g3">
      <div class="card"><span class="no">AUJOURD'HUI</span><h3>${hms(timeToday())} d'étude</h3><p>Total : ${hms(timeTotal())}. Le chrono en haut à droite compte votre temps et propose des cycles de concentration avec pauses guidées.</p></div>
      <div class="card ${due.length ? 'or' : ''}"><span class="no" ${due.length ? 'style="color:#fff"' : ''}>RAPPELS</span><h3>${due.length ? due.length + ' rappel' + (due.length > 1 ? 's' : '') + ' à faire' : 'Aucun rappel en attente'}</h3>
        <p>${due.length ? 'Des leçons étudiées plus tôt attendent un test : c\'est le meilleur moment pour les fixer.' : 'Après chaque leçon, le site programme des tests à 10 min, 1 h, 1 jour et 3 jours.'}</p>
        ${due.length ? `<a class="btn sm mt1" style="background:#fff;color:var(--orange);border-color:#fff" href="#/qcm?recall=${[...new Set(due.map(r => r.id))].join(',')}&n=8">Faire le test</a>` : ''}</div>
      <div class="card dark"><span class="no">LE JOUR J</span><h3>J-${days}</h3><div class="countdown mt1"><div><b>${days}</b><span>jours</span></div><div><b>${hours}</b><span>heures</span></div></div><p class="mt1">Samedi 19 décembre 2026, devant le jury.</p></div>
    </div>
  </div></section>

  <section class="sec alt"><div class="wrap">
    <div class="head"><div><span class="kicker">Les modules</span><h2 class="mt1">Apprendre vite, retenir longtemps.</h2></div>
    <p>Lire, comprendre à son niveau, se tester, jouer, répondre à voix haute, répéter sa présentation. Chaque module renforce les autres.</p></div>
    <div class="grid g3">${mods.map(([k, t, d, c], i) => `<a class="card link ${c}" href="#/${k}"><span class="no" ${c ? 'style="color:inherit;opacity:.8"' : ''}>${String(i + 1).padStart(2, '0')}</span><h3>${t}</h3><p>${d}</p></a>`).join('')}</div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="head"><div><span class="kicker">Par chapitre</span><h2 class="mt1">Où j'en suis.</h2></div></div>
    <div class="grid g4">${CHAPTERS.map(c => { const ls = LESSONS.filter(l => l.ch === c.n); const v = Math.round(ls.reduce((a, l) => a + lessonScore(l.id), 0) / ls.length); return `
      <a class="card link" href="#/apprendre?ch=${c.n}"><span class="no">${c.n === 0 ? 'LES BASES' : c.n < 4 ? 'CHAPITRE ' + c.n : 'FIN'}</span><h3>${esc(c.t)}</h3><p>${esc(c.s)}</p><div class="row sb mt2"><span class="num" style="font-size:28px">${v}%</span><span class="muted">${ls.length} leçons</span></div><div class="bar"><i style="width:${v}%"></i></div></a>`; }).join('')}</div>
  </div></section>

  <section class="sec ink"><div class="wrap">
    <div class="head"><div><span class="kicker" style="color:#fff">Trois chiffres à dire sans hésiter</span><h2 class="mt1">Le saviez-vous par cœur ?</h2></div><a class="btn sm" style="background:#fff;color:#111;border-color:#fff" href="#/jeux/chiffres">Jouer aux chiffres éclairs →</a></div>
    <div class="grid g3">${facts.map(f => `<div class="card dark" style="border-color:#2a2a30"><span class="num o" style="font-size:44px;line-height:1">${esc(f.v)}</span><p class="mt1">${esc(f.q)}</p><span class="tag" style="background:transparent;color:#9A9AA2;border-color:#333">${esc(f.ref)}</span></div>`).join('')}</div>
  </div></section>
  </div>`));
}
