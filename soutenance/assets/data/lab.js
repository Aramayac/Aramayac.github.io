// Données de l'infrastructure : machines, zones et flux testables (Tableaux 2.1, 2.2, 2.3, 2.4, 2.5 et section 3.3.2).
export const zones = {
  wan: {n: "WAN", c: "#111114", net: "200.100.10.0/29", vip: "200.100.10.4"},
  dmz: {n: "DMZ", c: "#EE4E1C", net: "192.168.10.0/24", vip: "192.168.10.254"},
  adm: {n: "LAN Admin", c: "#1F4FDE", net: "192.168.20.0/24", vip: "192.168.20.254"},
  usr: {n: "LAN Utilisateurs", c: "#0E8C6A", net: "192.168.30.0/24 (4 × /26)", vip: ".62 / .126 / .190 / .254"},
  syn: {n: "pfsync", c: "#7A7A80", net: "172.16.0.0/30", vip: "aucune"}
};

export const hosts = [
  {id: "kali", n: "Kali Linux", ip: "192.168.207.164", z: "wan", os: "Kali", ram: "2 Go", role: "Machine d'attaque pour les essais, sur VMnet8 (Internet simulé).", prot: "Ne figure volontairement pas dans la liste de passage PASS_LAB : Suricata peut la bloquer.", x: 80, y: 60},
  {id: "rtr", n: "RTR-WAN", ip: "200.100.10.1 / 192.168.207.10", z: "wan", os: "Cisco c7200 (émulé)", ram: "Image IOS", role: "Routeur de l'opérateur simulé ; NAT statique des ports 25, 80, 443 vers la VIP WAN.", prot: "Point unique de défaillance assumé (analyse critique).", x: 300, y: 60},
  {id: "swwan", n: "SW-WAN", ip: "aucune", z: "wan", os: "Switch Ethernet GNS3", ram: "Intégré à GNS3", role: "Segment WAN commun au routeur et aux deux pare-feu, condition de CARP sur le WAN.", prot: "Point unique de défaillance assumé.", x: 300, y: 140},
  {id: "pfm", n: "PF-MASTER", lab: "WAN .2 · zones .1", ip: ".1 dans chaque zone ; WAN .2", z: "fw", os: "pfSense CE", ram: "2 Go / 16 Go", role: "Pare-feu actif (skew 0), Suricata (blocage actif sur l'instance WAN).", prot: "7 VIP à l'état MASTER ; configuration répliquée vers le Backup par XMLRPC.", x: 190, y: 230},
  {id: "pfb", n: "PF-BACKUP", lab: "WAN .3 · zones .2", ip: ".2 dans chaque zone ; WAN .3", z: "fw", os: "pfSense CE", ram: "2 Go / 16 Go", role: "Pare-feu passif, prend les VIP en 3 à 5 s si le Master tombe.", prot: "Reçoit la table d'états par pfsync (172.16.0.2).", x: 410, y: 230},
  {id: "swdmz", n: "SW-DMZ", ip: "192.168.10.31", z: "dmz", os: "Cisco c3725 (émulé)", ram: "Image IOS", role: "Commutateur dédié de la DMZ, supervisé en SNMP.", prot: "Aucun lien partagé avec le LAN.", x: 90, y: 340},
  {id: "srvdmz", n: "SRV-DMZ", ip: "192.168.10.10", z: "dmz", os: "Debian 13", ram: "1 Go / 15 Go", role: "Nginx (HTTPS), Postfix (SMTP), Dovecot (IMAPS).", prot: "Seuls 25, 80, 443 depuis Internet ; ne peut pas joindre le LAN (Fig. 3.8) ; HSTS, TLS et SMTP durcis.", x: 90, y: 430},
  {id: "swadm", n: "SW-ADMIN", ip: "192.168.20.31", z: "adm", os: "Cisco c3725 (émulé)", ram: "Image IOS", role: "Commutateur dédié du LAN Administration, supervisé en SNMP.", prot: "Aucun lien partagé avec le LAN Utilisateurs.", x: 300, y: 340},
  {id: "dc1", n: "DC1", ip: "192.168.20.10", z: "adm", os: "Windows Server", ram: "2 Go / 60 Go", role: "Contrôleur de domaine entreprise.local, DNS.", prot: "Inaccessible depuis la DMZ ; des VLAN seulement par AD_PORTS.", x: 230, y: 430},
  {id: "dc2", n: "DC2", ip: "192.168.20.12", z: "adm", os: "Windows Server", ram: "1,5 Go / 60 Go", role: "Second contrôleur, réplication, continuité d'authentification.", prot: "A authentifié seul quand DC1 était arrêté (Fig. 2.23, 2.24).", x: 290, y: 470},
  {id: "mon", n: "SRV-MON", ip: "192.168.20.20", z: "adm", os: "Linux, Zabbix 7.0", ram: "1,5 Go / 15 Go", role: "Supervision de 9 hôtes, alertes par courriel.", prot: "Son interface web (80) est refusée depuis les VLAN (Fig. 3.7).", x: 350, y: 430},
  {id: "cadm", n: "CLIENT-ADMIN", ip: "192.168.20.50", z: "adm", os: "Windows 10", ram: "1 Go / 15 Go", role: "Poste d'administration.", prot: "Dans la zone de confiance la plus haute.", x: 410, y: 470},
  {id: "swusr", n: "SW-USERS", ip: "aucune (couche 2)", z: "usr", os: "Cisco c3725 (émulé)", ram: "Image IOS", role: "Trunks 802.1Q vers les deux pfSense (Fa1/0, Fa1/1), VLAN 41 à 44.", prot: "VLAN natif 999, VLAN autorisés limités ; non supervisé (pas d'IP).", x: 520, y: 340},
  {id: "cw10", n: "CLIENT-W10", ip: "192.168.30.45 (VLAN 41)", z: "usr", os: "Windows 10", ram: "1 Go / 15 Go", role: "Poste utilisateur du VLAN 41 Direction, port Fa1/2.", prot: "Ne joint que 587, 993, 80, 443 de la DMZ, les DC (AD_PORTS) et le web.", x: 520, y: 440}
];

