---
name: nego-manga-scenario
description: Écrire, convertir ou corriger un scénario de négociation pour Nego Manga (format markdown nego-manga/1) à partir d'une situation, d'une étude de cas ou d'un cours, puis le vérifier avec le vrai moteur du jeu. Write, convert or fix a Nego Manga negotiation scenario (nego-manga/1 markdown) from a situation, case study or course, and verify it with the game engine. Escribir, convertir o corregir un escenario de negociación para Nego Manga (markdown nego-manga/1) a partir de una situación, un caso o un curso, y verificarlo con el motor del juego. Mots-clés : négociation, scénario, manga, BATNA, MAAN, ancrage, concession, jeu sérieux, Moodle, SCORM.
---

# Écrire un scénario Nego Manga

Nego Manga est un manga vertical interactif : l'apprenant lance des jetons de négociation (Colère, Silence, Si… alors, Qui décide ?…) sur une personne au profil caché, et chaque réaction s'affiche en cases de manga. Un **scénario** est un fichier markdown qui fixe la situation de départ, écrit les cases d'ouverture et personnalise les répliques, les cases et les lignes du coach de certaines réactions. Le moteur (règles des réactions) ne change pas : on écrit la **mise en scène** et les **textes**.

## Ressources

| Fichier | Contenu |
|---|---|
| `references/format-scenario.fr.md` (`.en.md`, `.es.md`) | le format complet : en-tête, sections, blocs `case`, mots-clés dans les 3 langues, règles d'écriture |
| `references/exemples/<langue>/*.md` | trois scénarios complets et valides par langue |
| `scripts/verifier.js` | vérification avec le vrai moteur : `node scripts/verifier.js mon-scenario.md` |

## Choisir la langue

| Demande en… | `lang:` | Mots-clés des cases | Exemple à imiter |
|---|---|---|---|
| français | `fr` | `bulle:`, `récit:`, `gros`, `colère`… | `references/exemples/fr/` |
| anglais | `en` | `bubble:`, `caption:`, `close`, `angry`… | `references/exemples/en/` |
| espagnol | `es` | `burbuja:`, `narracion:`, `cerca`, `enfado`… | `references/exemples/es/` |

## Démarche

1. **Lire** `references/format-scenario.<langue>.md` et un exemple de la même langue.
2. **Cadrer** avec l'enseignant (ou déduire de la demande) : le public, la situation (fournisseur, client, collègue, groupe…), les **concepts visés** (lettres A à I), et si le profil caché doit être **fixé** (scénario reproductible, réactions prévisibles) ou **aléatoire** (rejouable).
3. **Choisir la situation de base** la plus proche : `angry` (déjà en colère), `wait` (attend une offre), `rush` (pressé, peu de patience), `duo` (deux personnes divisées), `crowd` (groupe). Ajuster `emotion`, `patience`, `mine`, `theirs`, `group` si besoin.
4. **Écrire** :
   - `# Titre`, `> description` (2 lignes, le décor et l'enjeu) ;
   - `## Ouverture` : 2 cases (un plan large avec un récitatif qui pose le lieu et l'heure, puis la première réplique de l'autre partie) ;
   - `## Réactions` : 3 à 6 réactions **cohérentes avec la situation et le profil**, avec 1 à 3 répliques chacune ; des cases seulement si la mise en scène doit changer (un objet, un personnage nommé au téléphone…) ;
   - `## Coach` : une ligne par réaction personnalisée, qui nomme ce qui s'est passé et le concept, sans faire la leçon ;
   - `## Bilan` : 2 à 4 phrases qui relient la partie aux concepts visés.
5. **Vérifier** : `node scripts/verifier.js scenario.md`. Corriger **toutes les erreurs** (✗) ; traiter les remarques (⚠) : texte trop long, marque de genre, réaction jamais atteinte avec le profil fixé (changer le profil ou la réaction). Recommencer jusqu'au ✓.
6. **Livrer** le fichier `.md` complet dans un seul bloc, puis une phrase pour l'enseignant : « Ouvrez Nego Manga, écran de choix → « Ouvrir un fichier .md » (ou glissez le fichier sur la page), choisissez qui joue en face, puis Commencer. »

Sans possibilité d'exécuter du code : relire soi-même chaque bloc `case` avec le tableau des mots-clés, et le signaler à l'enseignant (il peut vérifier sur la page enseignant du jeu, `teacher.html`).

## Règles qui comptent

- **Aucun accord de genre qui dépende de l'interlocuteur** : l'apprenant choisit qui joue en face (12 personnages variés). Pas de « il/elle », « content·e », he/she, él/ella. Le personnage du décideur ou d'un tiers peut être nommé (« Mme Leroy »).
- **Vouvoiement** (français), registre poli (anglais), **usted** (espagnol).
- **Bulles courtes** : ≈ 100 caractères, 60 pour une bulle hurlée ; une seule réplique par case.
- Les **identifiants de réaction** restent en anglais (`escalate`, `callBoss`, `trade`…) quelle que soit la langue.
- Une réaction n'arrive que si les règles du jeu la produisent (coup joué × profil caché). Avec un profil fixé, le vérificateur signale les réactions personnalisées qui ne peuvent jamais arriver.
- Ne pas inventer de mots-clés : seuls ceux du tableau du format sont compris.

## Réactions utiles par concept

| Concept | Réactions à soigner |
|---|---|
| C cadrage (qui décide ?) | `callBoss`, `nod`, `veto`, `align`, `cacophony`, `puzzled` |
| D intérêts | `explain`, `idea` |
| E concessions conditionnelles | `trade`, `reciprocate`, `take`, `counter`, `fill` |
| F tensions | `escalate`, `tense`, `relax`, `relief`, `breathe`, `outburst`, `leaveReturn`, `walkout` |
| H rapport de force | `worried`, `shrug`, `hurry`, `resent`, `cave`, `absorb` |
| I ancrage | `irritated`, `note` |
| G conclusion | `deal` |
