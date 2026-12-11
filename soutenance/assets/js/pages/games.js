import {state, save} from '../store.js';
import {h, esc, shuffle, pick, toast, I, mmss} from '../ui.js';
import {ports, chiffres, sigles} from '../../data/glossary.js';
import {flows} from '../../data/lab.js';

const GAMES = [
  {id: 'ports', t: 'Mémo des ports', d: 'Retournez les cartes et associez chaque port à son service. Le moins de coups possible.', c: ''},
  {id: 'flux', t: 'Autorisé ou refusé ?', d: '60 secondes pour juger un maximum de flux selon votre matrice des flux.', c: 'dark'},
  {id: 'subnet', t: 'Calcul /26 éclair', d: 'Adresse, VLAN, passerelle, diffusion : le découpage du LAN Utilisateurs sans calculatrice.', c: 'co'},
  {id: 'chiffres', t: 'Chiffres éclairs', d: '60 secondes, un chiffre du mémoire par question. Le chiffre exact, sans hésiter.', c: 'or'},
  {id: 'sigles', t: 'Sigles express', d: '60 secondes pour développer un maximum de sigles.', c: ''},
  {id: 'ordre', t: 'Remettre dans l\'ordre', d: 'OSI, DORA, NIST SP 800-115, bascule CARP, plan de la présentation : cliquez les étapes dans le bon ordre.', c: ''}
];
const best = (id, v, higher = true) => { const b = state.games[id]; if (b == null || (higher ? v > b : v < b)) { state.games[id] = v; save(); return true; } return false; };

export function render(root, [id]) {
  if (id && G[id]) return G[id](root);
  root.append(h(`<div class="fade"><section class="pagehead"><div class="wrap"><span class="kicker">06 · Jeux</span><h1>Apprendre en s'amusant.</h1>
    <p class="lead">Des jeux courts, chronométrés, pour ancrer les ports, la matrice des flux, l'adressage et les chiffres. Battez votre record.</p></div></section>
    <section class="sec"><div class="wrap"><div class="grid g3">${GAMES.map((g, i) => `<a class="card link ${g.c}" href="#/jeux/${g.id}"><span class="no" ${g.c ? 'style="color:inherit;opacity:.8"' : ''}>${String(i + 1).padStart(2, '0')}</span><h3>${g.t}</h3><p>${g.d}</p>
      <p class="mt2" style="font-weight:700">${state.games[g.id] != null ? 'Record : ' + (g.id === 'ports' ? state.games[g.id] + ' coups' : g.id === 'ordre' ? state.games[g.id] + ' séries parfaites' : state.games[g.id] + ' points') : 'Pas encore joué'}</p></a>`).join('')}</div></div></section></div>`));
}

const frame = (root, t, inner) => { const el = h(`<div class="fade"><section class="sec"><div class="wrap"><a class="crumb" href="#/jeux">← Jeux</a><h1 class="mt1">${t}</h1>${inner}</div></section></div>`); root.append(el); return el; };

