// Chapitre 2 : Conception et déploiement.
export default [
{
  id: "architecture", ch: 2, ref: "2.1.1", t: "Architecture : trois zones, un pare-feu redondant",
  sum: "WAN, DMZ et LAN (Admin + Utilisateurs), séparés par deux pfSense en CARP, avec des commutateurs dédiés.",
  analog: "Un aéroport : le parking public (WAN), le hall où le public rencontre les guichets (DMZ), la zone réservée au personnel (LAN Admin) et les salles d'embarquement par compagnie (VLAN). Deux postes de contrôle identiques : si l'un ferme, l'autre prend le relais.",
  simple: [
    "J'ai découpé le réseau en zones, comme les quartiers d'une ville : Internet à l'extérieur, une zone pour les serveurs que le public peut joindre (le site web, la messagerie), une zone pour les serveurs sensibles de l'administration, et une zone pour les ordinateurs des employés.",
    "Entre toutes ces zones, il y a un gardien : le pare-feu. Et il est en double : si le premier tombe en panne, le second prend sa place en quelques secondes.",
    "Chaque zone a son propre commutateur : on ne mélange pas les câbles des zones sensibles."
  ],
  tech: [
    "Trois zones : WAN (Internet simulé), DMZ (services exposés), LAN subdivisé en LAN Administration (AD, supervision) et LAN Utilisateurs (postes, 4 VLAN).",
    "Cluster pfSense actif/passif : PF-MASTER et PF-BACKUP partagent des adresses virtuelles par CARP. Suricata est installé en package sur chaque nœud, pas sur une machine séparée.",
    "RTR-WAN (Cisco c7200) joue l'opérateur et porte le NAT statique des ports 25, 80, 443 vers la VIP WAN. SW-WAN relie routeur et pare-feu sur le même segment, condition nécessaire à CARP."
  ],
  ing: [
    "Décision clé à défendre : DMZ, LAN Admin et LAN Utilisateurs ont chacun une interface pfSense ET un commutateur dédiés. Une frontière protégeant des ressources sensibles ne doit jamais reposer sur une simple séparation VLAN sur un lien partagé : un poste utilisateur compromis (phishing, clé USB) est au moins aussi dangereux qu'un serveur de DMZ.",
    "Les VLAN ne sont utilisés qu'à l'intérieur du LAN Utilisateurs, entre départements de confiance comparable.",
    "Point faible assumé (Analyse critique) : SW-WAN et RTR-WAN restent des points uniques de défaillance. La HA de ce projet porte sur le pare-feu ; en production il faudrait doubler aussi le routeur et le commutateur WAN, et prévoir deux accès opérateur."
  ],
  keys: ["3 zones : WAN, DMZ, LAN (Admin + Utilisateurs)", "Cluster pfSense CARP actif/passif", "1 interface + 1 commutateur par zone", "Suricata en package sur chaque nœud", "SW-WAN, RTR-WAN = points uniques de défaillance"],
  figs: ["2.1", "2.2"],
  quiz: [
    {q: "Pourquoi le LAN Admin et le LAN Utilisateurs n'ont-ils pas un commutateur partagé avec VLAN ?", o: ["Une frontière sensible ne doit pas reposer sur une simple séparation VLAN sur un lien partagé", "Par manque de VLAN disponibles", "Parce que GNS3 l'interdit", "Pour économiser de la mémoire"], a: 0, w: "Section 2.1.1."},
    {q: "Où Suricata est-il installé ?", o: ["En package sur chacun des deux nœuds pfSense", "Sur SRV-MON", "Sur une VM dédiée en DMZ", "Sur RTR-WAN"], a: 0, w: "Il analyse ainsi les flux qui traversent le pare-feu."},
    {q: "Quel équipement porte le NAT statique des ports 25, 80, 443 ?", o: ["RTR-WAN (Cisco c7200)", "PF-BACKUP", "SW-DMZ", "DC1"], a: 0, w: "Section 2.1.1 et 2.2.4."}
  ]
},
{
  id: "laboratoire", ch: 2, ref: "2.1.2", t: "Le laboratoire GNS3 et VMware",
  sum: "Quatorze équipements, 14 Go de mémoire, GNS3 qui pilote VMware.",
  analog: "Une maquette de train électrique : les rails, les gares et les signaux sont réels en miniature. On peut provoquer un accident sans blesser personne.",
  simple: [
    "Nous n'avons pas acheté de matériel : tout tourne sur un seul ordinateur, avec des machines virtuelles (des ordinateurs simulés à l'intérieur de l'ordinateur).",
    "Un logiciel, GNS3, dessine le réseau et relie ces machines comme avec de vrais câbles. Un autre, VMware, fait tourner les machines.",
    "Avantage : nous pouvons tout casser pour tester (arrêter un pare-feu, lancer une attaque) sans risque pour une vraie entreprise."
  ],
  tech: [
    "VMware Workstation Pro (hyperviseur de type 2) exécute les VM ; GNS3 orchestre la topologie et importe chaque VM comme nœud « VMware VM ».",
    "Équipements émulés : 3 commutateurs Cisco c3725 (SW-DMZ, SW-ADMIN, SW-USERS), 1 commutateur Ethernet GNS3 (SW-WAN), routeur Cisco c7200 (RTR-WAN). Kali Linux sur VMnet8 sert de machine d'attaque.",
    "Machines : PF-MASTER et PF-BACKUP (pfSense CE, 2 Go), SRV-DMZ (Debian 13, 1 Go), DC1 (2 Go) et DC2 (1,5 Go) Windows Server, SRV-MON (Zabbix 7.0, 1,5 Go), CLIENT-ADMIN et CLIENT-W10 (Windows 10, 1 Go), Kali (2 Go)."
  ],
  ing: [
    "Trois avantages de l'approche hybride : réutiliser les VM sans reconstruction, un vrai étiquetage 802.1Q grâce aux images Cisco, et pas de virtualisation imbriquée (GNS3 pilote l'hyperviseur de l'hôte).",
    "Ressources : somme des RAM allouées = 14 Go sur un hôte de 16 Go. Les tailles de disque (16, 60, 15, 80 Go) sont des maximums, l'espace réellement occupé est inférieur.",
    "Pourquoi pas Packet Tracer : c'est un simulateur, il imite le comportement et ne peut pas exécuter pfSense, Windows Server ou Suricata. GNS3 émule de vraies images et produit du vrai trafic analysable."
  ],
  keys: ["GNS3 + VMware Workstation Pro (type 2)", "c3725 ×3, c7200, SW-WAN GNS3", "14 Go de RAM allouée sur 16 Go", "Kali 192.168.207.164 sur VMnet8"],
  figs: ["2.2"],
  quiz: [
    {q: "Quel type d'hyperviseur est VMware Workstation Pro ?", o: ["Type 2", "Type 1", "Conteneur", "Émulateur matériel"], a: 0, w: "Installé sur un système existant."},
    {q: "Quelle est la somme des mémoires allouées aux VM ?", o: ["14 Go", "16 Go", "8 Go", "32 Go"], a: 0, w: "Section 2.1.2."},
    {q: "Quel modèle émule le routeur WAN ?", o: ["Cisco c7200", "Cisco c3725", "Cisco 2960", "MikroTik"], a: 0, w: "Tableau 2.1."}
  ]
},
{
  id: "adressage", ch: 2, ref: "2.1.3 et 2.1.5", t: "Plan d'adressage et VLAN /26",
  sum: "Trois adresses par zone (Master, Backup, VIP) et quatre VLAN de 62 postes.",
  analog: "Une rue avec des numéros : chaque maison a son numéro, et la poste de quartier (la passerelle) a un numéro qui ne change jamais, même si l'employé derrière le guichet change. Ce numéro fixe, c'est la VIP.",
  simple: [
    "Chaque machine a une adresse, comme une maison. Chaque zone a sa propre rue.",
    "Le pare-feu a trois adresses dans chaque zone : une pour le premier pare-feu, une pour le second, et une adresse partagée qui suit celui qui travaille. Les ordinateurs n'utilisent que l'adresse partagée : ainsi, quand on change de pare-feu, ils ne s'en rendent pas compte.",
    "La zone des employés est coupée en quatre départements : Direction, Informatique, Comptabilité, Commercial. Chacun a jusqu'à 62 adresses."
  ],
  tech: [
    "WAN 200.100.10.0/29 : RTR-WAN .1, Master .2, Backup .3, VIP .4. DMZ 192.168.10.0/24 : Master .1, Backup .2, VIP .254, SRV-DMZ .10, SW-DMZ .31.",
    "LAN Admin 192.168.20.0/24 : Master .1, Backup .2, VIP .254, DC1 .10, DC2 .12, SRV-MON .20, SW-ADMIN .31, CLIENT-ADMIN .50. pfsync 172.16.0.0/30 : .1 et .2, sans VIP.",
    "LAN Utilisateurs 192.168.30.0/24 découpé en 4 × /26 : VLAN 41 Direction .0/26 (VIP .62), VLAN 42 IT .64/26 (VIP .126), VLAN 43 Comptabilité .128/26 (VIP .190), VLAN 44 Commercial .192/26 (VIP .254)."
  ],
  ing: [
    "Calcul /26 : masque 255.255.255.192, 64 adresses, 62 utilisables. VLAN 41 : réseau .0, hôtes .1 à .62, diffusion .63 ; Master .1, Backup .2, VIP .62 (dernière utilisable), DHCP .20 à .60. VLAN 42 : Master .65, Backup .66, VIP .126 ; VLAN 43 : .129, .130, VIP .190 ; VLAN 44 : .193, .194, VIP .254.",
    "Le /29 WAN : 8 adresses, 6 utilisables (.1 à .6), diffusion .7 ; .5 et .6 libres. Le /30 pfsync : exactement 2 adresses utilisables pour un lien point à point.",
    "Honnêteté : 200.100.10.0/29 est une plage publique simulée, non attribuée à l'entreprise, utilisée uniquement dans le laboratoire isolé. Une plage de documentation (192.0.2.0/24, RFC 5737) serait préférable dans un document réutilisable : le mémoire le dit lui-même."
  ],
  keys: ["Seule la VIP sert de passerelle", "WAN /29 : .1 routeur, .2 Master, .3 Backup, .4 VIP", "VIP .254 en DMZ et LAN Admin", "VLAN 41 à 44 : VIP .62, .126, .190, .254", "/26 = 62 hôtes"],
  figs: ["2.3", "2.4", "2.5"],
  quiz: [
    {q: "Quelle est la VIP CARP du VLAN 43 (Comptabilité) ?", o: ["192.168.30.190", "192.168.30.126", "192.168.30.191", "192.168.30.129"], a: 0, w: "192.168.30.128/26 : utilisables .129 à .190, diffusion .191."},
    {q: "Combien d'adresses utilisables dans un /26 ?", o: ["62", "64", "30", "126"], a: 0, w: "2^6 = 64, moins réseau et diffusion."},
    {q: "Quelle adresse porte la VIP WAN ?", o: ["200.100.10.4", "200.100.10.1", "200.100.10.2", "200.100.10.7"], a: 0, w: ".1 RTR-WAN, .2 Master, .3 Backup, .4 VIP."}
  ]
},
{
  id: "matrice", ch: 2, ref: "2.1.4", t: "Matrice des flux et moindre privilège",
  sum: "Tout ce qui n'est pas écrit est refusé et journalisé.",
  analog: "Une liste d'invités à l'entrée d'une soirée privée : si ton nom n'est pas sur la liste, tu n'entres pas, et le videur note ton passage.",
  simple: [
    "Le pare-feu a une liste précise de ce qui a le droit de passer, de qui vers qui. Tout le reste est interdit et noté dans un journal.",
    "Depuis Internet, on ne peut joindre que le site web et la messagerie. Les employés peuvent lire leurs mails, aller sur le site interne, se connecter à leur compte et aller sur le web. Ils ne peuvent pas toucher les serveurs d'administration."
  ],
  tech: [
    "WAN vers DMZ : TCP 25, 80, 443 vers SRV-DMZ (règles NAT PF_MAIL_SMTP, PF_WEB_HTTP, PF_WEB_HTTPS). WAN vers réseaux privés et bogons : refusé. Tout autre port depuis le WAN (22, 445, 3389) : refusé et journalisé.",
    "DMZ : vers le pare-feu ICMP, DNS 53, NTP 123 ; vers Internet 80 et 443 (PASS_DMZ_WEB_OUT) ; vers les réseaux privés et le pare-feu : refusé (BLOCK_RFC1918_DMZ, BLOCK_SELF_DMZ).",
    "VLAN 41 à 44 : vers SRV-DMZ 587 et 993 (MAIL_PORTS), 80 et 443 (WEB_DMZ) ; vers les DC : ICMP echo et AD_PORTS ; vers Internet 80 et 443 ; vers les autres réseaux privés et le pare-feu : refusé. LAN Admin : SRV-MON vers SRV-DMZ 10050, DC1 vers SRV-DMZ 22, 80, 443, SNMP 161 vers pfSense et SW-DMZ, puis règle par défaut allow LAN to any."
  ],
  ing: [
    "La même matrice s'applique sur les deux nœuds (configuration répliquée par XMLRPC). Le refus par défaut journalise : preuve, 6 entrées « Default deny rule IPv4 (1000000103) » lors du scan de 22, 445, 3389.",
    "Choix volontaire : aucune règle n'autorise l'ICMP des VLAN vers leur propre VIP. Un ping de 192.168.30.62 depuis le VLAN 41 reste sans réponse ; on teste la connectivité vers un DC ou le site web.",
    "Point critiquable : le LAN Admin garde la règle permissive « allow LAN to any ». Défense : c'est la zone d'administration de confiance ; en production on la restreindrait aux flux nécessaires (perspective de durcissement)."
  ],
  keys: ["Refus par défaut journalisé", "WAN : seuls 25, 80, 443 vers SRV-DMZ", "DMZ ne peut pas joindre le LAN", "VLAN : 587, 993, 80, 443, AD_PORTS, web", "Pas de ping vers sa propre VIP (voulu)"],
  figs: ["2.10", "2.11", "2.12", "2.13"],
  quiz: [
    {q: "Un poste du VLAN 41 veut joindre SRV-DMZ sur le port 25. Résultat ?", o: ["Refusé", "Autorisé", "Autorisé seulement la nuit", "Redirigé vers 587"], a: 0, w: "Seuls 587 et 993 sont autorisés pour la messagerie depuis les VLAN (Fig. 3.6)."},
    {q: "Que se passe-t-il pour un flux non listé dans la matrice ?", o: ["Il est refusé et journalisé par la règle par défaut", "Il est autorisé par défaut", "Il est mis en file d'attente", "Il est redirigé vers la DMZ"], a: 0, w: "Principe du moindre privilège."},
    {q: "Pourquoi un ping vers 192.168.30.62 depuis le VLAN 41 ne répond pas ?", o: ["Aucune règle n'autorise l'ICMP vers la VIP : c'est voulu", "La VIP est en panne", "Le VLAN 41 n'existe pas", "Le DHCP est désactivé"], a: 0, w: "Section 2.1.4."}
  ]
},
{
  id: "carp", ch: 2, ref: "2.2.1 à 2.2.3", t: "Haute disponibilité CARP et test de bascule",
  sum: "CARP, pfsync et XMLRPC : la bascule mesurée de 3 à 5 secondes.",
  analog: "Deux pilotes dans un avion : un seul tient le manche, l'autre suit tout en temps réel. Si le premier fait un malaise, le copilote reprend sans que les passagers changent de place.",
  simple: [
    "J'ai deux pare-feu identiques. Un seul travaille, l'autre attend. Ils se parlent en permanence.",
    "Si le premier tombe, le second prend son adresse partagée en quelques secondes. Les ordinateurs continuent d'envoyer leurs données à la même adresse, sans rien changer.",
    "J'ai mesuré la coupure : entre 3 et 5 secondes, et parfois zéro."
  ],
  tech: [
    "Trois composants (Netgate) : CARP partage les adresses IP virtuelles ; pfsync réplique la table d'états des connexions ; XMLRPC recopie la configuration du Master vers le Backup.",
    "Le Master a le skew CARP le plus bas (0), il est donc actif par défaut. Sept VIP CARP : WAN, DMZ, LAN Admin et les quatre VLAN. En normal, 7 VIP MASTER sur PF-MASTER, 7 BACKUP sur PF-BACKUP (Fig. 2.7, 2.8).",
    "Interfaces PF-MASTER : WAN em0, DMZ em1, LAN_ADMIN em2, LAN_USERS em3, SYNC em4, et VLAN 41 à 44 portés par em3 (Fig. 2.6)."
  ],
  ing: [
    "Protocole de test : curl à une requête par seconde depuis le LAN Utilisateurs vers un site externe. Bascule contrôlée Master vers Backup : 0 requête perdue. Retour sur le Master : 1 requête perdue, soit 3 à 4 s. Arrêt brutal du nœud actif : 4 à 5 s. Répété plus de six fois sur plusieurs jours, sans charge réseau.",
    "Essai complémentaire : ping continu vers 192.168.20.254, deux délais d'attente consécutifs (environ 2 s), puis reprise à 1 à 5 ms (Fig. 2.9).",
    "Pourquoi pas zéro seconde en arrêt brutal : le Backup attend de ne plus entendre les annonces CARP du Master avant de se déclarer Master. CARP utilise le protocole IP 112 (même numéro que VRRP) ; pfsync le protocole IP 240. Formulation prudente : durées observées sur maquette, pas une performance garantie."
  ],
  keys: ["CARP = VIP partagées", "pfsync = table d'états", "XMLRPC = configuration", "Skew 0 = Master", "Bascule : 0 s aller, 3 à 4 s retour, 4 à 5 s brutal", "7 VIP"],
  figs: ["2.6", "2.7", "2.8", "2.9"],
  quiz: [
    {q: "Quel composant recopie la configuration du Master vers le Backup ?", o: ["XMLRPC", "pfsync", "CARP", "SNMP"], a: 0, w: "pfsync copie les états, XMLRPC la configuration, CARP partage les VIP."},
    {q: "Combien de temps dure la coupure lors d'un arrêt brutal du nœud actif ?", o: ["4 à 5 secondes", "0 seconde", "30 secondes", "1 minute"], a: 0, w: "Section 2.2.3."},
    {q: "Combien de VIP CARP compte le cluster ?", o: ["7", "4", "3", "9"], a: 0, w: "WAN, DMZ, LAN Admin + 4 VLAN."}
  ]
},
{
  id: "regles-nat", ch: 2, ref: "2.2.4", t: "Règles de filtrage, NAT et alias",
  sum: "NAT statique sur le routeur, NAT sortant sur le cluster, alias pour des règles lisibles.",
  analog: "Le standard téléphonique d'une entreprise : de l'extérieur on appelle un seul numéro, et le standard transfère au bon poste. En sortie, tous les employés appellent en affichant le numéro du standard.",
  simple: [
    "Depuis Internet, on ne voit qu'une adresse. Le routeur renvoie les demandes web et mail vers le bon serveur : c'est la traduction d'adresses.",
    "Dans l'autre sens, quand un employé va sur Internet, il sort avec l'adresse du pare-feu : on ne voit pas son adresse interne.",
    "Pour que les règles restent lisibles, nous donnons des noms aux groupes d'adresses et de ports, par exemple WEB_PORTS pour 80 et 443."
  ],
  tech: [
    "RTR-WAN redirige statiquement TCP 25, 80, 443 vers la VIP WAN du cluster, puis vers SRV-DMZ (192.168.10.10). Le NAT sortant du cluster remplace l'adresse des postes internes par la VIP WAN.",
    "Alias (Tableau 2.5) : DCS (192.168.20.10, .12), WEB_DMZ (192.168.10.10), RFC1918 (10/8, 172.16/12, 192.168/16), PASS_INFRA, SURI_HOME, WEB_PORTS (80, 443), MAIL_PORTS (587, 993), ADMIN_DMZ_PORTS (22, 80, 443), DNS_NTP (53, 123), AD_PORTS (53, 88, 123, 135, 389, 445, 464, 636, 3268, 3269...)."
  ],
  ing: [
    "Conséquence mesurée du NAT sur RTR-WAN : l'adresse source réelle de Kali reste visible pour Suricata, ce qui permet de la bloquer.",
    "Conséquence du NAT sortant : angle mort. L'instance WAN de Suricata ne voit que la VIP WAN pour le trafic sortant (essai 4 : em3 voit 192.168.30.45, em0 voit 200.100.10.4, 142 µs plus tard). Attribuer un incident à un poste interne exige l'instance LAN_USERS, placée avant le NAT.",
    "Intérêt des alias pour la maintenabilité (problématique) : une modification se fait en un seul endroit, et les règles restent lisibles par une petite équipe. Captures en annexe C (Fig. A.7, A.8)."
  ],
  keys: ["NAT statique 25, 80, 443 sur RTR-WAN", "NAT sortant = VIP WAN", "Source réelle de Kali visible : blocage possible", "Angle mort du NAT : instance LAN_USERS", "10 alias"],
  figs: ["2.10", "A.7", "A.8"],
  quiz: [
    {q: "Que contient l'alias MAIL_PORTS ?", o: ["587 et 993", "25 et 110", "143 et 465", "25, 587 et 993"], a: 0, w: "Soumission de courriel et IMAPS."},
    {q: "Pourquoi l'instance WAN de Suricata ne peut pas identifier le poste interne à l'origine d'un flux sortant ?", o: ["Le NAT sortant remplace son adresse par la VIP WAN", "Suricata ne lit pas l'IPv4", "Les VLAN chiffrent le trafic", "Le poste utilise IPv6"], a: 0, w: "Essai 4, angle mort du NAT."},
    {q: "Quelles plages contient l'alias RFC1918 ?", o: ["10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16", "192.168.0.0/24 uniquement", "200.100.10.0/29", "127.0.0.0/8"], a: 0, w: "Les plages privées de la RFC 1918."}
  ]
},
{
  id: "dhcp-vlan", ch: 2, ref: "2.2.5 et 2.2.6", t: "DHCP, DNS et trunk VLAN",
  sum: "pfSense distribue les adresses, les DC résolvent les noms, SW-USERS porte les VLAN.",
  analog: "À l'hôtel, la réception attribue une chambre à chaque client à son arrivée (DHCP) et l'annuaire de l'hôtel donne le numéro de chambre quand on demande un nom (DNS).",
  simple: [
    "Quand un ordinateur d'employé s'allume, il reçoit automatiquement son adresse, l'adresse de sa passerelle et celle du service qui traduit les noms en adresses.",
    "Le commutateur des employés est relié aux deux pare-feu par des liens spéciaux, appelés trunks, qui transportent les quatre départements à la fois, chacun avec son étiquette."
  ],
  tech: [
    "DHCP sur pfSense pour chaque VLAN, passerelle = VIP du VLAN, DNS = DC1 (192.168.20.10) et DC2 (.12), bail 7200 s. Plages : VLAN 41 .20 à .60, VLAN 42 .70 à .124, VLAN 43 .135 à .188, VLAN 44 .200 à .252. pfSense résout l'externe via 1.1.1.1 et 1.0.0.1.",
    "SW-USERS (c3725) : couche 2, sans adresse IP, administré par console GNS3. Fa1/0 trunk vers PF-MASTER, Fa1/1 trunk vers PF-BACKUP, Fa1/2 en accès VLAN 41 vers CLIENT-W10."
  ],
  ing: [
    "Durcissement des trunks : VLAN autorisés limités à 1-2, 41-44 et 1002-1005 (le module impose de garder les VLAN par défaut) ; VLAN natif déplacé de 1 vers 999, sans aucun port d'accès, pour qu'aucune trame non étiquetée ne circule vers le cluster (protection contre le VLAN hopping).",
    "Phrase clé : la séparation en VLAN organise le réseau, mais ce sont les règles des sous-interfaces pfSense qui apportent le cloisonnement effectif.",
    "Restant à faire (recommandation) : shutdown des ports inutilisés Fa1/3 à Fa1/15 encore dans le VLAN 1 ; créer un VLAN de gestion pour administrer les commutateurs en SSH et superviser SW-USERS dans Zabbix. Preuve des étiquettes 41, 43, 44 observées par Suricata (essai 3, trames PVST+)."
  ],
  keys: ["DHCP par VLAN, bail 7200 s", "DNS = DC1 et DC2", "Trunks Fa1/0 et Fa1/1", "VLAN natif 999", "SW-USERS sans IP"],
  figs: ["2.14", "2.15", "2.16"],
  quiz: [
    {q: "Pourquoi le VLAN natif a-t-il été déplacé vers le VLAN 999 ?", o: ["Pour qu'aucune trame non étiquetée ne circule sur les trunks (anti VLAN hopping)", "Pour augmenter le débit", "Parce que le VLAN 1 est payant", "Pour le DHCP"], a: 0, w: "Section 2.2.6."},
    {q: "Quelle est la durée du bail DHCP ?", o: ["7200 secondes (2 heures)", "86400 secondes", "3600 secondes", "300 secondes"], a: 0, w: "Section 2.2.5."},
    {q: "Quels serveurs DNS reçoivent les postes des VLAN ?", o: ["192.168.20.10 et 192.168.20.12", "1.1.1.1 et 1.0.0.1", "8.8.8.8", "La VIP du VLAN"], a: 0, w: "Les DC, pour résoudre entreprise.local."}
  ]
},
{
  id: "dmz", ch: 2, ref: "2.3", t: "La DMZ : SRV-DMZ",
  sum: "Un serveur Debian 13 avec Nginx, Postfix et Dovecot, en HTTPS.",
  analog: "Le guichet d'une banque : le public y vient, mais une vitre et une porte blindée le séparent des coffres. Si quelqu'un casse le guichet, il n'atteint pas les coffres.",
  simple: [
    "Le site web et la messagerie de l'entreprise sont sur un serveur placé dans une zone à part. Le public peut le joindre, mais ce serveur ne peut pas entrer dans le réseau interne.",
    "Le site est en HTTPS (le cadenas). Le navigateur affiche un avertissement car le certificat vient d'une autorité de démonstration interne, pas d'une autorité reconnue mondialement : c'est normal dans une maquette."
  ],
  tech: [
    "SRV-DMZ (192.168.10.10), Debian 13 : Nginx (site statique en HTTPS, redirection 301 de HTTP vers HTTPS), Postfix (SMTP, s'annonce mail.entreprise.local), Dovecot (IMAP/POP).",
    "Certificats d'une autorité interne de démonstration couvrant www.entreprise.local, entreprise.local et mail.entreprise.local."
  ],
  ing: [
    "Regrouper web et messagerie sur un seul serveur répond aux contraintes de ressources de la maquette (1 Go de RAM). En production, on séparerait les rôles : c'est écrit dans le mémoire et dans les limites (pas de redondance de la DMZ).",
    "Preuve d'étanchéité : connexion de SRV-DMZ vers DC1:445 BLOQUÉE (Fig. 3.8). Un serveur de DMZ compromis ne peut pas atteindre le LAN Admin.",
    "L'avertissement « Not secure » est attendu ; en production, certificat d'une autorité reconnue. Ce point figure dans les limites (3.5.1)."
  ],
  keys: ["SRV-DMZ 192.168.10.10, Debian 13", "Nginx, Postfix, Dovecot", "HTTP 301 vers HTTPS", "CA interne de démonstration", "DMZ vers DC1:445 bloqué"],
  figs: ["2.17", "3.8"],
  quiz: [
    {q: "Quels services tournent sur SRV-DMZ ?", o: ["Nginx, Postfix, Dovecot", "Apache, Exim, Courier", "IIS, Exchange", "Zabbix et Suricata"], a: 0, w: "Section 2.3.1."},
    {q: "Pourquoi le navigateur affiche-t-il « Not secure » ?", o: ["Le certificat est émis par une autorité interne de démonstration non reconnue par le poste", "Le site est en HTTP", "TLS est désactivé", "Le serveur est piraté"], a: 0, w: "Comportement attendu dans la maquette."},
    {q: "Que répond le serveur à une requête HTTP ?", o: ["Une redirection 301 vers HTTPS", "Une erreur 404", "Une page en clair", "Une erreur 500"], a: 0, w: "Fig. 3.9."}
  ]
},
{
  id: "ad", ch: 2, ref: "2.4", t: "Active Directory : identités et GPO",
  sum: "Deux contrôleurs répliqués, cinq OU, des GPO, et des tests de redondance et de verrouillage.",
  analog: "Le service du personnel d'une entreprise avec deux bureaux identiques : chaque employé a un badge, des règles s'appliquent par service, et si un bureau ferme, l'autre continue de valider les badges.",
  simple: [
    "Tous les comptes des employés sont dans un annuaire central. Chacun se connecte avec son identifiant, et des règles s'appliquent automatiquement : mot de passe solide, écran qui se verrouille, clés USB bloquées dans certains services.",
    "L'annuaire existe en deux exemplaires sur deux serveurs. J'ai éteint le premier : les employés pouvaient toujours se connecter grâce au second.",
    "Si quelqu'un se trompe 5 fois de mot de passe, le compte est bloqué 30 minutes."
  ],
  tech: [
    "Domaine entreprise.local : DC1 (192.168.20.10) puis DC2 (.12) promu dans le même domaine, DNS intégré. Réplication vérifiée par repadmin /replsummary (0 échec) et /showrepl.",
    "OU : OU_Direction, OU_IT, OU_Comptabilite, OU_Commercial, OU_Serveurs (une OU par VLAN de département).",
    "GPO : Default Domain Policy (10 caractères min, complexité, 42 jours, verrouillage après 5 échecs pendant 30 min) ; GPO_Ecran_Verrouillage (domaine) ; GPO_Restriction_USB (OU_Comptabilite et OU_Commercial) ; GPO-Reduction-Trafic-WAN (domaine)."
  ],
  ing: [
    "La politique de mots de passe des comptes du domaine n'est appliquée que depuis une GPO liée à la racine : d'où la Default Domain Policy, vérifiée par Get-ADDefaultDomainPasswordPolicy (Fig. 2.21). Pour une politique différente par groupe, il faudrait un PSO.",
    "Test de redondance : DC1 arrêté, nltest /dsgetdc:entreprise.local désigne DC2 (rôles KDC, LDAP) ; klist montre le TGT délivré par DC2. %LOGONSERVER% affiche encore DC1 car elle est fixée à l'ouverture de session (piège de jury sur la Fig. 2.23).",
    "Test de verrouillage : compte tests.verrou, six net use avec un mauvais mot de passe : 5 × erreur 1326, puis 1909 (compte verrouillé) ; Get-ADUser LockedOut True, BadLogonCount 5. GPO USB vérifiée par gpresult /r pour s.diaw (OU_Commercial). Incident résolu : SID dupliqué du DC2 cloné (Sysprep)."
  ],
  keys: ["entreprise.local, DC1 .10 et DC2 .12", "repadmin : 0 échec", "5 OU", "10 car., complexité, 42 j, 5 échecs / 30 min", "1326 puis 1909", "nltest et klist : DC2 prend le relais"],
  figs: ["2.18", "2.19", "2.20", "2.21", "2.22", "2.23", "2.24", "2.25"],
  quiz: [
    {q: "Quelle erreur signale un compte verrouillé ?", o: ["1909", "1326", "5", "403"], a: 0, w: "1326 = mauvais identifiants, 1909 = compte verrouillé."},
    {q: "Pourquoi %LOGONSERVER% affiche encore DC1 alors que DC1 est arrêté ?", o: ["Elle est fixée à l'ouverture de session", "DC1 est encore allumé", "La réplication a échoué", "C'est un bug de Windows 10"], a: 0, w: "nltest et klist prouvent l'usage de DC2."},
    {q: "À quelles OU est liée GPO_Restriction_USB ?", o: ["OU_Comptabilite et OU_Commercial", "Tout le domaine", "OU_IT", "OU_Direction"], a: 0, w: "Tableau 2.8."}
  ]
}
];
