# Génère assets/data/lessons0.js (chapitre « Les bases ») et ajoute la révision du 18 décembre
# au script oral, aux questions du jury et à la base de recherche. Relançable sans doublon.
import json, re, os
D = os.path.join(os.path.dirname(__file__), '..', 'assets', 'data')

def q(q, o, w): return {"q": q, "o": o, "a": 0, "w": w}

L = [
{"id": "b-osi", "ref": "Bases 1", "t": "Les modèles OSI et TCP/IP, TCP et UDP",
 "sum": "Sept couches pour expliquer, quatre pour fonctionner ; TCP vérifie, UDP envoie sans vérifier.",
 "analog": "Une lettre : on l'écrit (application), on la met sous enveloppe avec l'adresse (réseau), le facteur la porte (liaison), sur la route (physique).",
 "simple": ["On découpe la communication en couches : chaque couche fait un seul travail et s'appuie sur celle du dessous.",
            "Pour retenir l'ordre de 1 à 7 : « Pour Le Réseau, Tout Se Passe Automatiquement » (Physique, Liaison, Réseau, Transport, Session, Présentation, Application).",
            "TCP, c'est le colis recommandé : on vérifie que tout est arrivé. UDP, c'est la carte postale : plus rapide, sans vérification."],
 "tech": ["Couche 2 : adresses MAC, commutateurs, VLAN. Couche 3 : adresses IP, routage (pfSense entre les zones). Couche 4 : TCP, UDP et les ports (25, 80, 443 publiés). Couche 7 : HTTP, DNS, SMTP.",
          "TCP ouvre la connexion en trois étapes : SYN, SYN-ACK, ACK. Web, courriel, SSH. UDP : DNS, DHCP, NTP.",
          "Le modèle TCP/IP réel a quatre couches : accès réseau (OSI 1 et 2), Internet (3), transport (4), application (5 à 7)."],
 "ing": ["La règle Suricata 9000001 compte les paquets SYN : vingt SYN en dix secondes depuis une même source = balayage de ports.",
         "Piège : pfsync n'utilise ni TCP ni UDP. C'est un protocole IP à part entière (numéro 240), comme CARP (numéro 112). Ne jamais dire « UDP 6000 »."],
 "keys": ["OSI = 7 couches, TCP/IP = 4", "Couche 2 = MAC, couche 3 = IP, couche 4 = ports", "TCP : SYN, SYN-ACK, ACK", "pfsync = protocole IP 240, CARP = 112"],
 "figs": [], "quiz": [
   q("À quelle couche OSI travaille un commutateur ?", ["Couche 2 (liaison)", "Couche 3 (réseau)", "Couche 4 (transport)", "Couche 7 (application)"], "Il décide avec les adresses MAC."),
   q("Quel protocole transporte pfsync ?", ["Aucun : pfsync est le protocole IP numéro 240", "UDP 6000", "TCP 443", "UDP 514"], "Comme CARP (112), pfsync a son propre numéro de protocole IP."),
   q("Que compte la règle Suricata 9000001 ?", ["Les paquets SYN d'une même source", "Les paquets UDP", "Les requêtes DNS", "Les courriels"], "Vingt SYN en dix secondes.")]},
{"id": "b-ip", "ref": "Bases 2", "t": "Adresse IP, masque et notation CIDR",
 "sum": "Une adresse IP = la rue (réseau) + la maison (hôte). Le masque dit où s'arrête la rue.",
 "analog": "L'adresse postale : la rue est commune à tous les voisins, le numéro de maison est propre à chacun.",
 "simple": ["Une adresse IPv4, c'est 4 nombres de 0 à 255, par exemple 192.168.20.10, l'adresse de DC1.",
            "Le masque sépare la partie réseau de la partie machine. /24 veut dire : 24 bits pour le réseau, 8 pour les machines, donc 256 adresses.",
            "Plus le chiffre après le / est grand, plus le réseau est petit."],
 "tech": ["255.255.255.0 = /24 = 256 adresses. 255.255.255.192 = /26 = 64 adresses. 255.255.255.248 = /29 = 8 adresses. 255.255.255.252 = /30 = 4 adresses.",
          "Adresse MAC : 48 bits, gravée sur la carte réseau, utile dans le réseau local (couche 2). Adresse IP : logique, utile pour traverser les réseaux (couche 3).",
          "Dans le projet : DMZ et LAN Admin en /24, VLAN utilisateurs en /26, WAN en /29, lien pfsync en /30."],
 "ing": ["Le choix des masques suit le besoin : /30 pour relier exactement deux pare-feu, /26 pour un service de PME (62 postes), /24 pour les zones serveurs, larges et lisibles."],
 "keys": ["IP = réseau + hôte", "/24 = 256, /26 = 64, /29 = 8, /30 = 4", "MAC = couche 2, IP = couche 3"],
 "figs": [], "quiz": [
   q("Combien d'adresses dans un /26 ?", ["64", "256", "32", "128"], "2 puissance 6."),
   q("Quel masque correspond à /29 ?", ["255.255.255.248", "255.255.255.240", "255.255.255.192", "255.255.255.252"], "256 moins 8."),
   q("Pourquoi un /30 pour le lien pfsync ?", ["Il donne exactement deux adresses utilisables pour deux pare-feu", "C'est obligatoire pour CARP", "Pour avoir une diffusion", "Pour le NAT"], "172.16.0.1 et 172.16.0.2.")]},
{"id": "b-adr", "ref": "Bases 3", "t": "Adresse réseau, diffusion et passerelle",
 "sum": "La première adresse nomme le réseau, la dernière parle à tous, la passerelle est la porte de sortie.",
 "analog": "Le nom de la rue (réseau), le haut-parleur du quartier (diffusion), la porte de sortie de la maison (passerelle).",
 "simple": ["Dans chaque réseau, deux adresses ne vont jamais à une machine : la première, qui désigne le réseau, et la dernière, la diffusion, qui touche tout le monde.",
            "La passerelle, c'est l'adresse du routeur qui fait sortir le trafic vers les autres réseaux.",
            "Chez nous, la passerelle est une adresse virtuelle (VIP) qui suit le pare-feu actif : la bascule est invisible pour les postes."],
 "tech": ["VLAN 41 (192.168.30.0/26) : réseau .0, PF-MASTER .1, PF-BACKUP .2, postes DHCP .20 à .60, passerelle VIP .62, diffusion .63.",
          "DMZ et LAN Admin : passerelle .254 (VIP). WAN : VIP 200.100.10.4.",
          "Image de la VIP : le numéro unique d'un standard téléphonique, quel que soit l'agent qui décroche."],
 "ing": ["La passerelle n'est pas une adresse réservée par le calcul : c'est un choix de l'administrateur. La déclarer sur l'adresse physique du Master serait une erreur : à sa panne, les postes perdraient leur sortie."],
 "keys": ["Réseau = 1re adresse, diffusion = dernière", "Passerelle = VIP CARP", "VLAN 41 : .62 passerelle, .63 diffusion"],
 "figs": ["2.4", "2.5"], "quiz": [
   q("Quelle est l'adresse de diffusion du VLAN 41 ?", ["192.168.30.63", "192.168.30.62", "192.168.30.255", "192.168.30.0"], "Le réseau suivant commence à .64."),
   q("Pourquoi la passerelle est-elle une VIP ?", ["Elle suit le pare-feu actif, la bascule est transparente", "Elle est plus rapide", "Elle évite le NAT", "Elle remplace le DHCP"], "Section CARP."),
   q("Quelle est la passerelle de la DMZ ?", ["192.168.10.254", "192.168.10.1", "192.168.10.10", "192.168.10.62"], "VIP .254.")]},
{"id": "b-nat", "ref": "Bases 4", "t": "Adresses privées, publiques et NAT",
 "sum": "Privé à l'intérieur, public sur Internet ; le NAT traduit de l'un à l'autre.",
 "analog": "Les numéros de bureau d'un immeuble (privés) et le numéro du standard de l'entreprise (public).",
 "simple": ["Une adresse publique est unique sur Internet. Une adresse privée est réutilisable dans toutes les entreprises, mais n'est jamais routée sur Internet.",
            "Les trois plages privées : 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16 (RFC 1918).",
            "Le NAT remplace l'adresse privée d'un poste par l'adresse publique du pare-feu quand il sort sur Internet."],
 "tech": ["Projet : 192.168.x.x pour les zones, 172.16.0.0/30 pour pfsync. Les zones sortent avec la VIP WAN 200.100.10.4 (NAT sortant).",
          "NAT entrant (redirection de ports) : seuls 25, 80 et 443 sont publiés vers SRV-DMZ (192.168.10.10).",
          "Preuve : Suricata voit 192.168.30.45 côté LAN, puis 200.100.10.4 côté WAN, 142 microsecondes plus tard."],
 "ing": ["Piège : 200.100.10.0/29 est une plage publique réelle, utilisée seulement dans le labo isolé. Ne pas dire qu'elle « n'appartient à personne ». Bonne pratique : une plage de documentation (RFC 5737), par exemple 192.0.2.0/24.",
         "Piège vécu : l'option WAN « Block private networks » bloquait VMnet8 (192.168.207.0/24, privé, qui sert d'Internet simulé). Désactivée le temps du test swaks, puis réactivée."],
 "keys": ["RFC 1918 : 10/8, 172.16/12, 192.168/16", "NAT sortant via VIP WAN 200.100.10.4", "200.100.10.0/29 = plage publique réelle, labo isolé", "Block private networks et VMnet8"],
 "figs": [], "quiz": [
   q("La plage 200.100.10.0/29 est-elle privée ?", ["Non, c'est une plage publique réelle utilisée seulement dans le labo isolé", "Oui, RFC 1918", "Oui, c'est une plage de documentation", "Elle n'appartient à personne"], "La bonne pratique serait 192.0.2.0/24 (RFC 5737)."),
   q("Pourquoi le premier test swaks a-t-il échoué ?", ["« Block private networks » bloquait VMnet8, privé", "Postfix était arrêté", "Suricata a bloqué Kali", "Le DNS ne répondait pas"], "Option désactivée le temps du test, puis réactivée."),
   q("Quelle plage privée sert au lien pfsync ?", ["172.16.0.0/30", "10.0.0.0/30", "192.168.207.0/24", "200.100.10.0/29"], "Plage 172.16.0.0/12.")]},
{"id": "b-calc", "ref": "Bases 5", "t": "Calculer un sous-réseau en 4 étapes",
 "sum": "Taille du bloc, adresse réseau, diffusion, plage utilisable : tout se fait de tête.",
 "analog": "Découper une rue de 256 maisons en 4 quartiers de 64.",
 "simple": ["1. Taille du bloc : 2 puissance (32 moins le CIDR). Pour /26 : 64.",
            "2. Les réseaux /26 commencent à .0, .64, .128, .192. 3. La diffusion = début du réseau suivant moins 1. 4. Les machines vont de réseau + 1 à diffusion − 1.",
            "Hôtes utilisables = adresses − 2. Masque : dernier octet = 256 − taille du bloc (256 − 64 = 192)."],
 "tech": ["VLAN 41 Direction : 192.168.30.0/26 (.1 à .62, diffusion .63). VLAN 42 IT : .64/26 (.65 à .126, diffusion .127).",
          "VLAN 43 Comptabilité : .128/26 (.129 à .190, diffusion .191). VLAN 44 Commercial : .192/26 (.193 à .254, diffusion .255).",
          "Pourquoi 4 ? 2 bits empruntés = 2² = 4 sous-réseaux, un par service."],
 "ing": ["Exercice : 192.168.30.100/26 appartient au VLAN 42 (100 est entre 64 et 127). Un /27 a 30 hôtes. Un /28 a pour masque 255.255.255.240."],
 "keys": ["Bloc = 2^(32 − CIDR)", "Hôtes = bloc − 2", "Masque = 256 − bloc", "4 × /26 dans 192.168.30.0/24"],
 "figs": ["2.4"], "quiz": [
   q("À quel VLAN appartient 192.168.30.100 ?", ["VLAN 42", "VLAN 41", "VLAN 43", "VLAN 44"], "Entre .64 et .127."),
   q("Combien d'hôtes dans un /27 ?", ["30", "32", "62", "14"], "2^5 − 2."),
   q("Diffusion de 192.168.30.128/26 ?", ["192.168.30.191", "192.168.30.255", "192.168.30.190", "192.168.30.127"], "Réseau suivant .192, moins 1.")]},
{"id": "b-l2", "ref": "Bases 6", "t": "Switch, routeur, ARP, VLAN et trunk",
 "sum": "Le switch livre dans un réseau avec les MAC, le routeur passe d'un réseau à l'autre avec les IP ; le VLAN cloisonne.",
 "analog": "Des bureaux cloisonnés sur un même étage : pour aller chez le voisin, on passe par l'accueil (le pare-feu).",
 "simple": ["Le switch apprend quelle MAC est derrière quel port (table MAC) et envoie chaque trame au bon port.",
            "ARP trouve la MAC à partir de l'IP : « Qui a 192.168.30.62 ? », et le pare-feu actif répond.",
            "Un VLAN découpe un switch physique en plusieurs réseaux isolés. Nous en avons 4, un par service."],
 "tech": ["Port access : un seul VLAN, pour un poste. Port trunk : plusieurs VLAN étiquetés 802.1Q, entre SW-USERS et chaque pare-feu.",
          "Routage inter-VLAN : pfSense a une sous-interface par VLAN et applique ses règles au passage.",
          "La VIP CARP a une MAC virtuelle : à la bascule, le Backup l'annonce et les postes continuent sans rien changer."],
 "ing": ["Durcissement : VLAN natif déplacé sur le 999, inutilisé, contre le saut de VLAN, et seuls les VLAN nécessaires autorisés sur les trunks.",
         "Suricata a vu les BPDU PVST+ des switchs Cisco avec les étiquettes 41, 43 et 44 : preuve que l'interface parente voit les trames étiquetées."],
 "keys": ["Switch = MAC (couche 2), routeur = IP (couche 3)", "Trunk 802.1Q, access = 1 VLAN", "VLAN natif 999", "VIP = MAC virtuelle"],
 "figs": ["2.4"], "quiz": [
   q("Pourquoi déplacer le VLAN natif sur le 999 ?", ["Contre l'attaque par saut de VLAN", "Pour accélérer le trunk", "Pour le DHCP", "Pour CARP"], "VLAN inutilisé."),
   q("Que transporte un port trunk ?", ["Plusieurs VLAN étiquetés 802.1Q", "Un seul VLAN", "Uniquement la VIP", "Le trafic pfsync"], "Lien SW-USERS vers pare-feu."),
   q("À quoi sert ARP ?", ["Trouver la MAC à partir de l'IP", "Donner une IP", "Traduire un nom en IP", "Chiffrer le trafic"], "Requête en diffusion.")]},
{"id": "b-svc", "ref": "Bases 7", "t": "DHCP, DNS, Active Directory, Kerberos, NTP",
 "sum": "DHCP donne l'adresse, DNS traduit les noms, AD gère les comptes, Kerberos prouve l'identité, NTP met tout le monde à l'heure.",
 "analog": "L'accueil de l'hôtel qui remet une clé (DHCP), le répertoire téléphonique (DNS), le bracelet du parc d'attractions (Kerberos).",
 "simple": ["DHCP en 4 étapes, DORA : Discover, Offer, Request, Ack. Ports UDP 67 et 68.",
            "DNS traduit un nom en adresse IP, port 53. Sans DNS, un poste ne trouve pas son contrôleur de domaine.",
            "Kerberos : on reçoit un bracelet à l'entrée (le TGT), puis un ticket par manège (ticket de service). Port 88."],
 "tech": ["DHCP sur pfSense, une étendue par VLAN : VLAN 41 distribue .20 à .60, passerelle .62, DNS DC1 et DC2.",
          "AD : domaine entreprise.local, DC1 (192.168.20.10) et DC2 (192.168.20.12), tous deux catalogue global, réplication à 0 échec, une OU par service.",
          "LDAP : protocole de l'annuaire, port 389 (636 en LDAPS). NTP : SRV-DMZ synchronisé sur la VIP DMZ 192.168.10.254."],
 "ing": ["DC1 arrêté : nltest renvoie DC2 et klist montre le TGT délivré par DC2. Verrouillage : 5 erreurs 1326, puis 1909 au 6e essai.",
         "La réplication n'est pas une sauvegarde : une suppression est répliquée aussi."],
 "keys": ["DORA", "DNS 53, Kerberos 88, LDAP 389", "DC1 .10, DC2 .12", "Réplication ≠ sauvegarde"],
 "figs": [], "quiz": [
   q("Que signifie DORA ?", ["Discover, Offer, Request, Ack", "Domain, Object, Role, Access", "DNS, OU, Réplication, Annuaire", "Deny, Open, Route, Allow"], "Les 4 échanges DHCP."),
   q("Qui délivre le TGT quand DC1 est arrêté ?", ["DC2", "PF-MASTER", "SRV-MON", "Personne"], "Prouvé par klist."),
   q("La réplication AD remplace-t-elle une sauvegarde ?", ["Non, une suppression est répliquée aussi", "Oui", "Seulement pour les GPO", "Seulement avec deux DC"], "Il faut une sauvegarde à part.")]},
{"id": "b-sec", "ref": "Bases 8", "t": "Pare-feu, DMZ, IDS et IPS",
 "sum": "Le pare-feu filtre, la DMZ isole ce qui est exposé, l'IDS alerte, l'IPS bloque.",
 "analog": "Le vigile avec sa liste (pare-feu), le hall d'accueil d'une banque (DMZ), la caméra (IDS) et le vigile qui ferme la porte (IPS).",
 "simple": ["Tout ce qui n'est pas explicitement autorisé est refusé : c'est le refus par défaut.",
            "La DMZ accueille les serveurs visibles depuis Internet. Si l'un est piraté, l'attaquant reste coincé dans la DMZ.",
            "Un IDS détecte et alerte ; un IPS détecte et bloque."],
 "tech": ["pfSense est à états (stateful) : il se souvient des connexions ouvertes. Il lit les règles de haut en bas, la première qui correspond s'applique, sur l'interface d'entrée du trafic.",
          "Depuis Internet, seuls 25, 80 et 443 sont ouverts ; 22, 445 et 3389 sont filtrés. La DMZ ne joint le LAN que pour le DNS.",
          "Suricata : règles Emerging Threats + règle 9000001, instances WAN, DMZ et LAN_USERS sur les deux nœuds. Alerte vers 5 s, blocage vers 6 s."],
 "ing": ["Pass List : nos propres réseaux ne sont jamais bloqués, sinon Suricata pourrait couper le réseau lui-même. Mode legacy : quelques paquets passent avant le blocage.",
         "Angle mort du NAT : sur le WAN, la source n'est plus que la VIP 200.100.10.4 ; d'où une instance sur LAN_USERS."],
 "keys": ["Refus par défaut", "Première règle qui correspond", "IDS alerte, IPS bloque", "25, 80, 443 ouverts ; 22, 445, 3389 filtrés"],
 "figs": [], "quiz": [
   q("Dans quel ordre pfSense lit-il les règles ?", ["De haut en bas, la première qui correspond s'applique", "De bas en haut", "La plus précise d'abord", "Au hasard"], "Une règle trop large en haut annule le reste."),
   q("Quelle est la différence entre IDS et IPS ?", ["L'IDS alerte, l'IPS bloque", "L'IDS bloque, l'IPS alerte", "Aucune", "L'IPS ne lit pas les règles"], "Suricata fait les deux."),
   q("Pourquoi une instance Suricata sur LAN_USERS ?", ["Après le NAT, le WAN ne voit plus que la VIP comme source", "Pour CARP", "Pour le DHCP", "Pour économiser la mémoire"], "Angle mort du NAT.")]},
{"id": "b-virt", "ref": "Bases 9", "t": "Virtualisation, GNS3 et VMware",
 "sum": "9 machines virtuelles sur un ordinateur de 16 Go, reliées par GNS3, sans aucun achat.",
 "analog": "Un immeuble d'appartements sur un seul terrain : chaque famille a son logement, tout partage le même sol.",
 "simple": ["Virtualiser, c'est faire tourner plusieurs ordinateurs simulés sur un seul ordinateur réel.",
            "Hyperviseur de type 1 : directement sur le matériel (ESXi, Proxmox, Hyper-V). Type 2 : comme une application (VMware Workstation, notre choix, VirtualBox).",
            "Un snapshot est une photo de la machine pour revenir en arrière : nous en avons pris un avant chaque étape critique."],
 "tech": ["GNS3 dessine la topologie et émule les équipements Cisco (c7200 pour RTR-WAN, c3725 pour les switchs) ; VMware fait tourner pfSense, Windows Server, Debian, Windows 10 et Kali.",
          "GNS3 pilote directement les VM VMware : pas de virtualisation imbriquée, moins de mémoire consommée.",
          "VMnet8 (NAT VMware) = Internet simulé : 192.168.207.0/24, passerelle .2, RTR-WAN .10, Kali .164."],
 "ing": ["Limite honnête : une maquette sur un seul ordinateur prouve le fonctionnement, pas la tenue sous forte charge."],
 "keys": ["Type 1 = bare-metal, type 2 = hébergé", "9 VM, 14 équipements, 16 Go", "VMnet8 = Internet simulé", "Snapshot avant chaque étape critique"],
 "figs": ["2.2"], "quiz": [
   q("VMware Workstation est un hyperviseur de quel type ?", ["Type 2 (hébergé)", "Type 1 (bare-metal)", "Ce n'est pas un hyperviseur", "Type 3"], "Il s'installe comme une application."),
   q("Quel réseau joue l'Internet simulé ?", ["VMnet8, 192.168.207.0/24", "200.100.10.0/29", "172.16.0.0/30", "192.168.20.0/24"], "Kali y est placée."),
   q("Pourquoi GNS3 avec VMware plutôt qu'une VM GNS3 seule ?", ["Pas de virtualisation imbriquée, moins de mémoire", "C'est gratuit", "Pour avoir Suricata", "Pour le DHCP"], "GNS3 pilote directement l'hyperviseur.")]},
]
for l in L: l["ch"] = 0
open(os.path.join(D, 'lessons0.js'), 'w').write(
    "// Chapitre « Les bases » : révision du 18 décembre (document « Bataille finale »). Généré par build/gen_bases.py.\nexport default " + json.dumps(L, ensure_ascii=False) + ";\n")

