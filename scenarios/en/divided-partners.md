---
format: nego-manga/1
lang: en
title: Two Divided Partners
situation: duo
profile: random
concepts: C, D, E
---

# Two Divided Partners

> You're buying a small agency. Across the table, two partners who disagree with each other: until someone speaks for both, nothing moves.

## Opening

```case
object notebook strip
caption: "You want to buy the Horizon agency."
```

```case
duo office neutral expr2:suspicious who2:group
caption: "Across the table: the two partners. Both must sign."
```

```case
duo tone neutral expr2:suspicious who2:group
caption: "Your goal: one price, and one voice across the table."
bubble: "We… don't quite share the same position yet."
```

## Reactions

### cacophony
```case
duo lightning angry expr2:angry who2:group tilted sfx:"BLAH BLAH"
caption: "“It's too low!” — “No, it's fair!”"
```

### align
- Alright. I'll speak for both of us.

### explain
- What matters to us is keeping the team.

## Coach

- cacophony: As long as the group has no spokesperson, no concession is possible. Ask who speaks.
- align: A spokesperson is named: the group can finally move.

## Debrief

In a **multi-party** negotiation, start by **framing**: who speaks, who decides. Only then look for **interests** (here, keeping the team) and trade.
