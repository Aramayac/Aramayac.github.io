// Coaching oral. Les règles propres à votre soutenance viennent du script v8 et du guide de soutenance.
// Les conseils généraux de prise de parole sont des pratiques reconnues, sans chiffre inventé sur votre mémoire.
export const coach = [
  {id: "ton", t: "Le ton : sérieux, clair, accessible", src: "Script v8, section 1", pts: [
    "Une phrase, une idée. Sujet, verbe, complément. Les phrases longues se perdent à l'oral.",
    "Le terme exact, puis son sens : « un trunk, c'est-à-dire un lien qui transporte les quatre VLAN à la fois ». Le jury entend le bon vocabulaire, le public comprend.",
    "Le chiffre et son périmètre : « trois à cinq secondes, sur plus de six essais, sur la maquette ». C'est la différence entre un étudiant qui affirme et un technicien qui mesure.",
    "Phrase affirmative : la voix descend à la fin. Une voix qui monte en fin de phrase sonne comme une question et fait douter."
  ]},
  {id: "voix", t: "La voix : débit, volume, articulation, pauses", src: "Script v8, section 4 et pratiques de prise de parole", pts: [
    "Débit cible : environ 130 mots par minute, c'est le débit posé sur lequel le minutage du script est calculé. L'outil d'enregistrement mesure le vôtre.",
    "Volume : parlez pour la dernière personne au fond de la salle, pas pour le premier rang.",
    "Articulation : ouvrez la bouche sur les voyelles, détachez les chiffres (« deux-cent. cent. dix »), surtout les adresses IP.",
    "Pauses : une pause d'une à deux secondes après chaque chiffre important et avant chaque transition. Le silence donne du poids, il ne vous fait pas perdre de temps.",
    "Supprimez les mots de remplissage (« euh », « donc », « en fait », « voilà ») : remplacez-les par une pause. L'outil les compte pour vous."
  ]},
  {id: "respiration", t: "Respiration et gestion du stress", src: "Pratiques de prise de parole", pts: [
    "Respirez par le ventre : la main sur le nombril doit bouger, pas les épaules.",
    "Avant d'entrer : trois minutes de respiration régulière (5 secondes d'inspiration, 5 secondes d'expiration), avec l'exercice guidé de la plateforme.",
    "Juste avant la première phrase : une longue expiration, puis une inspiration calme, puis vous parlez.",
    "En cas de montée de stress pendant l'oral : finissez la phrase, faites une pause, respirez, regardez la diapositive, repartez.",
    "Le stress se voit moins qu'on ne le croit. Le jury regarde surtout si vous maîtrisez votre sujet."
  ]},
  {id: "posture", t: "Posture, regard et gestes", src: "Script v8 (conseils par diapositive) et pratiques de prise de parole", pts: [
    "Ancrage : pieds à la largeur des épaules, poids réparti, pas de balancement.",
    "Regard : saluez d'abord le Président du jury en le regardant. Ensuite, balayez lentement tous les membres du jury, quelques secondes chacun.",
    "Ne lisez pas l'écran : jetez un coup d'œil, puis revenez au jury. L'écran est pour eux, pas pour vous.",
    "Mains visibles, ouvertes, à hauteur de la taille. Un geste pour montrer un élément de l'écran, puis les mains reviennent au repos.",
    "Ne cliquez qu'après avoir prononcé la transition."
  ]},
  {id: "reponse", t: "Répondre au jury : la méthode en 4 temps", src: "Guide de soutenance, section 14", pts: [
    "1. Reformuler : « Si nous comprenons bien, vous nous demandez pourquoi... »",
    "2. Répondre directement, en une phrase.",
    "3. Justifier par une raison technique.",
    "4. Prouver par une page : « On le voit sur la Figure 3.7. »",
    "Si vous ne savez pas : « Nous ne l'avons pas mesuré dans ce travail, mais voici comment nous procéderions... ». Un jury pardonne une lacune, pas une invention.",
    "Si le jury critique un choix : remerciez, reconnaissez ce qui est juste, rappelez la contrainte (budget, RAM, périmètre de licence), proposez l'amélioration."
  ]},
  {id: "secours", t: "Phrases de secours", src: "Script v8, section 9", pts: [
    "Trou de mémoire : « Reprenons : sur cette diapositive, ce qu'il faut retenir, c'est… », puis lisez le titre et repartez.",
    "Capture illisible au projecteur : « La capture montre que… », et dites le résultat. Le jury peut la retrouver dans le mémoire.",
    "Erreur de chiffre : « Pardon, nous rectifions : c'est… ». Corriger calmement inspire plus confiance que d'hésiter.",
    "Hors sujet : regardez la diapositive et dites « Pour revenir à ce que montre l'écran… ».",
    "Clic trop rapide : « Revenons un instant sur la diapositive précédente. » Un retour en arrière n'est pas une faute."
  ]},
  {id: "retard", t: "Si vous êtes en retard", src: "Script v8, sections 4 et 8", pts: [
    "Trois points de contrôle : fin de la diapositive 10, fin de la 22, fin de la 30. Le minuteur de répétition vous les affiche.",
    "Plus d'une minute de retard à la diapositive 22 : raccourcissez dans l'ordre la 25 (TLS et relais SMTP seulement), la 28 (une limite, une perspective), la 17, la 9.",
    "Ne coupez jamais : 10, 12, 14, 19, 21, 27 et 29.",
    "Si une phrase vous vient en plus, demandez-vous : « est-elle sur l'écran ? ». Sinon, gardez-la pour les questions."
  ]},
  {id: "fin", t: "Finir sans conclure trop tôt", src: "Script v8, section 3", pts: [
    "Fin de la 25 : « Avant de conclure, faisons le bilan. » Le « avant de » annonce la fin sans la commencer.",
    "Bilan = nous regardons en arrière ; perspectives = nous regardons devant ; conclusion = nous résumons en une phrase.",
    "Diapositive 29 : une phrase, une pause, puis la phrase sur la sécurité conçue dès le départ.",
    "Diapositive 30 : « Nous vous remercions pour votre attention. Nous sommes à votre disposition pour répondre à vos questions. » Puis silence."
  ]}
];

// Échauffement vocal : virelangues traditionnels et phrases techniques du mémoire.
export const virelangues = [
  "Les chaussettes de l'archiduchesse sont-elles sèches, archisèches ?",
  "Un chasseur sachant chasser doit savoir chasser sans son chien.",
  "Seize chaises sèchent.",
  "Je veux et j'exige d'exquises excuses.",
  "Trois tortues trottaient sur un trottoir très étroit.",
  "Suricata signale, pfSense synchronise, Zabbix supervise.",
  "Deux-cent, cent, dix, quatre : la VIP WAN du cluster.",
  "Cent-quatre-vingt-douze, cent-soixante-huit, trente, soixante-deux : la passerelle du VLAN quarante et un.",
  "Vingt-cinq suites TLS réduites à trois suites ECDHE.",
  "Quatre-cent-cinquante-quatre devenu cinq-cent-cinquante-quatre, cinq point sept point un."
];

export const remplissage = ["euh", "heu", "hum", "donc", "en fait", "voilà", "du coup", "genre", "bah", "ben", "quoi", "en gros", "on va dire"];
