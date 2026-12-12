// Chapitre 3 : Sécurisation, supervision, évaluation. Puis conclusion.
export default [
{
  id: "suricata", ch: 3, ref: "3.1", t: "Suricata : détecter et bloquer",
  sum: "Trois instances par nœud, environ 22 570 règles, une règle maison, alerte à 5 s et blocage à 6 s.",
  analog: "Un vigile qui regarde passer chaque visiteur avec un carnet de signalements. S'il voit quelqu'un essayer toutes les portes une à une, il donne l'alerte, puis note son nom sur la liste des interdits d'entrée.",
  simple: [
    "Suricata observe tout ce qui passe par le pare-feu et le compare à une liste de comportements d'attaque connus.",
    "Un attaquant commence souvent par « frapper à toutes les portes » pour voir lesquelles sont ouvertes : c'est le balayage de ports. Nous avons écrit notre propre règle : si une même machine envoie 20 demandes de connexion en 10 secondes, on la bloque.",
    "Résultat mesuré : alerte 5 secondes après le début de l'attaque, attaquant bloqué une seconde plus tard."
  ],
  tech: [
    "Suricata 7.0.11 en package sur les deux nœuds, installé en ligne de commande (pkg-static) car l'installation graphique échouait. Trois instances par nœud : WAN (em0), DMZ, LAN_USERS (em3).",
    "Legacy Mode : Suricata inspecte une copie des paquets avant le filtre pf, et bloque un émetteur en l'inscrivant dans la table pf snort2c. Blocage activé seulement sur l'instance WAN du Master : Block Offenders, Kill States, blocage de la source, blocage limité aux règles en action drop. Liste de passage PASS_LAB (infrastructure ; Kali volontairement absente).",
    "Règles : ET Open, environ 22 570 règles (ET SCAN : MySQL 3306, MSSQL 1433, PostgreSQL 5432). Règle 9000001 : 20 SYN en 10 s d'une même source, passée de alert à drop. Règle 9000010 : test temporaire ICMP pour valider l'instance DMZ."
  ],
  ing: [
    "Sept essais (Tableau 3.1) : 1 scan WAN nmap -Pn -sS -T3 --top-ports 100, 100 ports filtrés en 21,5 s ; 2 instance DMZ, 3 alertes ; 3 LAN_USERS, SID 2200067 PVST+ montrant VLAN 41, 43, 44 ; 4 angle mort du NAT ; 5 bascule CARP ; 6 règle de seuil en alerte ; 7 blocage confirmé par pfctl -t snort2c -T show.",
    "Nuance : la règle 9000001 compte des SYN, pas des ports distincts ; une salve légitime très rapide pourrait la déclencher. En Legacy Mode, quelques paquets passent avant le blocage. Le taux de faux positifs n'a pas été mesuré ; LAB_SUPPRESS masque 5 signatures sans intérêt, sans scan de contrôle rejoué.",
    "Incidents d'exploitation : lien WAN à environ 11 Ko/s saturé par Windows 10 (corrigé par GPO, archive servie localement) ; redémarrage pendant la réécriture : 15 186 règles chargées au lieu de 22 569, donc relire « rules successfully loaded » ; la synchro ne redémarre pas l'instance du Backup. Mémoire : environ 1 Go pour 3 instances sur un nœud de 2 Go, sans swap."
  ],
  keys: ["Suricata 7.0.11, Legacy Mode", "3 instances : WAN em0, DMZ, LAN_USERS em3", "ET Open ≈ 22 570 règles", "Règle 9000001 : 20 SYN / 10 s, drop", "Alerte 5 s, blocage 6 s", "Blocage : WAN du Master seulement"],
  figs: ["3.1", "3.2", "3.15"],
  quiz: [
    {q: "Que fait la règle 9000001 ?", o: ["Elle se déclenche quand une même source envoie 20 SYN en 10 secondes", "Elle bloque tout le trafic ICMP", "Elle détecte les mots de passe faibles", "Elle teste l'instance DMZ"], a: 0, w: "Section 3.1.2 ; la 9000010 est la règle de test ICMP."},
    {q: "Dans quelle table pf Suricata inscrit-il les adresses bloquées ?", o: ["snort2c", "bogons", "virusprot", "sshguard"], a: 0, w: "Vérifié par pfctl -t snort2c -T show."},
    {q: "Sur quelle instance le blocage est-il activé ?", o: ["L'instance WAN du Master uniquement", "Toutes les instances des deux nœuds", "L'instance DMZ", "L'instance LAN_USERS du Backup"], a: 0, w: "C'est une limite déclarée (3.5.1)."}
  ]
},
{
  id: "zabbix", ch: 3, ref: "3.2", t: "Supervision avec Zabbix",
  sum: "Neuf hôtes, agents et SNMP, alerte mail de bout en bout.",
  analog: "Le tableau de bord d'une voiture : il affiche la température, l'huile, l'essence, et allume un voyant avant la panne. Ici, le voyant est un courriel.",
  simple: [
    "Zabbix surveille en permanence l'état des machines : sont-elles allumées, le processeur est-il surchargé, un service est-il arrêté ?",
    "Quand un problème apparaît, l'administrateur reçoit un courriel. J'ai arrêté le service de messagerie exprès : j'ai reçu un mail « problème », puis un mail « résolu » une minute après l'avoir relancé."
  ],
  tech: [
    "Zabbix 7.0 sur SRV-MON (192.168.20.20). Neuf hôtes : CLIENT-ADMIN, DC1, DC2 (agent, modèle Windows), SRV-DMZ (agent, Linux), PF-MASTER et PF-BACKUP (SNMP 161, PFSense by SNMP), SW-ADMIN et SW-DMZ (SNMP, Cisco IOS), Zabbix server (127.0.0.1).",
    "Agent Zabbix en écoute sur TCP 10050 (mode passif : le serveur vient lire). Déclencheur personnalisé « SMTP indisponible sur SRV-DMZ », gravité élevée. Média de type Email Gmail avec un compte de laboratoire."
  ],
  ing: [
    "Preuve (Fig. 3.3) : courriel Problem puis Resolved une minute plus tard pour SMTP ; autres courriels pour le redémarrage de SRV-DMZ et une dérive d'horloge de plus de 60 s.",
    "Limite : SW-USERS, sans adresse IP, n'est pas supervisé ; la supervision couvre 9 hôtes, pas tout. Recommandation : VLAN de gestion avec IP sur chaque commutateur.",
    "Vocabulaire Zabbix à maîtriser : hôte (machine), élément (valeur collectée), déclencheur (condition de problème), action (réaction), média (canal, ici courriel). Port 10051 = écoute du serveur pour les agents actifs. Sécurité : révoquer le mot de passe d'application du compte mail de laboratoire après la soutenance."
  ],
  keys: ["Zabbix 7.0 sur SRV-MON .20", "9 hôtes : 4 agents + 4 SNMP + serveur", "Agent 10050, SNMP 161", "Alerte SMTP : Problem puis Resolved 1 min après", "SW-USERS non supervisé"],
  figs: ["3.3", "3.4"],
  quiz: [
    {q: "Combien d'hôtes sont supervisés ?", o: ["9", "7", "14", "4"], a: 0, w: "Tableau 3.2."},
    {q: "Comment les nœuds pfSense sont-ils supervisés ?", o: ["Par SNMP (161)", "Par agent Zabbix (10050)", "Par ping seulement", "Par Syslog"], a: 0, w: "Modèle PFSense by SNMP."},
    {q: "Pourquoi SW-USERS n'est-il pas supervisé ?", o: ["Il n'a pas d'adresse IP", "Il est en panne", "Zabbix ne supporte pas Cisco", "Il est dans la DMZ"], a: 0, w: "Il s'administre par console."}
  ]
},
{
  id: "audit", ch: 3, ref: "3.3.1 et 3.3.2", t: "Audit : méthode, exposition et filtrage",
  sum: "NIST SP 800-115, seuls 25, 80 et 443 ouverts, refus prouvés et journalisés.",
  analog: "Un contrôle technique de voiture : on ne démonte pas le moteur, mais on vérifie méthodiquement freins, phares, pneus, et on note chaque point avant et après réparation.",
  simple: [
    "Nous nous sommes mis à la place d'un attaquant sur Internet, avec un ordinateur d'attaque (Kali), et nous avons vérifié ce qu'il pouvait voir.",
    "Résultat : seules trois portes sont ouvertes, le web (80 et 443) et le courrier (25). Les portes d'administration (22, 445, 3389) sont fermées, et chaque tentative est notée dans le journal du pare-feu.",
    "J'ai aussi vérifié de l'intérieur qu'un employé ne peut pas atteindre les serveurs d'administration, et que le serveur public ne peut pas atteindre l'annuaire."
  ],
  tech: [
    "Méthode inspirée des 4 phases du NIST SP 800-115 : planification, découverte, attaque, rapport. Phase d'attaque limitée aux scans, tentatives de connexion et essais de configuration, sans exploitation. Outils : nmap, OWASP ZAP, nikto, swaks, ncat.",
    "Externe : nmap sur 192.168.207.10 (routeur côté Internet simulé) : 25, 80, 443 ouverts. Scan de la VIP WAN 200.100.10.4 : 22, 445, 3389 filtrés, 6 entrées « Default deny rule IPv4 (1000000103) ».",
    "Interne depuis CLIENT-W10 (VLAN 41) : 587 et 993 vers SRV-DMZ OK ; refusés : 25 et 22 de SRV-DMZ, 80 de SRV-MON, 443 du pare-feu. SRV-DMZ vers DC1:445 : bloqué."
  ],
  ing: [
    "Contraintes de laboratoire à connaître : Kali atteint la plage WAN par une route manuelle (200.100.10.0/29 via 192.168.207.10), perdue à chaque redémarrage. L'option « Block private networks » du WAN a été désactivée pendant les tests externes (VMnet8 est une plage privée), puis réactivée ; en production elle reste active.",
    "États nmap : open (service à l'écoute), closed (rien à l'écoute mais réponse), filtered (aucune réponse, un pare-feu bloque). « Filtré » prouve le pare-feu, la journalisation prouve la traçabilité.",
    "OS1 est formulé « atteint sur les flux testés » : on ne peut pas tester tous les flux possibles, mais tous ceux testés sont conformes à la matrice (Tableau 2.3)."
  ],
  keys: ["NIST SP 800-115, 4 phases", "Ouverts : 25, 80, 443", "Filtrés et journalisés : 22, 445, 3389", "6 entrées Default deny 1000000103", "DMZ vers DC1:445 bloqué"],
  figs: ["3.5", "3.6", "3.7", "3.8", "A.9"],
  quiz: [
    {q: "Quels ports sont ouverts depuis l'extérieur ?", o: ["25, 80, 443", "22, 80, 443", "80, 443, 3389", "25, 445, 443"], a: 0, w: "Fig. 3.5."},
    {q: "Que signifie l'état nmap « filtered » ?", o: ["Aucune réponse : un pare-feu bloque", "Un service écoute", "Rien n'écoute mais l'hôte répond", "Le port est chiffré"], a: 0, w: "Différence avec closed."},
    {q: "Combien de phases compte la démarche NIST SP 800-115 ?", o: ["4", "3", "5", "7"], a: 0, w: "Planification, découverte, attaque, rapport."}
  ]
},
{
  id: "durcissement", ch: 3, ref: "3.3.3 et 3.3.4", t: "Durcissement web, TLS et SMTP",
  sum: "HSTS, en-têtes, TLS 1.2 de 25 à 3 suites, VRFY et ETRN retirés, relais 454 devenu 554.",
  analog: "Après le contrôle technique, on change les plaquettes de frein usées et on refait le contrôle pour prouver la réparation. Avant, après, avec la preuve.",
  simple: [
    "L'audit a trouvé des petits défauts, que j'ai corrigés : le site oblige désormais le navigateur à rester en mode sécurisé, le chiffrement n'accepte plus que des méthodes modernes, et le serveur de mails ne révèle plus son logiciel ni la liste de ses comptes.",
    "Le serveur de mails refusait déjà de transmettre le courrier d'inconnus, mais il disait « réessayez plus tard ». Maintenant il dit « non, définitivement »."
  ],
  tech: [
    "Web : premier scan ZAP, aucune alerte élevée ou moyenne, une faible (HSTS absent), deux informatives. HSTS ajouté avec max-age=300 (court pendant la validation). En-têtes présents : X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, CSP.",
    "TLS (esprit ANSSI) : TLS 1.2 de 25 suites dont 14 TLS_RSA sans confidentialité persistante, à 3 suites ECDHE (GCM ou ChaCha20). TLS 1.3 : 3 suites inchangées.",
    "SMTP (RFC 5321) : bannière réduite à « 220 mail.entreprise.local ESMTP » ; VRFY désactivée (502 5.5.1) ; ETRN retirée ; relais tiers « 454 4.7.1 » (temporaire) remplacé par « 554 5.7.1 Relay access denied » (définitif)."
  ],
  ing: [
    "Mécanisme du relais : defer_unauth_destination (défaut Postfix, réponse 4xx) remplacé par reject_unauth_destination (5xx). permit_mynetworks et permit_sasl_authenticated restent avant ; l'envoi depuis ces clients n'a pas été rejoué après la modification (honnêteté).",
    "Pourquoi ECDHE : échange de clé éphémère qui apporte la confidentialité persistante (PFS) : une clé volée plus tard ne déchiffre pas les sessions passées. TLS_RSA ne l'offre pas.",
    "nikto (240 s) : 0 erreur, 1 élément (robots.txt : User-agent: *, Allow: /), certificat de l'autorité interne et TLS 1.3 négocié. Sous audit : services toujours joignables après bascule CARP (Fig. 3.14) ; scan relancé, alerte à environ 5 s, blocage 1 s plus tard, scan ralenti à un peu plus de 100 s, déblocage manuel dans l'onglet Blocks. Recommandation : HSTS à une valeur de production (par exemple un an)."
  ],
  keys: ["HSTS max-age=300", "TLS 1.2 : 25 → 3 suites ECDHE", "VRFY 502 5.5.1, ETRN retirée", "Relais : 454 → 554 5.7.1", "nikto : 0 erreur, robots.txt"],
  figs: ["3.9", "3.10", "3.11", "3.12", "3.13", "3.14"],
  quiz: [
    {q: "Combien de suites TLS 1.2 le serveur propose-t-il après durcissement ?", o: ["3", "25", "14", "0"], a: 0, w: "3 suites ECDHE avec GCM ou ChaCha20."},
    {q: "Quel code SMTP indique un refus définitif du relais ?", o: ["554 5.7.1", "454 4.7.1", "250", "502 5.5.1"], a: 0, w: "4xx = temporaire, 5xx = définitif ; 502 concerne VRFY."},
    {q: "Pourquoi HSTS a-t-il une durée de 300 secondes ?", o: ["Valeur volontairement courte pendant la validation", "C'est le maximum autorisé", "Pour accélérer le site", "Par erreur"], a: 0, w: "À porter à une valeur de production ensuite."}
  ]
},
{
  id: "evaluation", ch: 3, ref: "3.4 et 3.5", t: "Évaluation, limites et recommandations",
  sum: "Quatre objectifs atteints sur la maquette, huit limites assumées, neuf recommandations.",
  analog: "Un bulletin scolaire honnête : les notes obtenues, mais aussi la remarque « peut mieux faire en… ». Un jury fait confiance à celui qui connaît ses faiblesses.",
  simple: [
    "Les quatre objectifs sont atteints, mais nous précisons toujours : sur la maquette, et sur les essais réalisés.",
    "Nous annonçons nous-même ce que nous n'avons pas fait : pas de test sur du vrai matériel, pas de mesure des fausses alertes, pas d'attaque poussée. Et nous proposons la suite."
  ],
  tech: [
    "OS1 atteint sur les flux testés ; OS2 atteint (alerte 5 s, blocage 6 s, faux positifs non mesurés) ; OS3 atteint (réplication, DC2 seul, gpresult, verrouillage) ; OS4 atteint (9 hôtes, alerte mail ; surface réduite à 3 ports, TLS, HSTS, SMTP durcis).",
    "Limites : maquette virtuelle sans mesure de charge ; Legacy Mode et blocage sur la seule règle 9000001 ; blocage sur l'instance WAN du Master seulement (prévention après bascule non évaluée) ; faux positifs non calculés ; pas d'exploitation ; CA de démonstration ; DMZ sur un seul serveur et SW-USERS non supervisé ; dérive d'horloge de SRV-DMZ (corrigée, NTP sur 192.168.10.254, Fig. A.10)."
  ],
  ing: [
    "Recommandations : HSTS en production ; route persistante sur la machine d'audit et procédure de rechargement Suricata ; vérifier l'horloge partout ; étendre le blocage aux ET SCAN après réglage mesuré ; sauvegarder les exports pfSense et le projet GNS3 chiffrés, révoquer le mot de passe d'application ; sauvegarder et tester la restauration de l'AD ; shutdown de Fa1/3 à Fa1/15 ; VLAN de gestion ; SIEM.",
    "Formule de jury : « Nous ne l'avons pas mesuré dans ce travail, mais voici comment nous procéderions... ». Un jury pardonne une lacune, pas une invention.",
    "Méthode pour une critique : remercier, reconnaître ce qui est juste, rappeler la contrainte (budget, RAM, périmètre), proposer l'amélioration. Exemple : SW-WAN point unique de défaillance, HA portée sur le pare-feu, en production on double routeur et switch WAN."
  ],
  keys: ["4 objectifs atteints sur la maquette", "OS1 : sur les flux testés", "8 limites, 9 recommandations", "Faux positifs non mesurés", "Réplication ≠ sauvegarde"],
  figs: ["A.10"],
  quiz: [
    {q: "Pourquoi OS1 est-il dit « atteint sur les flux testés » ?", o: ["On ne peut pas tester tous les flux, mais tous ceux testés sont conformes", "Parce qu'il a échoué", "Parce que le jury l'a demandé", "Parce que les VLAN ne marchent pas"], a: 0, w: "Tableau 3.4."},
    {q: "Pourquoi la réplication AD ne remplace-t-elle pas une sauvegarde ?", o: ["Une suppression ou une erreur se réplique aussi", "La réplication est lente", "DC2 est en lecture seule", "La réplication est payante"], a: 0, w: "Section 3.5.2."},
    {q: "Quelle limite concerne l'horloge ?", o: ["La dérive de SRV-DMZ, corrigée ensuite par NTP sur 192.168.10.254", "Le décalage de Kerberos sur DC2", "L'heure de pfSense en UTC", "Aucune"], a: 0, w: "Section 3.5.1, Fig. A.10."}
  ]
},
{
  id: "cout", ch: 3, ref: "3.6", t: "Estimation financière d'un déploiement réel",
  sum: "Environ 12,8 millions de FCFA pour une PME de 30 à 50 postes.",
  analog: "Le devis d'un architecte : la maquette en carton n'a presque rien coûté, mais il chiffre la vraie maison, poste par poste, avec ses hypothèses.",
  simple: [
    "La maquette n'a rien coûté : un ordinateur et des logiciels gratuits.",
    "J'ai chiffré ce que coûterait la même architecture dans une vraie PME de 30 à 50 postes : environ 12,8 millions de FCFA. Le seul logiciel payant, Windows Server, représente environ 17 % du total."
  ],
  tech: [
    "Matériel et licences : 2 Netgate 4200 (1 307 000), Cisco Catalyst 1300-24T-4G (757 000), 3 commutateurs administrables (1 125 000), 2 Dell T150 16 Go SSD 1 To (2 300 000), 1 Dell T150 2 To pour la DMZ (750 000), 2 Windows Server 2025 Standard 16 cœurs + 10 CAL (2 158 000), onduleur APC 1500 VA (959 000), baie 22U (439 000), câblage (300 000, hypothèse). Sous-total 10 095 000.",
    "Main-d'œuvre : 20 jours à 75 000 (1 500 000, hypothèse). Imprévus 10 % (1 160 000). Total 12 755 000 FCFA, environ 19 400 €."
  ],
  ing: [
    "Hypothèses : prix relevés en novembre 2026 (Dakar, sites livrant au Sénégal, constructeurs) ; 655,957 FCFA = 1 € ; environ 584 FCFA = 1 $ ; import majoré de 35 % (transport, droits, TVA), à confirmer auprès d'un transitaire.",
    "Coûts récurrents : accès Internet (Orange Business Premium Fibre 350 000 FCFA HT par mois avec 2 IP fixes, ou Fibre Office dès 49 900), maintenance estimée 10 à 15 % du matériel par an.",
    "Trois réserves : le Netgate 4200 a 4 ports pour 5 interfaces (modèle supérieur ou VLAN) ; CARP exige 3 adresses publiques WAN ; 2 × 10 CAL = 20 utilisateurs, au-delà licences à chiffrer. Tout est à confirmer par devis."
  ],
  keys: ["Total 12 755 000 FCFA ≈ 19 400 €", "Windows Server ≈ 17 %", "PME de 30 à 50 postes", "Import +35 % (hypothèse)", "3 réserves : ports, 3 IP publiques, CAL"],
  figs: [],
  quiz: [
    {q: "Quel est le coût total estimé ?", o: ["12 755 000 FCFA", "10 095 000 FCFA", "1 500 000 FCFA", "19 400 000 FCFA"], a: 0, w: "Tableau 3.5 : 10 095 000 est le sous-total matériel et licences."},
    {q: "Combien d'adresses publiques CARP exige-t-il sur le WAN ?", o: ["3", "1", "2", "7"], a: 0, w: "Une par nœud et une virtuelle."},
    {q: "Quelle part représentent les licences Windows Server ?", o: ["Environ 17 %", "Environ 50 %", "Environ 5 %", "0 %"], a: 0, w: "Seul logiciel payant."}
  ]
},
{
  id: "conclusion", ch: 4, ref: "Conclusion", t: "Conclusion générale et perspectives",
  sum: "La réponse à la problématique, en une phrase, et la suite du travail.",
  analog: "Un prototype de voiture qui a passé tous ses tests sur circuit : il prouve que le concept fonctionne, mais il faut encore les essais sur route réelle avant la série.",
  simple: [
    "Oui, on peut construire un réseau d'entreprise bien protégé avec surtout des logiciels gratuits et du matériel modeste. Nous l'avons prouvé sur une maquette.",
    "La suite : tester sur du vrai matériel, mesurer les fausses alertes, faire une vraie attaque contrôlée, centraliser les journaux, ajouter un deuxième facteur d'authentification et un accès à distance sécurisé."
  ],
  tech: [
    "Résultats : seuls 25, 80, 443 exposés ; bascule CARP de 3 à 5 s ; authentification via DC2 quand DC1 est arrêté ; scan détecté en 5 s et bloqué en 6 ; TLS 1.2 de 25 à 3 suites ; commandes SMTP superflues fermées ; refus de relais définitif.",
    "Réponse à la problématique : une architecture multicouche, redondante au niveau des pare-feu et de l'annuaire, et supervisée, est réalisable avec des outils majoritairement libres, complétés par Active Directory, et un matériel modeste."
  ],
  ing: [
    "Phrase de prudence à dire : « Ces résultats valident une maquette de PME, et non une architecture de production éprouvée. »",
    "Perspectives : matériel physique et performances en charge ; taux de faux positifs sur trafic réaliste avant d'étendre le blocage ; exploitation et tests d'intrusion internes ; SIEM ; MFA et VPN d'accès distant ; procédures de sauvegarde et de reprise d'activité.",
    "Dans la présentation, la diapositive de conclusion n'a pas de texte : c'est vous qui portez le message. Préparez votre phrase finale et regardez le jury."
  ],
  keys: ["Maquette de PME validée, pas une production éprouvée", "Résultats chiffrés à citer", "6 perspectives"],
  figs: [],
  quiz: [
    {q: "Quelle phrase de prudence accompagne la conclusion ?", o: ["Les résultats valident une maquette de PME, pas une architecture de production éprouvée", "L'architecture est inviolable", "Le projet est prêt pour la production", "Tous les risques sont éliminés"], a: 0, w: "Conclusion générale."},
    {q: "Laquelle est une perspective du mémoire ?", o: ["Renforcer l'authentification par un second facteur et ajouter un VPN d'accès distant", "Supprimer la DMZ", "Remplacer pfSense par un routeur grand public", "Abandonner Active Directory"], a: 0, w: "Conclusion générale."},
    {q: "Quelle durée de bascule CARP est rappelée en conclusion ?", o: ["3 à 5 secondes", "1 minute", "Moins d'une milliseconde", "10 à 15 secondes"], a: 0, w: "Conclusion générale."}
  ]
}
];
