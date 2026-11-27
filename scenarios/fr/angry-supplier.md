---
format: nego-manga/1
lang: fr
title: Le fournisseur en colère
situation: angry
profile: random
concepts: F, C, E
---

# Le fournisseur en colère

> Livraison en retard, prix en hausse : votre fournisseur arrive déjà énervé. Calmez le jeu, découvrez qui décide, puis échangez plutôt que de céder.

## Ouverture

```case
large bureau neutre biseau-bas
récit: "Lundi, 8 h 30. Salle Atlas. Le camion n'est toujours pas arrivé."
```

```case
gros vitesse colère
hurlée: "Vous avez vu vos conditions de paiement ?!"
```

## Réactions

### escalate
- Encore une menace et je m'en vais.
- Vous ne savez pas à qui vous parlez !

### callBoss
```case
objet téléphone éclat sfx:DRRING
```
```case
moyen bureau inquiet
bulle: "Je dois appeler Mme Leroy, notre directrice des achats."
```

### relief
- Merci. Ces retards me coûtent aussi très cher.

## Coach

- escalate: Face à un fournisseur déjà en colère, répondre par la colère rapproche de la rupture.
- take: Vous avez cédé sans rien demander. Essayez « Si… alors ».

## Bilan

Trois réflexes face à quelqu'un d'énervé : **faire redescendre l'émotion** avant de négocier, **savoir qui décide** avant de conclure, et **échanger** (si… alors) au lieu de céder.
