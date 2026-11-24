---
name: nego-trainer-content
description: Use when a teacher asks to write, translate or fix a scenario (content file) for the Nego Trainer negotiation practice tool. Produces a JSON scenario in the nego-trainer/1 format and checks it by running the engine.
---

# Écrire du contenu pour Nego Trainer

Nego Trainer lit tout son contenu dans un fichier JSON au format `nego-trainer/1`, documenté dans `docs/FORMAT.md`. Le moteur `js/engine.js` applique les règles ; ne le modifiez pas pour ajouter du contenu.

## Avant d'écrire : demander à l'enseignant

Demandez seulement ce qui manque :

1. La situation (secteur, objet, qui achète, qui vend).
2. Le tempérament de l'interlocuteur, et s'il y a deux interlocuteurs non alignés.
3. Les pièges à faire rencontrer (catalogue `errors` de `content/fr.json`).
4. Les ordres de grandeur réalistes (prix, mandat, alternatives).

## Procédure

1. Partez d'un scénario existant de `content/fr.json` (par exemple `fournisseur`) comme modèle.
2. Fixez d'abord les nombres sur la réglette `issue` :
   - `mandate.limit` et `batna.me.value` : le plancher de l'expert est le plus exigeant des deux ;
   - `counterpart.reservation` du bon côté du plancher (sinon aucun accord n'est possible) ;
   - `counterpart.opening` plus favorable à l'autre partie que sa `reservation`.
3. Écrivez les étapes dans l'ordre de la conversation, chacune avec un `stage` de `sequence` (1 mandat, 2 alternatives, 3 objectifs, 4 cadrage, 5 tempérament et intérêts, 6 ancrage, 7 concessions, 8 tensions, 9 conclusion) et une `category` (A à I). Il faut : une étape `offer` avec `anchor: true`, une étape `offer` avec `concession: true` et `final: true`, des `trades`, une étape de conclusion et une étape `end`.
4. Pour chaque étape `choice` : une option `best` (avec `concept` et `feedback`), des options `trap` (avec `error` et `reply` qui montre la conséquence), éventuellement une option `ok`. Un `hint` pour chaque étape.
5. Textes : désignez les personnes par `{{me}}`, `{{them}}`, `{{them2}}`, sans accord de genre qui dépende de la personne ; n'inventez pas de noms (l'apprenant choisit les personnages).
6. Écrivez `solution` : `anchor`, `target`, `walkaway`, et une offre pour chaque étape `offer` du meilleur chemin. Calculez les contre-offres : position + (offre − position) × concessionRate (× reciprocity avec contrepartie), bornée par `reservation`. L'offre finale doit être acceptable pour l'autre partie.
7. Vérifiez : `node tools/check-content.js votre-fichier.json`. Corrigez jusqu'à obtenir « ✓ ». Le script joue la solution de bout en bout et génère la relecture experte.

## Exemple

Voir la section « Exemple complet » de `docs/FORMAT.md` (tutoriel en quatre étapes) et les trois scénarios de `content/fr.json`.

## Rappel

Les représentations de personnes (personnages, situations) doivent être relues par des personnes concernées. L'effet sur l'apprentissage reste à observer en classe.
