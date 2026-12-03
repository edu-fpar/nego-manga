---
format: nego-manga/1
lang: en
title: The Angry Supplier
situation: angry
profile: random
concepts: F, C, E
---

# The Angry Supplier

> Your flour mill wants +15% and blames your payment terms. Calm things down, find out who decides, trade rather than give in.

## Opening

```case
object notebook strip
caption: "You buy the flour for twelve bakeries."
```

```case
duo office cold who2:player
caption: "Across the table: the mill that has supplied you for ten years."
bubble: "Prices go up 15% next month."
```

```case
close speed angry
caption: "Your goal: under 5%."
shout: "And you pay at 90 days! Is that normal?!"
```

## Reactions

### escalate
- One more threat and I'm leaving.
- You don't know who you're talking to!

### callBoss
```case
object phone burst sfx:RIIING
```
```case
medium office worried
bubble: "I need to call our sales director."
```

### relief
- Thank you. Your payment terms cost me a lot.

## Coach

- escalate: With a supplier who's already angry, answering anger with anger brings you closer to a breakdown.
- take: You gave in without asking for anything. Try "If… then".

## Debrief

Three reflexes with someone who's upset: **bring the emotion down** before negotiating, **know who decides** before closing, and **trade** (if… then) instead of giving in.
