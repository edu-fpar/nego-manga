---
format: nego-manga/1
lang: fr
title: Deux associés divisés
situation: duo
profile: random
concepts: C, D, E
---

# Deux associés divisés

> Vous rachetez une petite agence. En face, deux associés qui ne sont pas d'accord entre eux : tant que personne ne parle pour les deux, rien n'avance.

## Ouverture

```case
large bureau neutre
récit: "Mardi, 14 h. Agence Horizon, salle du fond."
```

```case
duo trame neutre expr2:méfiant who2:groupe
bulle: "Nous… n'avons pas encore tout à fait la même position."
```

## Réactions

### cacophony
```case
duo éclairs colère expr2:colère who2:groupe penchée sfx:"BLA BLA"
récit: "« C'est trop bas ! » — « Non, c'est correct ! »"
```

### align
- D'accord. C'est moi qui parle pour nous deux.

### explain
- Ce qui compte pour nous, c'est que l'équipe reste.

## Coach

- cacophony: Tant que le groupe n'a pas de porte-parole, aucune concession n'est possible. Demandez qui parle.
- align: Un porte-parole désigné : le groupe peut enfin bouger.

## Bilan

Dans une négociation **à plusieurs**, commencez par **cadrer** : qui parle, qui décide. Ensuite seulement, cherchez les **intérêts** (ici, garder l'équipe) et échangez.