// --------------------------------------------------------------- jeux à chrono (QCM rapide)
function speedGame(root, {id, title, make, info}) {
  const el = frame(root, title, `<p class="lead">${info}</p><div class="gamebar"><div class="stat"><b data-t>60</b><span>secondes</span></div><div class="stat"><b data-s class="o">0</b><span>points</span></div><div class="stat"><b>${state.games[id] ?? 0}</b><span>record</span></div><button class="btn orange" data-go>${I.play} Démarrer</button></div><div data-q class="qbox"></div>`);
  let t = 60, s = 0, tm = null, cur = null; const box = el.querySelector('[data-q]');
  const next = () => {
    cur = make();
    box.innerHTML = `<h2 style="font-family:var(--f-body);text-transform:none;font-weight:700;font-size:clamp(20px,2.4vw,28px);line-height:1.25">${cur.q}</h2>${cur.o.map((o, i) => `<button class="qopt" data-i="${i}"><span class="k">${i + 1}</span>${esc(o)}</button>`).join('')}<div data-w></div>`;
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('.qopt'); if (!b || !tm) return; const i = +b.dataset.i; const ok = i === cur.a;
    if (ok) s++; else t = Math.max(0, t - 3);
    el.querySelector('[data-s]').textContent = s;
    b.classList.add(ok ? 'ok' : 'ko'); if (!ok) { box.querySelectorAll('.qopt')[cur.a].classList.add('ok'); box.querySelector('[data-w]').innerHTML = `<div class="why">${esc(cur.w)}</div>`; }
    setTimeout(next, ok ? 250 : 1500);
  });
  el.querySelector('[data-go]').onclick = e => {
    t = 60; s = 0; el.querySelector('[data-s]').textContent = 0; e.target.closest('button').disabled = true; next();
    tm = setInterval(() => { t -= 1; el.querySelector('[data-t]').textContent = t; if (t <= 0) { clearInterval(tm); tm = null; const rec = best(id, s); box.innerHTML = `<h2>${s} points</h2><p class="lead">${rec ? 'Nouveau record !' : 'Record : ' + state.games[id]}. Une erreur coûte 3 secondes.</p><button class="btn" onclick="location.reload()">Rejouer</button>`; } }, 1000);
  };
  return () => clearInterval(tm);
}

const mcq = (q, good, pool, w) => { const o = shuffle([good, ...pick(pool.filter(x => x !== good), 3)]); return {q, o, a: o.indexOf(good), w}; };

