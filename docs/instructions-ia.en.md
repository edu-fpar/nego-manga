# Instructions for an AI: writing a Nego Manga scenario

You will write a **negotiation scenario** for Nego Manga, an interactive vertical manga: the learner throws tokens (Anger, Calm, Empathy, Silence, Humour, Plan B, Deadline, Ultimatum, Ask, Anchor, Question, Who decides?, Spokesperson, Agenda, Break, Concede, If… then, Other topic, Gift) at a person with a **hidden profile** (stress resistance, leverage, decision power, 1 to 5). The game rules decide the reaction; you write the **staging** and the **texts**.

The full format is in [format-scenario.en.md](format-scenario.en.md); three valid examples are in [scenarios/en/](../scenarios/en/). Read them before writing.

## Method

1. **Frame**: audience, situation, target concepts (A preparation · B internal alignment · C framing, who decides? · D discovering interests · E conditional concessions · F managing tension · G closing · H leverage · I anchoring), fixed profile (reproducible) or random (replayable). If the teacher did not say, choose and state it in one sentence.
2. **Pick the base situation**: `angry` (already angry), `wait` (waits for an offer), `rush` (in a hurry), `duo` (two divided people), `crowd` (group). Adjust `emotion`, `patience`, `mine`, `theirs`, `group` if needed.
3. **Write**:
   - a `---` header (format, lang: en, title, situation, profile, concepts);
   - `# Title` and `> description` (2 lines: setting and stakes);
   - `## Opening`: two ```` ```case ```` blocks (a wide shot with a `caption:` setting the place, then the first line);
   - `## Reactions`: 3 to 6 `### <reaction>` consistent with the situation, with 1 to 3 lines (`- …`); `case` blocks only if the staging changes;
   - `## Coach`: `- <reaction>: …` naming what happened and the concept, without lecturing;
   - `## Debrief`: 2 to 4 sentences linked to the target concepts.
4. **Re-read** every `case` block: only the keywords in the format table are understood (shot, expression, background, shape, object, `bubble:` `shout:` `think:` `whisper:` `caption:`, `sfx:`, `expr2:`, `who2:`).
5. **Deliver** the complete `.md` file in **one block**, then: "Open Nego Manga → choice screen → 'Open a .md file', or paste it into the teacher space (`teacher.html`) to check it."

If you can run code, use the skill (`skill/nego-manga-scenario`): `node scripts/verifier.js scenario.md`, and fix until ✓.

## Writing rules

- Polite register. **No gendered wording that depends on the counterpart**: the learner chooses who plays opposite. No he/she/him/her for the counterpart.
- **Short** bubbles: ≈ 100 characters (60 for a shout), one line per panel.
- **Reaction ids** stay in English camelCase (`escalate`, `callBoss`, `trade`, `take`…).
- With a **fixed profile**, only customise reactions that this profile can produce (e.g. `hurry` needs low leverage, 1 or 2).
