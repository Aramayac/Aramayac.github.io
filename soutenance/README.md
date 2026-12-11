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

## IA (open source, sans clé)

Sans modèle, l'assistant cherche dans les documents (recherche BM25 locale) et affiche les passages exacts.

Pour des réponses rédigées, deux moteurs libres et gratuits, choisis dans « Réglages de l'IA » :

- **Dans le navigateur : [WebLLM](https://github.com/mlc-ai/web-llm)** (Apache-2.0, bibliothèque incluse dans `assets/vendor/web-llm/`). Un modèle Qwen (Apache-2.0) est téléchargé une fois depuis Hugging Face et tourne avec WebGPU (Chrome ou Edge à jour), puis hors connexion. Modèles proposés : Qwen2.5-1.5B (≈ 1,6 Go), Qwen2.5-3B (≈ 2,5 Go, recommandé), Qwen3.5-2B (≈ 2,2 Go), Qwen3-4B (≈ 3,4 Go).
- **Sur le PC : [Ollama](https://ollama.com)** (MIT). Installer Ollama, autoriser le site avec `[Environment]::SetEnvironmentVariable("OLLAMA_ORIGINS","https://aramayac.github.io","User")`, redémarrer Ollama, puis `ollama pull qwen2.5:3b`.

Dans les deux cas, les extraits trouvés dans les documents sont donnés au modèle avec la consigne de ne rien inventer et de citer ses sources.

## Voix

La reconnaissance vocale fonctionne dans Chrome et Edge (connexion Internet nécessaire). La lecture à voix haute fonctionne dans tous les navigateurs récents.

## Confidentialité

La page porte `noindex, nofollow` : elle n'est pas proposée aux moteurs de recherche, mais elle reste accessible à toute personne qui a le lien. La progression est stockée dans le navigateur (export et import possibles depuis la page Progrès).
