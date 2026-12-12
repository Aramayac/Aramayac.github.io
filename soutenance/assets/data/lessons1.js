// Chapitre 1 : Introduction générale. Contenu fondé uniquement sur le mémoire et ses documents.
export default [
{
  id: "contexte", ch: 1, ref: "1.1", t: "Contexte et justification",
  sum: "Pourquoi ce sujet : des réseaux qui fonctionnent, mais qui ne sont pas protégés dès le départ.",
  analog: "Une maison construite vite, avec la porte d'entrée ouverte sur la rue, aucune cloison entre les pièces et aucune alarme. Elle est habitable, mais le premier voleur entre partout.",
  simple: [
    "Aujourd'hui, presque toutes les entreprises du Sénégal travaillent avec des ordinateurs reliés entre eux : c'est le réseau. Il transporte les mails, les fichiers, les comptes des employés.",
    "Le problème : ces réseaux sont souvent installés vite, pour que « ça marche ». La protection arrive après, ou jamais. Résultat : des serveurs visibles depuis Internet sans protection, tous les ordinateurs mélangés dans le même réseau, et personne qui surveille.",
    "Mon travail répond à ce problème : construire un réseau d'entreprise protégé dès le premier plan, et prouver par des tests qu'il résiste."
  ],
  tech: [
    "La numérisation des organisations sénégalaises s'accélère (stratégie Sénégal numérique 2025), mais la sécurité de l'architecture ne suit pas. Trois défauts reviennent : des serveurs exposés sans zone tampon (DMZ), des réseaux internes plats sans segmentation, et l'absence de supervision.",
    "Le rapport INTERPOL African Cyberthreat Assessment Report 2023 confirme la progression des rançongiciels sur le continent, pour des organisations de toutes tailles.",
    "Le mémoire prolonge deux travaux : Somboro (2025), VLAN sous Packet Tracer pour une PME malienne ; Benamar et Boudebbouz (2021), architecture GNS3 avec HSRP, AD, RADIUS, Sophos et VPN IPsec."
  ],
  ing: [
    "Apport par rapport aux travaux cités, à formuler exactement ainsi : 1) une haute disponibilité portée par le pare-feu lui-même (CARP), 2) la détection et la prévention d'intrusions avec Suricata, 3) une évaluation par des essais mesurés et un audit technique.",
    "Sources du contexte : Ministère des Postes et des Télécommunications (2016) pour Sénégal numérique 2025 ; INTERPOL (mars 2023) pour la menace. Ne pas citer d'autres chiffres que ceux du mémoire ou du script (le script cite aussi INTERPOL 2025 et IBM 2025, avec leurs sources).",
    "Piège classique : « Ce constat est-il prouvé ? ». Réponse : il est documenté par INTERPOL 2023, et c'est un constat de terrain, pas une statistique que nous avons mesurée nous-même."
  ],
  keys: ["Réseaux fonctionnels mais exposés", "3 défauts : pas de DMZ, réseau plat, pas de supervision", "Sources : Sénégal numérique 2025, INTERPOL 2023", "3 apports : CARP, Suricata, évaluation mesurée"],
  figs: [],
  quiz: [
    {q: "Quels sont les trois défauts observés dans les réseaux d'entreprise selon le mémoire ?", o: ["Pas de DMZ, réseau plat, pas de supervision", "Pas de Wi-Fi, pas de VPN, pas de cloud", "Câbles anciens, pas d'onduleur, pas de climatisation", "Pas d'antivirus, pas de sauvegarde, pas de site web"], a: 0, w: "Section 1.1 : serveurs exposés sans zone tampon, réseaux plats, absence de supervision."},
    {q: "Quel rapport le mémoire cite-t-il pour la menace en Afrique ?", o: ["INTERPOL African Cyberthreat Assessment Report 2023", "Rapport Verizon DBIR 2024", "Rapport ENISA 2022", "Rapport de l'ARTP 2021"], a: 0, w: "INTERPOL, African Cyberthreat Assessment Report 2023, mars 2023."},
    {q: "Lequel n'est PAS un apport du mémoire par rapport aux travaux cités ?", o: ["Un VPN IPsec entre deux sites", "La haute disponibilité du pare-feu par CARP", "La détection et prévention avec Suricata", "Une évaluation par essais mesurés et audit"], a: 0, w: "Le VPN IPsec était chez Benamar et Boudebbouz ; chez vous, le VPN est une perspective."}
  ]
},
{
  id: "problematique", ch: 1, ref: "1.2", t: "Problématique et quatre verrous",
  sum: "La question centrale du mémoire et ses quatre sous-problèmes.",
  analog: "Protéger un immeuble de bureaux : séparer les étages (segmentation), installer des caméras (détection), donner un badge à chacun (identités) et avoir un gardien qui regarde les écrans (supervision).",
  simple: [
    "La question de départ est simple : comment construire un réseau d'entreprise sûr, avec surtout des logiciels gratuits, et qu'une petite équipe peut entretenir ?",
    "Pour y répondre, nous l'avons découpée en quatre problèmes : séparer les services de l'entreprise, repérer les attaques, contrôler qui a le droit de faire quoi, et surveiller l'état du réseau en permanence."
  ],
  tech: [
    "Problématique exacte : « Comment concevoir et sécuriser, selon le principe du Security by Design, une infrastructure réseau d'entreprise reposant en priorité sur des solutions open-source, tout en restant maintenable par une équipe technique locale de taille réduite ? »",
    "Quatre verrous techniques : la segmentation (freiner les mouvements latéraux), la détection (alerter en temps réel), la gestion des identités (moindre privilège, durcissement des postes), la supervision continue (réagir avant la rupture de service)."
  ],
  ing: [
    "Chaque verrou correspond à un objectif spécifique : segmentation = OS1, détection = OS2, identités = OS3, supervision = OS4 (avec l'audit).",
    "Les trois contraintes de la problématique sont mesurables dans le mémoire : open-source en priorité (seule exception : Active Directory, environ 17 % du coût), maintenabilité (interfaces web, alias, documentation), équipe réduite (PME de 30 à 50 postes).",
    "À l'oral, lisez la problématique mot pour mot une seule fois, puis reformulez-la en une phrase simple."
  ],
  keys: ["Security by Design", "Open-source en priorité", "Maintenable par une petite équipe", "4 verrous = OS1 à OS4"],
  figs: [],
  quiz: [
    {q: "Quels sont les quatre verrous de la problématique ?", o: ["Segmentation, détection, identités, supervision", "Routage, commutation, Wi-Fi, VPN", "Sauvegarde, chiffrement, antivirus, mise à jour", "Coût, délai, qualité, risque"], a: 0, w: "Section 1.2."},
    {q: "Quel principe structure toute la problématique ?", o: ["Security by Design", "Zero Trust", "Best effort", "Bring Your Own Device"], a: 0, w: "La sécurité intégrée dès la conception."},
    {q: "Le verrou « segmentation » vise surtout à freiner :", o: ["Les mouvements latéraux d'un attaquant", "La vitesse du réseau", "Les mises à jour Windows", "Les sauvegardes"], a: 0, w: "Cloisonner pour qu'une machine compromise ne donne pas accès à tout."}
  ]
},
{
  id: "objectifs", ch: 1, ref: "1.3 et 1.4", t: "Objectifs, périmètre et démarche",
  sum: "Un objectif général, quatre objectifs mesurables, ce qui est couvert et ce qui ne l'est pas.",
  analog: "Un examen de conduite : on ne dit pas « je conduis bien », on fixe des épreuves précises (créneau, démarrage en côte) et on vérifie chacune.",
  simple: [
    "J'ai fixé un but principal : concevoir, construire sur ordinateur et tester un réseau d'entreprise protégé.",
    "Puis quatre objectifs précis, chacun avec une preuve à obtenir. Par exemple : une attaque de repérage doit être détectée et bloquée en moins de 10 secondes.",
    "Nous avons aussi dit clairement ce que nous ne faisons pas : pas de vrai matériel, pas d'étude juridique, pas de SIEM (un gros outil qui rassemble tous les journaux)."
  ],
  tech: [
    "OS1 Segmentation : zones WAN, DMZ, LAN séparées par un pare-feu. Indicateur : tous les flux non autorisés testés sont bloqués et journalisés.",
    "OS2 Détection et prévention : IDS/IPS. Indicateur : détection puis blocage d'un balayage de ports en moins de 10 s, sans bloquer le trafic légitime.",
    "OS3 Identités : annuaire, comptes centralisés, mots de passe complexes, GPO. OS4 Supervision et audit : hôtes dans Zabbix avec alerte mail validée ; audit avec nmap, OWASP ZAP, nikto, swaks suivi de durcissements.",
    "Démarche en cinq phases : conception, déploiement par étapes (instantané VMware à chaque étape), essais répétés, audit, correction et documentation."
  ],
  ing: [
    "Les objectifs sont formulés indépendamment des outils : le choix des outils n'est acté qu'après l'étude comparative (1.7). C'était une exigence de l'encadreur.",
    "Hors périmètre : déploiement physique, conformité légale (CDP), SIEM. La HA du pare-feu (CARP) est DANS le périmètre, comme déclinaison du pilier Disponibilité. Hors périmètre : HA matérielle avancée, multi-site, HA des DC au-delà de la réplication standard.",
    "Rigueur méthodologique affichée : le mémoire distingue conçu, configuré et testé. Seuls les résultats appuyés par une capture ou une mesure sont présentés comme validés ; le reste est déclaré dans les limites (3.5.1)."
  ],
  keys: ["OS1 segmentation, OS2 détection, OS3 identités, OS4 supervision et audit", "OS2 : moins de 10 secondes", "Hors périmètre : matériel physique, juridique, SIEM", "5 phases avec instantanés VMware"],
  figs: [],
  quiz: [
    {q: "Quel est l'indicateur de OS2 ?", o: ["Détection puis blocage d'un scan en moins de 10 s sans bloquer le trafic légitime", "Bascule CARP en moins de 5 s", "Neuf hôtes supervisés", "Réplication AD sans échec"], a: 0, w: "Tableau 1.1."},
    {q: "Lequel est explicitement hors périmètre ?", o: ["Le déploiement d'un SIEM centralisé", "La haute disponibilité du pare-feu", "La DMZ", "Les GPO"], a: 0, w: "Section 1.4.2 : le SIEM dépasse le cadre de la licence."},
    {q: "Combien de phases compte la démarche de travail ?", o: ["5", "3", "4", "7"], a: 0, w: "Conception, déploiement, essais, audit, correction et documentation."}
  ]
},
{
  id: "notions-reseau", ch: 1, ref: "1.5", t: "Notions fondamentales des réseaux",
  sum: "OSI, TCP/IP, LAN, WAN, DMZ et VLAN : le vocabulaire de base.",
  analog: "Envoyer une lettre : on écrit le message, on le met dans une enveloppe avec l'adresse, la poste le met dans un sac, le camion le transporte. Chaque étape ajoute son emballage : ce sont les couches.",
  simple: [
    "Un réseau, c'est des machines reliées qui se parlent selon des règles communes, appelées protocoles.",
    "Pour s'y retrouver, on découpe la communication en étages (couches) : du câble tout en bas jusqu'à l'application (le navigateur, la messagerie) tout en haut.",
    "Deux idées de sécurité : la DMZ, une salle d'attente séparée pour les serveurs que le public peut joindre ; et les VLAN, des réseaux séparés créés à l'intérieur d'un même équipement."
  ],
  tech: [
    "Modèle OSI, 7 couches (référence théorique) : physique, liaison, réseau, transport, session, présentation, application. Modèle TCP/IP, 4 couches (standard pratique) : accès réseau, Internet, transport, application.",
    "Exemples (Tableau 1.2) : couche 7 HTTP, SMTP, DNS, SSH, LDAP ; couche 6 SSL/TLS ; couche 4 TCP, UDP ; couche 3 IP, ICMP, OSPF, BGP ; couche 2 Ethernet 802.3, Wi-Fi 802.11, ARP.",
    "DMZ : sous-réseau isolé pour les serveurs exposés ; si l'un est compromis, le pare-feu interdit l'accès au LAN. VLAN (802.1Q) : segmentation logique de couche 2 ; passer d'un VLAN à l'autre exige un passage par la couche 3, donc un filtrage possible."
  ],
  ing: [
    "Positionnement de la maquette : SW-USERS, SW-DMZ, SW-ADMIN en couche 2 ; RTR-WAN en couche 3 ; pfSense filtre en couches 3 et 4 ; Suricata inspecte jusqu'à la couche 7 par signatures.",
    "Unités de données : bit, trame, paquet, segment (TCP) ou datagramme (UDP), données. Mnémotechnique OSI : « Pour Le Réseau, Tout Se Passe Automatiquement ».",
    "Nuance importante pour le jury : dans votre architecture, les frontières critiques (DMZ, LAN Admin, LAN Utilisateurs) ne reposent PAS sur des VLAN mais sur des interfaces et commutateurs dédiés. Les VLAN ne servent qu'à l'intérieur du LAN Utilisateurs."
  ],
  keys: ["OSI 7 couches, TCP/IP 4", "DMZ = zone tampon des serveurs exposés", "VLAN = 802.1Q, couche 2", "Inter-VLAN = passage obligatoire en couche 3"],
  figs: [],
  quiz: [
    {q: "À quelle couche OSI se situe TLS selon le Tableau 1.2 ?", o: ["6 Présentation", "4 Transport", "3 Réseau", "2 Liaison"], a: 0, w: "Tableau 1.2 : SSL/TLS en couche 6."},
    {q: "Combien de couches compte le modèle TCP/IP ?", o: ["4", "5", "7", "3"], a: 0, w: "Accès réseau, Internet, Transport, Application."},
    {q: "Pour qu'un poste du VLAN 41 joigne le VLAN 42, il faut :", o: ["Passer par un équipement de couche 3 (ici le cluster pfSense)", "Un simple câble croisé", "Un hub", "Rien, ils sont sur le même commutateur"], a: 0, w: "Les VLAN sont des domaines de diffusion isolés."}
  ]
},
{
  id: "securite-si", ch: 1, ref: "1.6", t: "Sécurité : CIA, menaces, Security by Design",
  sum: "Les trois propriétés à protéger, les menaces, et les deux principes du mémoire.",
  analog: "Un château fort : des douves, puis un rempart, puis des gardes, puis le donjon. Si l'ennemi passe les douves, il reste bloqué au rempart. C'est la défense en profondeur.",
  simple: [
    "Protéger l'information, c'est trois choses : que seules les bonnes personnes la lisent (confidentialité), que personne ne la modifie en cachette (intégrité), et qu'elle soit là quand on en a besoin (disponibilité).",
    "Les menaces : intrusion, rançongiciel (logiciel qui bloque les données contre une rançon), attaquant qui se déplace de machine en machine, saturation d'un service, vol de mot de passe par un faux message.",
    "Mes deux principes : penser la sécurité dès le premier dessin (Security by Design) et empiler plusieurs protections indépendantes (défense en profondeur)."
  ],
  tech: [
    "Triade CIA / DIC (Tableau 1.3) : confidentialité (menace : sniffing, vol d'identifiants), intégrité (MitM, falsification), disponibilité (DoS/DDoS, ransomware).",
    "Menaces (Tableau 1.4) : intrusion réseau, ransomware, mouvement latéral, déni de service, phishing et vol d'identités.",
    "Security by Design : chaque zone, protocole et droit est configuré en supposant qu'une partie du réseau peut être compromise. Défense en profondeur : pare-feu, puis IDS, puis contrôle d'accès de l'annuaire, puis supervision. Référence : ANSSI, guide d'hygiène en 42 mesures (2017)."
  ],
  ing: [
    "Différence à maîtriser : Security by Design est un principe de démarche (QUAND on pense la sécurité : dès la conception). La défense en profondeur est un principe d'architecture (COMMENT on la construit : couches indépendantes).",
    "Correspondance couches et preuves : pare-feu et segmentation (Fig. 3.5 à 3.8), IDS/IPS (Fig. 3.1, 3.2), annuaire et GPO (Fig. 2.21 à 2.25), supervision (Fig. 3.3).",
    "La HA CARP est rattachée explicitement au pilier Disponibilité ; la réplication DC1/DC2 aussi. La sauvegarde AD reste une recommandation : la réplication ne protège pas d'une suppression, qui se réplique aussi."
  ],
  keys: ["CIA = Confidentialité, Intégrité, Disponibilité", "5 menaces du Tableau 1.4", "Security by Design = quand", "Défense en profondeur = comment", "ANSSI 42 mesures"],
  figs: [],
  quiz: [
    {q: "Quelle menace est associée à la disponibilité dans le Tableau 1.3 ?", o: ["DoS/DDoS et ransomware", "Sniffing", "Attaque de l'homme du milieu", "Phishing"], a: 0, w: "Tableau 1.3."},
    {q: "La défense en profondeur consiste à :", o: ["Superposer plusieurs couches de sécurité indépendantes", "Mettre un seul pare-feu très puissant", "Chiffrer tous les disques", "Interdire Internet"], a: 0, w: "Section 1.6.4."},
    {q: "Combien de mesures compte le guide d'hygiène de l'ANSSI cité ?", o: ["42", "10", "20", "100"], a: 0, w: "ANSSI, 2017."}
  ]
},
{
  id: "comparatif", ch: 1, ref: "1.7 et 1.8", t: "Étude comparative et choix retenus",
  sum: "Cinq critères, quatre comparaisons, une synthèse des outils retenus.",
  analog: "Acheter une voiture pour un taxi : on compare prix, solidité, facilité d'entretien, disponibilité des pièces et des garagistes. On ne prend pas la plus chère, on prend la plus adaptée.",
  simple: [
    "Avant de choisir nos outils, nous les avons comparés selon cinq questions : combien ça coûte, est-ce facile à gérer, est-ce solide, est-ce que la communauté le met à jour, est-ce bien documenté ?",
    "Résultat : pfSense pour le pare-feu, Suricata pour repérer les attaques, Active Directory pour les comptes, Zabbix pour surveiller, et des outils d'audit gratuits. Tout est gratuit sauf Active Directory, choisi parce que c'est le standard en entreprise."
  ],
  tech: [
    "Cinq critères d'égale importance, appliqués de façon qualitative sans note chiffrée : coût, maintenabilité, performances et robustesse, dynamisme de la communauté, richesse de la documentation.",
    "Pare-feu : pfSense vs OPNsense vs iptables (NIST SP 800-41). IDS/IPS : Suricata vs Snort vs Zeek (NIST SP 800-94). IAM : Active Directory vs OpenLDAP vs FreeIPA. Supervision : Zabbix vs Nagios vs PRTG. Audit : OWASP ZAP, Burp Suite, Metasploit.",
    "Retenus (Tableau 1.9) : pfSense en cluster CARP ; Suricata ; Debian + Nginx, Postfix, Dovecot pour la DMZ ; Active Directory à 2 DC ; Zabbix ; OWASP ZAP, nmap, nikto."
  ],
  ing: [
    "Arguments décisifs : pfSense pour l'interface web mature, FreeBSD, gestion native de la DMZ et CARP. Suricata pour le multi-thread, la compatibilité Snort et le package pfSense. AD pour les GPO et la réplication native (exception propriétaire assumée). Zabbix pour l'absence de licence et les agents.",
    "Limites honnêtes : la comparaison est qualitative, sans grille chiffrée ; Metasploit a été évalué mais non retenu (l'audit vérifie filtrage, détection et durcissement, il ne cherche pas à compromettre). Burp Suite Pro écarté car ses fonctions d'automatisation sont payantes.",
    "Défense de pfSense face à OPNsense : les deux conviennent ; pfSense a été préféré pour sa documentation et sa communauté plus larges ; l'inconvénient (code cœur moins ouvert depuis Netgate) est écrit dans le Tableau 1.5."
  ],
  keys: ["5 critères qualitatifs, égale importance", "pfSense, Suricata, AD, Zabbix, ZAP + nmap + nikto", "AD = seule exception propriétaire", "Metasploit évalué, non utilisé"],
  figs: [],
  quiz: [
    {q: "Quel outil a été évalué mais non utilisé dans l'audit ?", o: ["Metasploit", "nmap", "nikto", "OWASP ZAP"], a: 0, w: "Section 1.7.6 et 3.3.1."},
    {q: "Pourquoi Zeek n'a-t-il pas été retenu ?", o: ["Il ne fonctionne pas comme un IPS traditionnel (pas de blocage natif en ligne)", "Il est payant", "Il ne tourne que sous Windows", "Il n'a pas de règles"], a: 0, w: "Tableau 1.6."},
    {q: "Quel guide NIST concerne les pare-feu ?", o: ["SP 800-41", "SP 800-94", "SP 800-115", "SP 800-53"], a: 0, w: "800-41 pare-feu, 800-94 IDPS, 800-115 tests."}
  ]
}
];
