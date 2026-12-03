---
format: nego-manga/1
lang: es
title: Un proveedor de mal humor
situation: angry
profile: random
concepts: F, C, E
---

# Un proveedor de mal humor

> Su harinera quiere un +15 % y le reprocha sus plazos de pago. Calme los ánimos, averigüe quién decide e intercambie en lugar de ceder.

## Apertura

```case
objeto cuaderno banda
narracion: "Usted compra la harina de doce panaderías."
```

```case
duo oficina frio who2:jugador
narracion: "Enfrente: la harinera que le abastece desde hace diez años."
burbuja: "Subimos un 15 % el mes que viene."
```

```case
cerca velocidad enfado
narracion: "Su objetivo: menos del 5 %."
grito: "¡¿Y usted paga a 90 días?! ¿Le parece normal?"
```

## Reacciones

### escalate
- Una amenaza más y me voy.
- ¡No sabe con quién está hablando!

### callBoss
```case
objeto telefono estallido sfx:RIIING
```
```case
medio oficina preocupado
burbuja: "Tengo que llamar a nuestra directora comercial."
```

### relief
- Gracias. Sus plazos de pago me cuestan caro.

## Coach

- escalate: Ante un proveedor que ya llega con enfado, responder con enfado acerca la ruptura.
- take: Ha cedido sin pedir nada a cambio. Pruebe «Si… entonces».

## Balance

Tres reflejos ante alguien con enfado: **bajar la emoción** antes de negociar, **saber quién decide** antes de cerrar, e **intercambiar** (si… entonces) en lugar de ceder.
