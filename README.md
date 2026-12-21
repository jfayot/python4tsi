# Python4TSI

Application en français pour réviser les deux semestres d’informatique de première année TSI. Elle comprend 18 fiches, 90 questions d’entraînement, 36 exercices, et 36 évaluations de cinq questions et un problème de programmation. Chaque activité propose une correction.

## Démarrage

Utiliser Node.js 24 ou 26, pnpm 11 et Python 3 pour les tests locaux.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Ouvrir l’adresse locale indiquée par Vite. Le site conserve les données dans IndexedDB sur cette origine. Un changement de port, de navigateur ou d’appareil donne accès à un autre espace de stockage. Utiliser **Paramètres** pour exporter puis importer un fichier JSON. L’import remplace la progression et les brouillons après confirmation. L’export contient également le code des tentatives.

## Lire une fiche

Les 18 chapitres s’ouvrent sur **Cours détaillé**. Les 125 sections couvrent les notions du programme, des cas limites et des applications qui vont au-delà des exercices. Le **Sommaire** permet de rejoindre une notion, la synthèse ou l’éditeur Python. **En bref** donne accès à la fiche courte.

Les 80 extraits du cours ont chacun un bouton **Tester cet exemple**. Modifiez le code, exécutez-le et observez le résultat dans la console. **Réinitialiser** restaure uniquement l’exemple ouvert. Son brouillon est enregistré séparément de celui de l’éditeur principal du chapitre et inclus dans les exports.

## Parcours et barème

La fiche précède un QCM, deux exercices et un bilan indépendant. La correction est accessible même en cas d’échec. La validation demande au moins quatre bonnes réponses sur cinq **et** tous les tests Python réussis lors d’une même tentative. Ouvrir la solution avant la soumission termine la tentative sans la valider. Même avec un chapitre validé à 4/5, le bilan explique le choix incorrect et la réponse attendue. Le détail reste consultable dans **Mes acquis**. Les séries A et B alternent, les chapitres restent accessibles et les réussites antérieures sont conservées.

Le tableau de bord affiche les chapitres validés, les exercices d’entraînement réussis au moins une fois et la moyenne des QCM d’entraînement terminés. Recommencer un QCM remplace son résultat. La page **Mes acquis** affiche les réponses correctes par compétence de la dernière évaluation soumise ou, à défaut, du QCM. Le détail de chaque tentative reste consultable.

## Matrice de couverture

