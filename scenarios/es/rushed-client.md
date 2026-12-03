---
format: nego-manga/1
lang: es
title: El cliente con prisa
situation: rush
patience: 6
profile: stress=2 power=2 decision=4
concepts: H, C, E
---

# El cliente con prisa

> Usted vende un software. Su cliente tiene un tren en veinte minutos, exige un 10 % de descuento y amenaza con firmar en otra parte. El tiempo juega contra usted… o a su favor.

## Apertura

```case
objeto reloj negro banda sfx:"TIC TAC"
narracion: "Estación de Atocha, 17:40. El tren sale a las 18:00."
```

```case
duo oficina frio who2:jugador
narracion: "Usted vende el software. Este cliente: el 20 % de su facturación."
```

```case
medio oficina frio
narracion: "Su objetivo: firmar esta noche sin malvender."
burbuja: "Tengo veinte minutos. Un diez por ciento menos, o firmo en otra parte."
```

## Reacciones

### hurry
- Vale, vale, pero rápido.
- Bueno… podemos verlo, pero no tengo todo el día.

### worried
- Espere… ¿de verdad tiene otra oferta?

## Coach

- hurry: Un cliente con prisa lleva mal las esperas: el plazo trabaja para usted.
- worried: La amenaza ocultaba una posición débil: su alternativa pesa más que la de la otra parte.

## Balance

Un cliente **con prisa que amenaza** no siempre tiene alternativa: póngala a prueba (su alternativa, un plazo) antes de ceder. El anclaje alto y el tiempo pesan más que las amenazas. Una concesión solo se da **a cambio** de algo (volumen, duración, pago).
