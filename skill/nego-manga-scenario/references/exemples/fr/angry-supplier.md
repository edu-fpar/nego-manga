---
format: nego-manga/1
lang: fr
title: Le fournisseur en colère
situation: angry
profile: random
concepts: F, C, E
---

# Le fournisseur en colère

> Votre meunerie veut augmenter la farine de 15 % et vous reproche vos délais de paiement. Calmez le jeu, trouvez qui décide, échangez au lieu de céder.

## Ouverture

```case
objet carnet bande
récit: "Vous achetez la farine de douze boulangeries."
```

```case
duo bureau froid who2:joueur
récit: "En face : la meunerie qui vous livre depuis dix ans."
bulle: "Nous passons à +15 % le mois prochain."
```

```case
gros vitesse colère
récit: "Votre but : moins de 5 %."
hurlée: "Et vous payez à 90 jours ! C'est normal ?!"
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
bulle: "Je dois appeler ma directrice commerciale."
```

### relief
- Merci. Vos délais de paiement me coûtent cher.

## Coach

- escalate: Face à un fournisseur déjà en colère, répondre par la colère rapproche de la rupture.
- take: Vous avez cédé sans rien demander. Essayez « Si… alors ».

## Bilan

Trois réflexes face à quelqu'un d'énervé : **faire redescendre l'émotion** avant de négocier, **savoir qui décide** avant de conclure, et **échanger** (si… alors) au lieu de céder.
