# Soutenance ARAMA : plateforme de révision

Plateforme personnelle pour maîtriser le mémoire « Conception et sécurisation d'une infrastructure réseau d'entreprise » (Licence 3 Réseaux Informatiques, ISI Keur Massar, soutenance le 19 décembre 2026).

Tout le contenu vient du mémoire et de ses documents : mémoire final, questions-réponses, dictionnaire, guide de soutenance, analyse critique, script oral v8 et diaporama.

## Modules

| Module | Ce qu'il fait |
|---|---|
| Apprendre | 22 leçons en trois niveaux (simple, technique, ingénieur), image à retenir, preuves (figures), quiz, questions du jury liées |
| Labo | Topologie interactive, scénarios rejoués (panne du Master, scan, arrêt de DC1, arrêt SMTP), test de flux |
| Académie | Ports, protocoles, normes, outils, commandes, sigles, chiffres clés |
| QCM | Questions générées à partir des données du mémoire, chrono, examen blanc, rappels programmés |
| Cartes | 380 questions du jury, sigles, ports, chiffres, commandes en répétition espacée |
| Jeux | Mémo des ports, autorisé ou refusé, calcul /26, chiffres éclairs, sigles express, remettre dans l'ordre |
| Jury | Question lue à voix haute, réponse à l'oral, mots clés couverts, débit, mots parasites, correction IA facultative |
| Oral | Script par diapositive, masquage progressif, enregistrement, répétition complète chronométrée, coaching, respiration, échauffement |
| IA | Recherche dans les documents (hors ligne) ou réponses rédigées par un modèle, avec sources |
| Progrès | Temps d'étude, maîtrise, liste « à vérifier », liste du jour J, export de la progression |

## Mettre en ligne sur GitHub Pages

Le site est statique : aucun serveur, aucune compilation.

1. Copier le dossier dans un dépôt GitHub (par exemple le dossier `soutenance/` du dépôt `Aramayac.github.io`).
2. Le site est alors servi à l'adresse `https://aramayac.github.io/soutenance/`.
3. Après chaque modification de fichier, relancer `python3 build/gen_sw.py` (ou modifier la constante `V` de `sw.js`) pour que les téléphones récupèrent la nouvelle version.

Pour tester en local : `python -m http.server 8000` dans ce dossier, puis ouvrir `http://localhost:8000`.

## IA

Sans clé, l'assistant cherche dans les documents et affiche les passages exacts. Avec une clé (Anthropic ou Google Gemini), il rédige les réponses et corrige les réponses du jury. La clé est enregistrée uniquement dans le navigateur de l'appareil ; elle n'est jamais dans le dépôt.

## Voix

La reconnaissance vocale fonctionne dans Chrome et Edge (connexion Internet nécessaire). La lecture à voix haute fonctionne dans tous les navigateurs récents.

## Confidentialité

La page porte `noindex, nofollow` : elle n'est pas proposée aux moteurs de recherche, mais elle reste accessible à toute personne qui a le lien. La progression est stockée dans le navigateur (export et import possibles depuis la page Progrès).
