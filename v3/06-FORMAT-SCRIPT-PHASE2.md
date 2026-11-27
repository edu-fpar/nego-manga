# Phase 2 (plus tard) — écrire des scénarios en markdown

> **Ébauche, à ne pas implémenter dans le prototype.** Elle sert à une seule chose maintenant : que le prototype range son contenu de façon à ce que ce format ne soit plus qu'un convertisseur (markdown → JSON).
> Modèles : `contract-lab` (blocs ```` ```scene ````, skill + `verifier.js` qui fait tourner le moteur) et `micro-learning-app` (front-matter YAML, commentaires `<!-- slide: … -->`, page « skill » pour toute IA).

## Ce qu'un enseignant (ou un étudiant) écrira

```markdown
---
format: nego-manga/1
title: "Le fournisseur en colère"
lang: fr
style: encre            # style de départ ; l'apprenant peut changer
situation: angry        # une situation du fichier de règles (wait, angry, duo, crowd, rush) ou une nouvelle
profile: random         # ou fixe : { stress: 2, power: 4, decision: 1 }
---

# Le fournisseur en colère
> Livraison en retard, prix en hausse : votre fournisseur arrive déjà énervé.

## Ouverture
```case
récit: "Lundi, 8 h 30. Salle Atlas."
large bureau them:cold
```
```case
gros trame them:angry
hurlée: "Vous avez vu vos conditions de paiement ?!"
```

## Réactions
Seules les réactions qu'on veut personnaliser ; les autres gardent la recette par défaut.

### escalate
- « Encore une menace et je m'en vais. »
- « Vous ne savez pas à qui vous parlez. »

### callBoss
```case
objet téléphone sfx:DRRING
bulle: "Je dois appeler Mme Leroy, notre directrice achats."
```

## Coach
- after anger: « Avec un interlocuteur déjà en colère, répondre par la colère rapproche de la rupture. »
- concept free-concession: « Vous avez cédé sans rien demander. Essayez "Si… alors". »

## Bilan
- Concepts visés : BATNA, cadrage (qui décide), concession conditionnelle.
```

## Ce qu'il faudra fournir (comme dans contract-lab)

1. `docs/format-scenario.md` : la référence du format (front-matter, blocs `case`, sections Réactions / Coach / Bilan).
2. `tools/md-to-json.js` : le convertisseur (sans dépendance, Node et navigateur).
3. `tools/verifier.js` : fait tourner le moteur sur **tous les chemins courts** (toutes les suites de 1 à 3 jetons, tous les profils) et vérifie : chaque réaction atteignable a une recette, chaque texte tient dans sa bulle (longueur max), aucun accord de genre suspect (`é·e`, `il/elle` interdits), pas de jeton sans réplique.
4. `skill/nego-manga-script/SKILL.md` : démarche pour une IA (demander la situation, le public, les concepts visés → écrire le `.md` → lancer le vérificateur → corriger jusqu'à ✓), avec un exemple complet en `references/`.
5. `docs/instructions-ia.md` : la même chose pour une IA qui ne peut pas exécuter de code (copier-coller), et une page « enseignant » avec la consigne prête à copier (comme `teacher.html` de la v1).
6. Bibliothèque : `scenarios/*.md` + `?md=adresse` + lien de partage compressé `#md=…` (comme contract-lab).

## Ce que le prototype doit déjà respecter pour y arriver

- Tous les textes (répliques, coach, récitatifs, SFX) dans `data/manga.fr.json`, **jamais dans le JS**.
- Les recettes référencent des clés (`gros`, `angry`, `trame`, `éclat`) : le vocabulaire des blocs `case` sera exactement celui-là.
- Une situation = des valeurs de départ + un profil (aléatoire ou fixé) + des surcharges de répliques. Le moteur v2 sait déjà lire les situations.