# ---- script oral : remarques de l'encadreur (segmentation, audit, limites) ----
p = os.path.join(D, 'script.js'); s = open(p).read()
S = json.loads(s[s.index('['):s.rindex(']') + 1])
upd = {
 13: {"q": "La plage WAN 200.100.10.0/29 est une plage publique réelle, utilisée uniquement dans le laboratoire isolé pour imiter un vrai WAN. En bonne pratique, on utiliserait une plage de documentation comme 192.0.2.0/24 (RFC 5737)."},
 15: {"say": ["Pourquoi segmenter ? Dans un réseau plat, tous les postes sont dans le même réseau : un seul poste infecté peut atteindre tous les autres. Segmenter, c'est découper le réseau pour qu'un incident reste enfermé là où il commence.",
              "Nous l'avons fait à deux niveaux. D'abord les zones : DMZ, administration, utilisateurs, chacune avec son commutateur et son interface sur le pare-feu. Ensuite, à l'intérieur du LAN Utilisateurs : quatre VLAN, un par service. Direction 41, IT 42, Comptabilité 43, Commercial 44.",
              "Un VLAN, c'est un réseau séparé sur un même commutateur, comme des bureaux cloisonnés sur un même étage. Chaque VLAN a son sous-réseau en /26, soit 62 postes possibles, et correspond à une unité d'organisation dans l'annuaire.",
              "Les quatre VLAN rejoignent le pare-feu par un seul câble, le trunk, où chaque trame porte l'étiquette de son VLAN. Nous l'avons durci : VLAN natif déplacé sur le 999, inutilisé, contre le saut de VLAN, et seuls les VLAN nécessaires autorisés.",
              "Résultat : un poste de la Direction ne joint la Comptabilité qu'en passant par le pare-feu, et c'est lui qui décide."],
      "tip": "Remarque de l'encadreur (18 déc.) : prendre le temps. Pourquoi, comment, preuve. Montrez « native vlan 999 » et « allowed vlan » sur la capture de gauche, puis la liste des VLAN à droite.", "dur": 80},
 17: {"say": ["Le réseau découpé, il faut décider qui parle à qui. Le principe : tout ce qui n'est pas explicitement autorisé est refusé.",
              "Trois règles. Un : depuis Internet, seuls 25, 80 et 443 sont publiés, uniquement vers le serveur de la DMZ. Deux : Internet n'atteint jamais le réseau interne. Trois : la DMZ ne joint pas le LAN, sauf pour le DNS. Si le serveur web est piraté, l'attaquant reste enfermé dans la DMZ.",
              "Et chaque refus est enregistré : on sait qui a tenté quoi."],
      "tip": "Pause après « est refusé ». Montrez le cadre vert de la capture WAN (25, 80, 443), puis les cadres rouges de la capture DMZ.", "dur": 55},
 24: {"say": ["Concevoir une sécurité ne suffit pas : il faut vérifier qu'elle fonctionne. Nous avons suivi le guide NIST SP 800-115 en trois étapes : voir ce qui est exposé, vérifier les règles, puis corriger et contrôler à nouveau. Sans exploitation de failles : c'est un contrôle, pas une attaque.",
              "Vu de l'extérieur : Kali est placée sur l'Internet simulé, comme un attaquant. Nmap frappe à chaque porte. Trois sont ouvertes : 25, 80 et 443, exactement celles prévues. Les portes d'administration, 22 pour SSH, 445 pour le partage Windows, 3389 pour le bureau à distance, sont filtrées.",
              "Vu de l'intérieur : un poste du VLAN 41 lit et envoie son courriel par les ports 587 et 993, mais il ne peut ni utiliser le port 25, réservé aux serveurs, ni administrer la DMZ ou le pare-feu. Et la DMZ ne peut pas joindre le contrôleur de domaine. La matrice est respectée dans les deux sens."],
      "tip": "Remarque de l'encadreur (18 déc.) : annoncer d'abord la méthode en trois étapes. Énoncez les numéros en montrant chaque pastille : 25, 80, 443, puis 22, 445, 3389.", "dur": 65},
 25: {"say": ["Troisième étape, corriger. Quatre corrections. Le serveur proposait vingt-cinq suites de chiffrement TLS, il n'en propose plus que trois, modernes. HSTS impose désormais le HTTPS au navigateur. La commande VRFY, qui permettait de deviner les comptes, est désactivée. Et le relais de messagerie vers l'extérieur, exploitable pour du spam, est refusé définitivement.",
              "Après chaque correction, nous avons relancé le test. C'est un contrôle technique : vérifier, corriger, contrôler à nouveau."],
      "dur": 50},
 28: {"say": ["Ces résultats valent pour la maquette. Trois limites, que nous assumons comme des choix de périmètre.",
              "Un : tout tourne sur un seul ordinateur. Nous avons prouvé que ça fonctionne, pas que ça tient la charge de cinquante utilisateurs. D'où : valider sur du matériel réel, celui chiffré dans l'estimation de coût.",
              "Deux : nous n'avons pas mesuré les fausses alertes de Suricata, c'est-à-dire du trafic normal pris pour une attaque. D'où : centraliser les journaux du pare-feu, de Suricata et de l'annuaire dans un SIEM, pour croiser les événements et trier les vraies alertes.",
              "Trois : l'audit vérifie sans attaquer. Or la menace la plus fréquente reste le vol de mot de passe. D'où : la double authentification, et un accès VPN pour les employés à distance."],
      "tip": "Remarque de l'encadreur (18 déc.) : relier chaque limite à sa perspective. Ton posé, regardez le jury à chaque « d'où ».", "dur": 60},
}
for x in S:
    if x["n"] in upd: x.update(upd[x["n"]])
