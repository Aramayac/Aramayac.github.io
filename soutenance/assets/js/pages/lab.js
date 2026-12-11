import {hosts, links, flows, zones} from '../../data/lab.js';
import {h, esc, figModal} from '../ui.js';
import FIGS from '../../data/figs.js';

const W = 620, HH = 520, NW = 112, NH = 40;
const ZONE_BOX = [
  ['wan', 20, 18, 580, 160, 'WAN · Internet simulé'], ['fw', 20, 190, 580, 84, 'Cluster pfSense (CARP)'],
  ['dmz', 20, 296, 150, 214, 'DMZ'], ['adm', 180, 296, 280, 214, 'LAN Admin'], ['usr', 470, 296, 130, 214, 'LAN Utilisateurs']
];
const ZC = {wan: '#3a3a42', fw: '#EE4E1C', dmz: '#EE4E1C', adm: '#1F4FDE', usr: '#0E8C6A'};

export function render(root) {
  const el = h(`<div class="fade">
    <section class="pagehead"><div class="wrap"><span class="kicker">02 · Labo interactif</span><h1>Mon infrastructure, en direct.</h1>
      <p class="lead">Touchez une machine pour voir son rôle et ce qui la protège. Rejouez les essais du mémoire : panne du pare-feu maître, balayage de ports, arrêt de DC1, arrêt du service SMTP, ou testez n'importe quel flux de la matrice.</p></div></section>
    <section class="sec ink"><div class="wrap">
      <div class="chips" data-sc>
        <button class="chip" data-s="carp">Panne du pare-feu maître</button>
        <button class="chip" data-s="scan">Attaque : balayage de ports</button>
        <button class="chip" data-s="dc1">Arrêt de DC1</button>
        <button class="chip" data-s="smtp">Arrêt du SMTP (Zabbix)</button>
        <button class="chip" data-s="reset">Réinitialiser</button>
      </div>
      <div class="labwrap mt2">
        <div class="topo"><svg viewBox="0 0 ${W} ${HH}" role="img" aria-label="Topologie du laboratoire">${svg()}</svg></div>
        <div class="stack">
          <div class="card" style="background:#fff;color:#111" data-info><span class="kicker">Équipement</span><h3 class="mt1">Choisissez une machine</h3><p>Cliquez sur un équipement du schéma.</p></div>
          <div class="console" data-con>Prêt. Choisissez un scénario ou une machine.</div>
        </div>
      </div>
      <div class="card mt2" style="background:#17171b;border-color:#2a2a30;color:#f2f2ef">
        <span class="kicker" style="color:#fff">Tester un flux de la matrice</span>
        <div class="row mt1"><select class="input" style="max-width:640px;background:#0e0e11;color:#f2f2ef;border-color:#333" data-flow>${flows.map((f, i) => `<option value="${i}">${esc(f.s)} → ${esc(f.d)} · ${esc(f.p)}</option>`).join('')}</select>
        <button class="btn sm" style="background:#fff;color:#111;border-color:#fff" data-a="flow">Envoyer le paquet</button></div>
        <p class="muted mt1" data-fv></p>
      </div>
    </div></section>
    <section class="sec"><div class="wrap"><div class="head"><div><span class="kicker">Les zones</span><h2 class="mt1">Plan d'adressage</h2></div><a class="btn ghost sm" href="#/jeux/subnet">S'entraîner au calcul /26</a></div>
      <div class="tblwrap"><table class="tbl"><thead><tr><th>Zone</th><th>Réseau</th><th>Master</th><th>Backup</th><th>VIP (passerelle)</th><th>Hôtes</th></tr></thead><tbody>
      <tr><td><b>WAN</b></td><td class="mono">200.100.10.0/29</td><td class="mono">.2</td><td class="mono">.3</td><td class="mono">.4</td><td>RTR-WAN .1</td></tr>
      <tr><td><b>DMZ</b></td><td class="mono">192.168.10.0/24</td><td class="mono">.1</td><td class="mono">.2</td><td class="mono">.254</td><td>SRV-DMZ .10 · SW-DMZ .31</td></tr>
      <tr><td><b>LAN Admin</b></td><td class="mono">192.168.20.0/24</td><td class="mono">.1</td><td class="mono">.2</td><td class="mono">.254</td><td>DC1 .10 · DC2 .12 · SRV-MON .20 · SW-ADMIN .31 · CLIENT-ADMIN .50</td></tr>
      <tr><td><b>VLAN 41</b> Direction</td><td class="mono">192.168.30.0/26</td><td class="mono">.1</td><td class="mono">.2</td><td class="mono">.62</td><td>DHCP .20 à .60 · CLIENT-W10 .45</td></tr>
      <tr><td><b>VLAN 42</b> IT</td><td class="mono">192.168.30.64/26</td><td class="mono">.65</td><td class="mono">.66</td><td class="mono">.126</td><td>DHCP .70 à .124</td></tr>
      <tr><td><b>VLAN 43</b> Comptabilité</td><td class="mono">192.168.30.128/26</td><td class="mono">.129</td><td class="mono">.130</td><td class="mono">.190</td><td>DHCP .135 à .188</td></tr>
      <tr><td><b>VLAN 44</b> Commercial</td><td class="mono">192.168.30.192/26</td><td class="mono">.193</td><td class="mono">.194</td><td class="mono">.254</td><td>DHCP .200 à .252</td></tr>
      <tr><td><b>pfsync</b></td><td class="mono">172.16.0.0/30</td><td class="mono">.1</td><td class="mono">.2</td><td>aucune</td><td>Lien direct em4</td></tr>
      </tbody></table></div>
      <div class="row mt2"><button class="btn ghost sm" data-fig="2.1">Voir la Figure 2.1</button><button class="btn ghost sm" data-fig="2.2">Voir la topologie GNS3</button><button class="btn ghost sm" data-fig="2.4">Voir les VLAN</button></div>
    </div></section></div>`);
  root.append(el);
  const con = el.querySelector('[data-con]'), info = el.querySelector('[data-info]');
  const timers = []; const later = (ms, f) => timers.push(setTimeout(f, ms));
  const clear = () => { timers.splice(0).forEach(clearTimeout); el.querySelectorAll('.node').forEach(n => n.classList.remove('down', 'blocked', 'sel')); el.querySelectorAll('.lk').forEach(l => { l.setAttribute('stroke', '#55555e'); l.setAttribute('stroke-width', '2'); }); el.querySelectorAll('.pk').forEach(p => p.remove()); setVip('MASTER', 'BACKUP'); };
  const log = (t, c = '') => { con.innerHTML += `\n<span class="${c}">${esc(t)}</span>`; con.scrollTop = 1e6; };
  const node = id => el.querySelector(`.node[data-id="${id}"]`);
  const setVip = (m, b) => { const a = el.querySelector('[data-vip=pfm]'), c = el.querySelector('[data-vip=pfb]'); const col = v => v === 'MASTER' ? '#41D392' : v === 'ARRÊT' ? '#FF6B6B' : '#9A9AA2'; if (a) { a.textContent = m; a.style.fill = col(m); } if (c) { c.textContent = b; c.style.fill = col(b); } };
  const path = (a, b) => { const adj = {}; links.forEach(([x, y]) => { (adj[x] = adj[x] || []).push(y); (adj[y] = adj[y] || []).push(x); }); const prev = {[a]: null}, q = [a]; while (q.length) { const u = q.shift(); if (u === b) break; for (const v of adj[u] || []) if (!(v in prev)) { prev[v] = u; q.push(v); } } const p = []; let u = b; while (u) { p.unshift(u); u = prev[u]; } return p; };
  const lit = (p, col) => { for (let i = 0; i < p.length - 1; i++) { const l = el.querySelector(`.lk[data-l="${p[i]}-${p[i + 1]}"],.lk[data-l="${p[i + 1]}-${p[i]}"]`); if (l) { l.setAttribute('stroke', col); l.setAttribute('stroke-width', '4'); } } };
  const packet = (p, col, dur = 1600, stopAt = null) => {
    const svgEl = el.querySelector('svg'); const pts = p.map(id => hosts.find(x => x.id === id)).map(n => [n.x, n.y]);
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('r', 7); c.setAttribute('fill', col); c.setAttribute('class', 'pk'); svgEl.append(c);
    const end = stopAt == null ? pts.length - 1 : stopAt; const t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / dur) * end; const i = Math.min(end - 1, Math.floor(k)); const f = k - i; const [x1, y1] = pts[i], [x2, y2] = pts[i + 1] || pts[i]; c.setAttribute('cx', x1 + (x2 - x1) * f); c.setAttribute('cy', y1 + (y2 - y1) * f); if (k < end) requestAnimationFrame(step); else setTimeout(() => c.remove(), 900); };
    requestAnimationFrame(step);
  };
  const showInfo = id => {
    const n = hosts.find(x => x.id === id); el.querySelectorAll('.node').forEach(x => x.classList.toggle('sel', x.dataset.id === id));
    info.innerHTML = `<span class="kicker">${esc(zones[n.z]?.n || 'Cluster pfSense')}</span><h3 class="mt1">${esc(n.n)}</h3>
      <table class="tbl" style="font-size:14px"><tr><td class="muted">Adresse</td><td class="mono">${esc(n.ip)}</td></tr><tr><td class="muted">Système</td><td>${esc(n.os)}</td></tr><tr><td class="muted">RAM / disque</td><td>${esc(n.ram)}</td></tr></table>
      <p class="mt1"><b>Rôle.</b> ${esc(n.role)}</p><p><b>Ce qui le protège.</b> ${esc(n.prot)}</p>`;
  };
  el.querySelector('svg').addEventListener('click', e => { const n = e.target.closest('.node'); if (n) showInfo(n.dataset.id); });
  el.querySelectorAll('[data-fig]').forEach(b => b.onclick = () => figModal(FIGS.find(f => f.id === b.dataset.fig)));

  const SC = {
    carp() {
      con.innerHTML = '<span class="i">Scénario : arrêt brutal de PF-MASTER (section 2.2.3)</span>';
      log('Un poste du LAN Utilisateurs envoie 1 requête HTTP par seconde (curl).'); lit(path('cw10', 'pfm'), '#8FB3FF'); packet(path('cw10', 'rtr'), '#8FB3FF', 1400);
      later(1400, () => { node('pfm').classList.add('down'); setVip('ARRÊT', 'BACKUP'); log('t = 0 s  PF-MASTER s\'arrête brutalement.', 'ko'); });
      later(2600, () => log('t ≈ 1 à 3 s  PF-BACKUP n\'entend plus les annonces CARP du Master (protocole IP 112).', 'w'));
      later(3800, () => { setVip('ARRÊT', 'MASTER'); el.querySelectorAll('.lk').forEach(l => { l.setAttribute('stroke', '#55555e'); l.setAttribute('stroke-width', '2'); }); lit(path('cw10', 'pfb'), '#41D392'); log('t ≈ 4 s  PF-BACKUP passe MASTER sur les 7 VIP. La table d\'états a été copiée par pfsync.', 'ok'); });
      later(5000, () => { const p = path('cw10', 'pfb').concat(['swwan', 'rtr']); packet(p, '#41D392', 1400); log('t ≈ 5 s  Le trafic reprend. Coupure mesurée : 4 à 5 s en arrêt brutal.', 'ok'); });
      later(6800, () => { log('Les postes n\'ont rien changé : leur passerelle est la VIP, pas l\'adresse du Master.', 'i'); log('Bascule contrôlée : 0 requête perdue. Retour sur le Master (skew 0) : 3 à 4 s. Ping : 2 délais d\'attente (Fig. 2.9).', 'i'); });
    },
    scan() {
      con.innerHTML = '<span class="i">Scénario : balayage de ports depuis Kali (sections 3.1.3 et 3.3.4)</span>';
      log('$ nmap -Pn -sS -T3 --top-ports 100 200.100.10.4'); const p = path('kali', 'pfm');
      let n = 0; const burst = () => { if (n++ < 6) { packet(p, '#FFC857', 900); later(800, burst); } }; burst();
      later(1200, () => log('Suricata (instance WAN, em0) compare les paquets aux ≈ 22 570 règles ET Open et à la règle 9000001.', 'w'));
      later(3000, () => log('t ≈ 5 s  ALERTE ET SCAN (MySQL 3306, MSSQL 1433, PostgreSQL 5432) + LAB SCAN SYN rafale (1:9000001 : 20 SYN en 10 s).', 'ko'));
      later(4400, () => { node('kali').classList.add('blocked'); log('t ≈ 6 s  BLOCAGE : 192.168.207.164 inscrite dans la table pf snort2c (pfctl -t snort2c -T show).', 'ko'); lit(['kali', 'rtr'], '#FF6B6B'); });
      later(5200, () => { packet(p, '#FF6B6B', 900, 2); log('Les sondes suivantes sont coupées. Le scan, ralenti, dure un peu plus de 100 s.', 'ok'); });
      later(6600, () => log('Limite assumée : en Legacy Mode, quelques paquets passent avant le blocage. Faux positifs non mesurés.', 'i'));
    },
    dc1() {
      con.innerHTML = '<span class="i">Scénario : arrêt de DC1 (section 2.4.4)</span>';
      node('dc1').classList.add('down'); log('DC1 (192.168.20.10) est arrêté : il ne répond plus au ping.', 'ko');
      later(1500, () => { lit(path('cw10', 'dc2'), '#41D392'); packet(path('cw10', 'dc2'), '#41D392', 1500); log('C:\\> nltest /dsgetdc:entreprise.local  →  DC2 (192.168.20.12), rôles KDC et LDAP', 'ok'); });
      later(3300, () => log('C:\\> klist  →  tickets Kerberos, dont le TGT, délivrés par DC2', 'ok'));
      later(4600, () => log('Piège : %LOGONSERVER% affiche encore DC1, car elle est fixée à l\'ouverture de session.', 'w'));
      later(5800, () => log('Réplication vérifiée avant le test : repadmin /replsummary, 0 échec.', 'i'));
    },
    smtp() {
      con.innerHTML = '<span class="i">Scénario : arrêt du service SMTP sur SRV-DMZ (section 3.2)</span>';
      log('SRV-MON interroge l\'agent de SRV-DMZ sur TCP 10050.'); packet(path('mon', 'srvdmz'), '#8FB3FF', 1500); lit(path('mon', 'srvdmz'), '#8FB3FF');
      later(1700, () => { node('srvdmz').classList.add('down'); log('systemctl stop postfix  →  déclencheur « SMTP indisponible sur SRV-DMZ » (gravité élevée)', 'ko'); });
      later(3000, () => log('Courriel « Problem » envoyé à l\'administrateur (média Email Gmail).', 'w'));
      later(4400, () => { node('srvdmz').classList.remove('down'); log('Service relancé  →  courriel « Resolved » une minute plus tard (Fig. 3.3).', 'ok'); });
      later(5600, () => log('9 hôtes supervisés : agents (Windows, Linux) et SNMP (pfSense, SW-ADMIN, SW-DMZ). SW-USERS, sans IP, ne l\'est pas.', 'i'));
    }
  };
  el.querySelector('[data-sc]').addEventListener('click', e => { const s = e.target.closest('[data-s]')?.dataset.s; if (!s) return; clear(); if (SC[s]) SC[s](); else con.textContent = 'Prêt. Choisissez un scénario ou une machine.'; });
  const FMAP = {'Internet (Kali)': 'kali', 'Internet': 'kali', 'SRV-DMZ': 'srvdmz', 'SRV-DMZ (site web)': 'srvdmz', 'DC1 192.168.20.10': 'dc1', 'DC1 (alias DCS)': 'dc1', 'DC2 (alias DCS)': 'dc2', 'CLIENT-W10 (VLAN 41)': 'cw10', 'SRV-MON 192.168.20.20': 'mon', 'SRV-MON': 'mon', 'PF-MASTER': 'pfm', 'PF-BACKUP': 'pfb', 'DC1': 'dc1', 'Pare-feu 192.168.20.1': 'pfm', 'Pare-feu': 'pfm', 'Interface web du pare-feu': 'pfm', 'VIP WAN 200.100.10.4': 'pfm', 'LAN Admin': 'swadm', 'VIP 192.168.30.62': 'pfm', 'Poste VLAN 43': 'cw10', 'Poste VLAN 44': 'cw10', 'Poste VLAN 42': 'cw10', 'Réseau privé 10.0.0.0/8': 'pfm'};
  el.querySelector('[data-a=flow]').onclick = () => {
    clear(); const f = flows[+el.querySelector('[data-flow]').value];
    const a = FMAP[f.s] || 'kali', b = f.d === 'Internet' ? 'kali' : (FMAP[f.d] || 'pfm');
    const p = path(a, b); const fwAt = p.findIndex(x => x === 'pfm' || x === 'pfb');
    con.innerHTML = `<span class="i">${esc(f.s)} → ${esc(f.d)} · ${esc(f.p)}</span>`;
    if (f.v) { lit(p, '#41D392'); packet(p, '#41D392', 1800); later(1900, () => log('AUTORISÉ  ' + f.w, 'ok')); }
    else { lit(p.slice(0, Math.max(2, fwAt + 1)), '#FF6B6B'); packet(p, '#FF6B6B', 1200, Math.max(1, fwAt)); later(1300, () => log('REFUSÉ  ' + f.w, 'ko')); }
    el.querySelector('[data-fv]').textContent = (f.v ? 'Autorisé. ' : 'Refusé. ') + f.w;
  };
  return () => timers.forEach(clearTimeout);
}