export const links = [
  ["kali", "rtr"], ["rtr", "swwan"], ["swwan", "pfm"], ["swwan", "pfb"], ["pfm", "pfb", "sync"],
  ["pfm", "swdmz"], ["pfb", "swdmz"], ["swdmz", "srvdmz"],
  ["pfm", "swadm"], ["pfb", "swadm"], ["swadm", "dc1"], ["swadm", "dc2"], ["swadm", "mon"], ["swadm", "cadm"],
  ["pfm", "swusr"], ["pfb", "swusr"], ["swusr", "cw10"]
];

// Flux à juger : v = true si autorisé par la matrice des flux.
export const flows = [
  {s: "Internet (Kali)", d: "SRV-DMZ", p: "TCP 443", v: true, w: "Règle NAT PF_WEB_HTTPS : le site est publié."},
  {s: "Internet (Kali)", d: "SRV-DMZ", p: "TCP 80", v: true, w: "Ouvert, mais redirige en 301 vers HTTPS."},
  {s: "Internet (Kali)", d: "SRV-DMZ", p: "TCP 25", v: true, w: "Règle NAT PF_MAIL_SMTP : réception du courrier."},
  {s: "Internet (Kali)", d: "VIP WAN 200.100.10.4", p: "TCP 22", v: false, w: "Filtré et journalisé (Default deny rule IPv4)."},
  {s: "Internet (Kali)", d: "VIP WAN 200.100.10.4", p: "TCP 3389", v: false, w: "Filtré et journalisé : pas de bureau à distance depuis l'extérieur."},
  {s: "Internet (Kali)", d: "VIP WAN 200.100.10.4", p: "TCP 445", v: false, w: "Filtré et journalisé."},
  {s: "Internet", d: "LAN Admin", p: "Tous", v: false, w: "Refus par défaut ; aucune administration depuis l'extérieur."},
  {s: "SRV-DMZ", d: "DC1 192.168.20.10", p: "TCP 445", v: false, w: "BLOCK_RFC1918_DMZ : un serveur compromis ne joint pas le LAN (Fig. 3.8)."},
  {s: "SRV-DMZ", d: "Pare-feu", p: "UDP 123 (NTP)", v: true, w: "DMZ vers pare-feu : ICMP, DNS, NTP autorisés."},
  {s: "SRV-DMZ", d: "Internet", p: "TCP 443", v: true, w: "PASS_DMZ_WEB_OUT : mises à jour et web sortant."},
  {s: "SRV-DMZ", d: "Interface web du pare-feu", p: "TCP 443", v: false, w: "BLOCK_SELF_DMZ."},
  {s: "CLIENT-W10 (VLAN 41)", d: "SRV-DMZ", p: "TCP 587", v: true, w: "MAIL_PORTS : soumission de courriel (Fig. 3.6)."},
  {s: "CLIENT-W10 (VLAN 41)", d: "SRV-DMZ", p: "TCP 993", v: true, w: "MAIL_PORTS : IMAPS (Fig. 3.6)."},
  {s: "CLIENT-W10 (VLAN 41)", d: "SRV-DMZ", p: "TCP 25", v: false, w: "Seuls 587 et 993 sont ouverts aux utilisateurs (Fig. 3.6)."},
  {s: "CLIENT-W10 (VLAN 41)", d: "SRV-DMZ", p: "TCP 22", v: false, w: "SSH refusé depuis les VLAN (Fig. 3.7)."},
  {s: "CLIENT-W10 (VLAN 41)", d: "SRV-DMZ (site web)", p: "TCP 443", v: true, w: "WEB_DMZ et WEB_PORTS : site interne."},
  {s: "CLIENT-W10 (VLAN 41)", d: "SRV-MON 192.168.20.20", p: "TCP 80", v: false, w: "Refusé : interface Zabbix réservée au LAN Admin (Fig. 3.7)."},
  {s: "CLIENT-W10 (VLAN 41)", d: "Pare-feu 192.168.20.1", p: "TCP 443", v: false, w: "Accès au pare-feu bloqué depuis les VLAN (Fig. 3.7)."},
  {s: "CLIENT-W10 (VLAN 41)", d: "DC1 (alias DCS)", p: "TCP 88 (Kerberos)", v: true, w: "AD_PORTS : ouverture de session de domaine."},
  {s: "CLIENT-W10 (VLAN 41)", d: "DC2 (alias DCS)", p: "ICMP echo", v: true, w: "ICMP echo vers les DC autorisé : c'est là qu'on teste la connectivité."},
  {s: "CLIENT-W10 (VLAN 41)", d: "VIP 192.168.30.62", p: "ICMP echo", v: false, w: "Aucune règle n'autorise le ping vers sa propre passerelle : c'est voulu."},
  {s: "Poste VLAN 43", d: "Poste VLAN 44", p: "Tous", v: false, w: "BLOCK_RFC1918_VLAN43 : les départements sont cloisonnés."},
  {s: "Poste VLAN 42", d: "Internet", p: "TCP 443", v: true, w: "Web sortant par le NAT sortant du cluster."},
  {s: "SRV-MON", d: "SRV-DMZ", p: "TCP 10050", v: true, w: "Agent Zabbix : supervision de SRV-DMZ."},
  {s: "SRV-MON", d: "PF-MASTER", p: "UDP 161 (SNMP)", v: true, w: "Supervision des nœuds pfSense."},
  {s: "DC1", d: "SRV-DMZ", p: "TCP 22", v: true, w: "ADMIN_DMZ_PORTS : administration de SRV-DMZ depuis DC1."},
  {s: "PF-MASTER", d: "PF-BACKUP", p: "pfsync", v: true, w: "Lien dédié 172.16.0.0/30."},
  {s: "Internet", d: "Réseau privé 10.0.0.0/8", p: "Tous", v: false, w: "Block private networks et Block bogon networks sur le WAN."}
];