const G = {
  chiffres: root => speedGame(root, {id: 'chiffres', title: 'Chiffres éclairs', info: 'Un chiffre du mémoire par question. Une erreur coûte 3 secondes.',
    make: () => { const c = pick(chiffres, 1)[0]; return mcq(esc(c.q) + ' ?', c.v, chiffres.map(x => x.v), `${c.v} (${c.ref})`); }}),
  sigles: root => speedGame(root, {id: 'sigles', title: 'Sigles express', info: 'Choisissez la forme développée. Une erreur coûte 3 secondes.',
    make: () => { const s = pick(sigles, 1)[0]; return mcq(`<span class="num" style="font-size:54px">${esc(s.s)}</span>`, s.f, sigles.map(x => x.f), `${s.s} : ${s.f}`); }}),
  flux: root => speedGame(root, {id: 'flux', title: 'Autorisé ou refusé ?', info: 'Appliquez votre matrice des flux (Tableau 2.3). Une erreur coûte 3 secondes.',
    make: () => { const f = pick(flows, 1)[0]; return {q: `<div class="flow"><div class="end">${esc(f.s)}</div><div class="mid">${esc(f.p)} →</div><div class="end">${esc(f.d)}</div></div>`, o: ['Autorisé', 'Refusé'], a: f.v ? 0 : 1, w: f.w}; }}),

  subnet(root) {
    const V = [[41, 'Direction', 0], [42, 'IT', 64], [43, 'Comptabilité', 128], [44, 'Commercial', 192]];
    const make = () => {
      const [v, dep, net] = pick(V, 1)[0]; const kind = Math.floor(Math.random() * 5); const host = net + 3 + Math.floor(Math.random() * 56);
      if (kind === 0) return mcq(`L'adresse 192.168.30.${host} appartient à quel VLAN ?`, `VLAN ${v} (${dep})`, V.map(x => `VLAN ${x[0]} (${x[1]})`), `${host} est entre ${net} et ${net + 63} : réseau 192.168.30.${net}/26.`);
      if (kind === 1) return mcq(`Quelle est la passerelle (VIP CARP) d'un poste en 192.168.30.${host} ?`, `192.168.30.${net + 62}`, V.map(x => `192.168.30.${x[2] + 62}`).concat([`192.168.30.${net + 63}`, `192.168.30.${net + 1}`]), `La VIP est la dernière adresse utilisable du /26 : .${net + 62}.`);
      if (kind === 2) return mcq(`Quelle est l'adresse de diffusion du VLAN ${v} ?`, `192.168.30.${net + 63}`, [`192.168.30.${net + 62}`, `192.168.30.${net}`, `192.168.30.${(net + 127) % 256}`, `192.168.30.${net + 64}`], `Réseau .${net}, utilisables .${net + 1} à .${net + 62}, diffusion .${net + 63}.`);
      if (kind === 3) return mcq(`Quelle est l'adresse physique de PF-BACKUP dans le VLAN ${v} ?`, `192.168.30.${net + 2}`, [`192.168.30.${net + 1}`, `192.168.30.${net + 62}`, `192.168.30.${net + 3}`, `192.168.30.${net + 61}`], `Master .${net + 1}, Backup .${net + 2}, VIP .${net + 62}.`);
      return mcq('Masque décimal et nombre d\'hôtes d\'un /26 ?', '255.255.255.192 · 62 hôtes', ['255.255.255.128 · 126 hôtes', '255.255.255.224 · 30 hôtes', '255.255.255.192 · 64 hôtes', '255.255.255.0 · 254 hôtes'], '/26 : 64 adresses, moins réseau et diffusion = 62.');
    };
    return speedGame(root, {id: 'subnet', title: 'Calcul /26 éclair', info: '192.168.30.0/24 découpé en quatre /26 : VLAN 41 à 44. Une erreur coûte 3 secondes.', make});
  },

  ports(root) {
    const set = pick(ports.filter(p => p.st !== 'info' && p.p.length <= 5), 8);
    const cards = shuffle(set.flatMap((p, i) => [{k: i, t: p.p}, {k: i, t: p.s}]));
    const el = frame(root, 'Mémo des ports', `<p class="lead">Retournez deux cartes : un port et son service. Trouvez les 8 paires.</p><div class="gamebar"><div class="stat"><b data-m>0</b><span>coups</span></div><div class="stat"><b data-p>0</b><span>paires</span></div><div class="stat"><b data-c>0:00</b><span>temps</span></div><div class="stat"><b>${state.games.ports ?? '–'}</b><span>record</span></div></div><div class="memo">${cards.map((c, i) => `<button data-i="${i}" aria-label="Carte"></button>`).join('')}</div><p class="muted mt2" data-x></p>`);
    let open = [], moves = 0, pairs = 0, t0 = null, lock = false; const tm = setInterval(() => { if (t0) el.querySelector('[data-c]').textContent = mmss((Date.now() - t0) / 1000); }, 500);
    el.querySelector('.memo').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || lock || b.classList.contains('up') || b.classList.contains('done')) return; t0 = t0 || Date.now();
      const c = cards[+b.dataset.i]; b.classList.add('up'); b.textContent = c.t; open.push([b, c]);
      if (open.length === 2) {
        moves++; el.querySelector('[data-m]').textContent = moves; const [[b1, c1], [b2, c2]] = open; open = [];
        if (c1.k === c2.k && b1 !== b2) { b1.classList.add('done'); b2.classList.add('done'); pairs++; el.querySelector('[data-p]').textContent = pairs; const p = set[c1.k]; el.querySelector('[data-x]').textContent = `${p.p} = ${p.s} : ${p.mem}`;
          if (pairs === 8) { clearInterval(tm); const rec = best('ports', moves, false); setTimeout(() => toast(rec ? `Nouveau record : ${moves} coups !` : `Terminé en ${moves} coups.`), 300); } }
        else { lock = true; setTimeout(() => { [b1, b2].forEach(x => { x.classList.remove('up'); x.textContent = ''; }); lock = false; }, 900); }
      }
    });
    return () => clearInterval(tm);
  },

  ordre(root) {
    const SEQ = [
      ['Les 7 couches du modèle OSI, de 1 à 7', ['Physique', 'Liaison de données', 'Réseau', 'Transport', 'Session', 'Présentation', 'Application']],
      ['L\'échange DHCP (DORA)', ['Discover', 'Offer', 'Request', 'Acknowledge']],
      ['La poignée de main TCP', ['SYN', 'SYN-ACK', 'ACK']],
      ['Les 4 phases du NIST SP 800-115 (votre audit)', ['Planification', 'Découverte', 'Attaque', 'Rapport']],
      ['Les 5 phases de votre démarche (1.4.3)', ['Conception', 'Déploiement par étapes', 'Essais répétés', 'Audit', 'Correction et documentation']],
      ['Une bascule CARP en arrêt brutal', ['Le nœud Master s\'arrête', 'Le Backup n\'entend plus les annonces CARP', 'Le Backup passe MASTER sur les VIP', 'Le trafic reprend (4 à 5 s)']],
      ['Le balayage de ports contre Suricata', ['Kali lance nmap', 'Suricata reconnaît des signatures ET SCAN', 'La règle 9000001 voit 20 SYN en 10 s', 'Kali est inscrite dans la table snort2c', 'Les sondes suivantes sont coupées']],
      ['La défense en profondeur de votre projet', ['Pare-feu et segmentation', 'Détection d\'intrusions (IDS/IPS)', 'Contrôle d\'accès de l\'annuaire et GPO', 'Supervision']],
      ['Répondre au jury en 4 temps', ['Reformuler la question', 'Répondre en une phrase', 'Justifier par une raison technique', 'Prouver par une page du mémoire']],
      ['Le plan de votre présentation (6 parties)', ['Introduction : contexte et problématique', 'Objectifs', 'Choix techniques', 'Mise en œuvre', 'Résultats et audit', 'Bilan et perspectives']],
      ['Le test de verrouillage du compte tests.verrou', ['5 tentatives : erreur 1326', '6e tentative : erreur 1909', 'Get-ADUser : LockedOut True, BadLogonCount 5']]
    ];
    const el = frame(root, 'Remettre dans l\'ordre', `<p class="lead">Cliquez les étapes dans le bon ordre. Une série sans faute rapporte un point.</p><div class="gamebar"><div class="stat"><b data-s class="o">0</b><span>séries parfaites</span></div><div class="stat"><b>${state.games.ordre ?? 0}</b><span>record</span></div></div><div data-b></div>`);
    let order = shuffle(SEQ.map((_, i) => i)), idx = 0, score = 0;
    const draw = () => {
      if (idx >= order.length) { const rec = best('ordre', score); el.querySelector('[data-b]').innerHTML = `<h2>${score} / ${SEQ.length} séries parfaites</h2><p class="lead">${rec ? 'Nouveau record !' : ''}</p><a class="btn" href="#/jeux">Retour aux jeux</a>`; return; }
      const [t, steps] = SEQ[order[idx]]; let pos = 0, err = 0;
      const b = el.querySelector('[data-b]'); b.innerHTML = `<h3>${esc(t)}</h3><ul class="order" style="padding:0;max-width:640px">${shuffle(steps.map((s, i) => [s, i])).map(([s, i]) => `<li data-i="${i}"><span class="h">·</span>${esc(s)}</li>`).join('')}</ul><div data-n></div>`;
      b.querySelector('.order').addEventListener('click', e => {
        const li = e.target.closest('li'); if (!li || li.classList.contains('ok')) return; const i = +li.dataset.i;
        if (i === pos) { li.classList.add('ok'); li.querySelector('.h').textContent = pos + 1; pos++; if (pos === steps.length) { if (!err) score++; el.querySelector('[data-s]').textContent = score; b.querySelector('[data-n]').innerHTML = `<p class="mt1">${err ? err + ' erreur(s) sur cette série.' : 'Série parfaite !'}</p><button class="btn mt1">Série suivante ${I.arrow}</button>`; b.querySelector('[data-n] button').onclick = () => { idx++; draw(); }; } }
        else { err++; li.classList.add('ko'); setTimeout(() => li.classList.remove('ko'), 500); }
      });
    };
    draw();
  }
};