function svg() {
  let s = '';
  for (const [z, x, y, w, hh, t] of ZONE_BOX) s += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${ZC[z]}" fill-opacity=".08" stroke="${ZC[z]}" stroke-opacity=".5" stroke-dasharray="4 4"/><text x="${x + 8}" y="${y + 15}" font-size="10" font-weight="700" fill="${ZC[z]}" style="fill:${z === 'wan' ? '#9A9AA2' : ZC[z]};letter-spacing:.08em">${t.toUpperCase()}</text>`;
  for (const [a, b, k] of links) { const A = hosts.find(x => x.id === a), B = hosts.find(x => x.id === b); s += `<line class="lk" data-l="${a}-${b}" x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${k ? '#EE4E1C' : '#55555e'}" stroke-width="2" ${k ? 'stroke-dasharray="6 4"' : ''}/>`; }
  s += `<text x="300" y="255" font-size="9.5" text-anchor="middle" style="fill:#EE4E1C">pfsync /30</text>`;
  for (const n of hosts) {
    const col = n.z === 'fw' ? '#EE4E1C' : n.z === 'dmz' ? '#B8370C' : n.z === 'adm' ? '#1F4FDE' : n.z === 'usr' ? '#0E8C6A' : '#3a3a42';
    s += `<g class="node" data-id="${n.id}" tabindex="0"><rect x="${n.x - NW / 2}" y="${n.y - NH / 2}" width="${NW}" height="${NH}" rx="3" fill="${col}" stroke="#111" stroke-width="2"/>
      <text x="${n.x}" y="${n.y - 2}" font-size="12" font-weight="700" text-anchor="middle">${esc(n.n)}</text>
      <text x="${n.x}" y="${n.y + 13}" font-size="9.5" text-anchor="middle" opacity=".85">${esc(n.lab || n.ip.split(' / ')[0].split(' (')[0].slice(0, 22))}</text></g>`;
    if (n.id === 'pfm' || n.id === 'pfb') s += `<text data-vip="${n.id}" x="${n.x}" y="${n.y + 34}" font-size="10" font-weight="700" text-anchor="middle" style="fill:${n.id === 'pfm' ? '#41D392' : '#9A9AA2'}">${n.id === 'pfm' ? 'MASTER' : 'BACKUP'}</text>`;
  }
  return s;
}
