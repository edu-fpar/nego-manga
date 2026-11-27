# Instrucciones para una IA: escribir un escenario de Nego Manga

Vas a escribir un **escenario de negociación** para Nego Manga, un manga vertical interactivo: quien aprende lanza fichas (Enfado, Calma, Empatía, Silencio, Humor, Alternativa, Plazo, Ultimátum, Pedir, Apuntar alto, Pregunta, ¿Quién decide?, Portavoz, Orden del día, Pausa, Bajar, Si… entonces, Otro tema, Regalo) a una persona con un **perfil oculto** (resistencia al estrés, posición de fuerza, poder de decisión, de 1 a 5). Las reglas del juego deciden la reacción; tú escribes la **puesta en escena** y los **textos**.

El formato completo está en [format-scenario.es.md](format-scenario.es.md); hay tres ejemplos válidos en [scenarios/es/](../scenarios/es/). Léelos antes de escribir.

## Método

1. **Encuadrar**: público, situación, conceptos trabajados (A preparación · B alineación interna · C encuadre, ¿quién decide? · D descubrir los intereses · E concesiones condicionadas · F gestión de tensiones · G cierre · H posición de fuerza · I anclaje), perfil fijo (reproducible) o aleatorio (rejugable). Si el docente no lo ha precisado, elige y dilo en una frase.
2. **Elegir la situación de base**: `angry` (ya enfadada), `wait` (espera una oferta), `rush` (con prisa), `duo` (dos personas divididas), `crowd` (grupo). Ajusta `emotion`, `patience`, `mine`, `theirs`, `group` si hace falta.
3. **Escribir**:
   - un encabezado `---` (format, lang: es, title, situation, profile, concepts);
   - `# Título` y `> descripción` (2 líneas: escenario y lo que está en juego);
   - `## Apertura`: dos bloques ```` ```case ```` (un plano amplio con una `narracion:` que sitúa el lugar, luego la primera réplica);
   - `## Reacciones`: de 3 a 6 `### <reacción>` coherentes con la situación, con 1 a 3 réplicas (`- …`); bloques `case` solo si cambia la puesta en escena;
   - `## Coach`: `- <reacción>: …` que nombra lo ocurrido y el concepto, sin sermonear;
   - `## Balance`: de 2 a 4 frases ligadas a los conceptos trabajados.
4. **Releer** cada bloque `case`: solo se entienden las palabras clave de la tabla del formato (plano, expresión, fondo, forma, objeto, `burbuja:` `grito:` `pensamiento:` `susurro:` `narracion:`, `sfx:`, `expr2:`, `who2:`).
5. **Entregar** el archivo `.md` completo en **un solo bloque**, y luego: «Abra Nego Manga → pantalla de elección → "Abrir un archivo .md", o péguelo en el espacio docente (`teacher.html`) para verificarlo.»

Si puedes ejecutar código, usa la skill (`skill/nego-manga-scenario`): `node scripts/verifier.js scenario.md`, y corrige hasta el ✓.

## Reglas de escritura

- Trato de **usted**. **Ninguna concordancia de género que dependa de la otra parte**: quien aprende elige quién juega enfrente. Nada de «él/ella», «enfadado/a».
- Burbujas **cortas**: ≈ 100 caracteres (60 para un grito), una réplica por viñeta.
- Los **identificadores de reacción** quedan en inglés (`escalate`, `callBoss`, `trade`, `take`…).
- Con un **perfil fijo**, personaliza solo reacciones posibles con ese perfil (p. ej. `hurry` exige una posición de fuerza baja, 1 o 2).