open(p, 'w').write("export default " + json.dumps(S, ensure_ascii=False) + ";\n")

# ---- questions du jury : partie 21 ----
p = os.path.join(D, 'qa.js'); s = open(p).read()
pre, body = s[:s.index('{')], s[s.index('{'):s.rindex('}') + 1]
Q = json.loads(body)
TITLE = "Partie 21. Dernière ligne droite (18 décembre)"
if not any(pt["t"] == TITLE for pt in Q["parts"]):
    Q["parts"].append({"t": TITLE, "secs": [{"t": "Remarques de l'encadreur", "notes": [], "items": []}, {"t": "Bases et pièges", "notes": [], "items": []}]})
pi = [i for i, pt in enumerate(Q["parts"]) if pt["t"] == TITLE][0]
Q["qs"] = [x for x in Q["qs"] if x.get("p") != pi]
new = [
 ("M", "Expliquez votre segmentation.", ["Pourquoi : dans un réseau plat, un seul poste infecté atteint tous les autres ; segmenter enferme l'incident là où il commence.", "Comment : deux niveaux. Trois zones (DMZ, administration, utilisateurs), chacune avec son commutateur et son interface pfSense ; puis quatre VLAN en /26 dans le LAN Utilisateurs, un par service, reliés par un trunk 802.1Q durci (VLAN natif 999, VLAN autorisés limités).", "Preuve : un poste du VLAN 41 ne joint pas le VLAN 43 sans passer par le pare-feu ; depuis Internet, seuls 25, 80 et 443 sont visibles."], "Remarques de l'encadreur"),
 ("M", "Expliquez votre démarche d'audit.", ["Guide NIST SP 800-115, sans exploitation de failles, en trois étapes : voir ce qui est exposé (nmap depuis Kali : 25, 80, 443 ouverts ; 22, 445, 3389 filtrés), vérifier les règles de l'intérieur (VLAN 41 : 587 et 993 OK, 25 et SSH refusés ; DMZ vers DC1 bloqué), corriger puis contrôler à nouveau.", "Quatre corrections : TLS de 25 suites à 3, HSTS activé, VRFY désactivé, relais SMTP en refus définitif (554)."], "Remarques de l'encadreur"),
 ("M", "Quelles sont vos limites et vos perspectives ?", ["Trois paires. Maquette sur un seul ordinateur, sans test de charge : valider sur du matériel réel.", "Fausses alertes de Suricata non mesurées : centraliser les journaux dans un SIEM.", "Audit sans exploitation : double authentification et accès VPN, car le vol de mot de passe reste la menace la plus fréquente."], "Remarques de l'encadreur"),
 ("B", "Qu'est-ce qu'une passerelle par défaut ?", ["L'adresse du routeur qui fait sortir le trafic vers les autres réseaux. Chez nous, la VIP CARP de chaque zone : .254 pour la DMZ et l'administration, .62 pour le VLAN 41."], "Bases et pièges"),
 ("B", "Quelle est l'adresse de diffusion du VLAN 41 ?", ["192.168.30.63 : la dernière adresse du réseau 192.168.30.0/26. Un message envoyé là touche toutes les machines du VLAN."], "Bases et pièges"),
 ("B", "Quelles sont les plages d'adresses privées ?", ["10.0.0.0/8, 172.16.0.0/12 et 192.168.0.0/16 (RFC 1918). Elles ne sont jamais routées sur Internet ; le NAT fait le lien avec l'adresse publique."], "Bases et pièges"),
 ("J", "Votre plage WAN 200.100.10.0/29 est-elle privée ?", ["Non. C'est une plage publique réelle, utilisée uniquement dans le laboratoire isolé pour imiter un vrai WAN. En bonne pratique, j'utiliserais une plage de documentation comme 192.0.2.0/24 (RFC 5737). Ne pas dire qu'elle « n'appartient à personne »."], "Bases et pièges"),
 ("J", "pfsync utilise quel port ?", ["Aucun. pfsync est un protocole IP à part entière (numéro 240), comme CARP (numéro 112). Il circule sur le lien dédié 172.16.0.0/30."], "Bases et pièges"),
 ("J", "Pourquoi votre premier test de messagerie depuis Kali a-t-il échoué ?", ["L'option WAN « Block private networks » de pfSense rejetait VMnet8 (192.168.207.0/24), plage privée qui sert d'Internet simulé. Désactivée le temps du test, puis réactivée."], "Bases et pièges"),
 ("B", "Pourquoi un /30 pour le lien pfsync ?", ["Il relie exactement deux machines et donne exactement deux adresses utilisables : 172.16.0.1 et 172.16.0.2."], "Bases et pièges"),
]
nid = max(x["id"] for x in Q["qs"]) + 1
for lv, qq, a, sec in new:
    Q["qs"].append({"id": nid, "lvl": lv, "q": qq, "a": a, "p": pi, "s": sec}); nid += 1
open(p, 'w').write(pre + json.dumps(Q, ensure_ascii=False) + ";\n")

# ---- base de recherche de l'IA ----
p = os.path.join(D, 'kb.js'); s = open(p).read()
K = json.loads(s[s.index('['):s.rindex(']') + 1])
K = [k for k in K if k.get("src") != "Révision du 18 décembre"]
kid = max(k["id"] for k in K) + 1
for l in L:
    txt = l["t"] + "\n" + l["sum"] + "\n" + "\n".join(l["simple"] + l["tech"] + l["ing"])
    K.append({"src": "Révision du 18 décembre", "ref": "Les bases › " + l["t"], "t": txt, "id": kid}); kid += 1
for lv, qq, a, sec in new:
    K.append({"src": "Révision du 18 décembre", "ref": "Dernière ligne droite › " + sec, "t": qq + "\n" + "\n".join(a), "id": kid}); kid += 1
open(p, 'w').write("export default " + json.dumps(K, ensure_ascii=False) + ";\n")
print("ok", len(L), "leçons,", len(new), "questions, partie", pi)