Références : [arrêté du 9 juillet 2021](https://www.education.gouv.fr/bo/21/Hebdo30/ESRS2111438A.htm) et [annexe 4, pages 5 à 7 et 10 du programme d’informatique TSI](https://cache.media.education.gouv.fr/file/30/31/7/ensecsup438_annexe_1416317.pdf#page=148). Le découpage par chapitre est pédagogique. Le semestre 3 relève de la deuxième année.

| Partie | Thème | Chapitres et applications |
|---|---|---|
| S1 et annexe A | Environnement, indentation, affectation, types, opérations, comparaisons, conditions, boucles, portée, appels, commentaires, assertions | 01–03, 11 · calculs électriques, seuils et contrats |
| S1 et annexe A | Chaînes, tuples, listes, tranches, copies, dictionnaires et itérations | 04–05 · inventaire, occurrences et extrema |
| S1 | Recherche séquentielle et boucles imbriquées | 05–06, 10 · motifs, trapèzes et bulles |
| S1 et annexe A | Modules, fichiers texte, traitement et représentation de données | 06 · moyenne et histogramme |
| S1 | Algorithmes dichotomiques et coût logarithmique | 07 · recherche et approximation de racines |
| S1 | Récursivité | 08, 10, 18 · chaînes, tri et parcours |
| S1 | Tableaux à deux dimensions et images | 09 · négatif, rotation et seuillage |
| S1 | Tris et propriétés | 10 · insertion, sélection, bulles, partition-fusion et comptage |
| S1 et S2 §2.1 | Instructions, expressions, effets de bord, spécifications, préconditions, postconditions, assertions, tests aux limites, justification | 03, 04, 11 · validation des entrées et construction de tests |
| S1 et S2 §2.1 | Variants, invariants, terminaison, correction, complexité temporelle et spatiale | 05, 07, 10, 12–13 · sommes préfixes, division euclidienne, nombre de comparaisons |
| S2 §2.2 | Entiers signés et non signés, multiprécision, réels, décimaux, flottants et précision | 14–15 · complément à deux et tolérances |
| S2 §2.3 | Vocabulaire, orientation, pondération, degrés et chemins | 16 · réseau de stations |
| S2 §2.3 | Représentations, coûts et opérations élémentaires | 17 · conversion, ajout et suppression |
| S2 §2.3 | Piles, files, parcours, cycles et connexité | 18 · BFS, DFS, composantes et recherche de cycle |

## Fonctionnement et limites

- React, TypeScript, Tailwind CSS et React Router avec fragments. Aucun serveur applicatif ni compte requis.
- CodeMirror et Pyodide sont chargés à la demande. Vite sert les fichiers du paquet Pyodide local pendant le développement et les copie dans la construction de production. La première exécution demande le téléchargement du moteur WebAssembly.
- Chaque lancement crée un Web Worker neuf. Arrêt manuel ou automatique après 10 secondes de calcul. La console limite les sorties à 12 000 caractères. Le chargement dispose d’un délai distinct de 45 secondes.
- Bibliothèque standard fournie par Pyodide, sans installation de paquets externes. Les fonctions pédagogiques `graphique(valeurs)` et `image(matrice)` rendent les résultats localement. Les fichiers virtuels `mesures.txt`, `essai.txt` et `vide.txt` sont recréés à chaque lancement. Pas de saisie interactive avec `input()`.
- L’environnement est conçu pour l’autoformation. Le worker sépare l’exécution de l’interface, mais du code Python peut interagir avec des API JavaScript du navigateur. Exécuter uniquement du code de confiance. Les tests comparent les résultats sur des cas choisis. Ils ne certifient ni la méthode ni la complexité. Les corrections sont distribuées avec le site.

## Modifier le contenu

Pour chaque chapitre, deux fichiers portent le même numéro dans `src/content`. Par exemple, `01.md` contient le cours détaillé et `01.json` regroupe le résumé dans `lesson`, les objectifs, les compétences, l’exemple principal et les activités.

Dans le Markdown, commencer la fiche par un titre de niveau 2 (`##`). Chaque titre de ce niveau crée une entrée du sommaire. Les tableaux utilisent la syntaxe GitHub Flavored Markdown. Les blocs de code balisés avec `python` s’ouvrent dans un éditeur interactif. Chaque bloc doit pouvoir s’exécuter seul, avec les fichiers virtuels fournis, et afficher son résultat. Les brouillons sont repérés par numéro de chapitre et ordre d’apparition des exemples. Préférer un ajout en fin de fiche pour conserver la correspondance avec les brouillons existants.

Dans le JSON, les questions 1 à 5 forment le QCM, les questions 6 à 10 la série A et les questions 11 à 15 la série B. Les indices `answer` et `skill` commencent à 0. Le tableau `explanations` contient une justification par choix, dans le même ordre que `options`. Les deux premiers exercices servent à l’entraînement, les deux derniers à l’évaluation.

Pour remplacer un exercice, fournir une signature sans `def`, une consigne, un indice, une explication, la solution Python et des cas `call` / `expected`. Ces deux derniers champs sont des expressions Python de confiance, définies dans le dépôt. Utiliser `AssertionError` pour une entrée volontairement invalide. Conserver les identifiants et l’ordre des activités pour que les sauvegardes demeurent interprétables. Une réorganisation nécessite une migration du format versionné dans `src/model.ts`.

## Vérifier et déployer

```sh
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm e2e
pnpm preview
```

Vitest contrôle le contenu, le barème et la sauvegarde. Python exécute les 18 exemples principaux, les 80 extraits de cours et les 231 cas de référence. Playwright utilise Chrome sur macOS s’il est installé, sinon Chromium. Il teste la navigation, la persistance, les corrections, les erreurs, le délai d’arrêt et les tracés aux formats ordinateur et mobile. Il vérifie également les extraits affichés et chaque solution avec Pyodide. Relancer la construction avant les tests navigateur.

Pour publier, servir le contenu intégral de `dist/` par HTTP(S), à la racine ou dans un sous-répertoire. Conserver les fichiers `runner.js`, `check.py` et le dossier `python/`. Servir les modules JavaScript sous un type JavaScript et les fichiers WASM sous `application/wasm`. Une ouverture directe par `file://` ne permet pas de lancer le worker.
