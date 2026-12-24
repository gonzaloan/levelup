// The words the lesson's widgets share.
export const T = {
  en: {
    back: "Back", next: "Next", again: "Again", of: (i: number, n: number) => `${i} of ${n}`, row: "Row", empty: "nothing", try: "Try it", right: "That's it.", wrong: "Not that one. Try again.",
    sum: "This stretch adds up to", best: "Best so far", more: "Keep going to the end to be sure.", all: (n: number, b: string): string => `You checked all ${n} stretches. The best one is ${b}.`,
    find: (x: number): string => `Find the ${x}`, card: (k: number, v?: number): string => (v === undefined ? `Card ${k}, face down` : `Card ${k}: ${v}`), start: "Tap a card to turn it over.",
    low: (v: number, x: number): string => `${v} is less than ${x}. Nothing to its left can be the one.`, high: (v: number, x: number): string => `${v} is more than ${x}. Nothing to its right can be the one.`,
    found: (n: number, most: number): string => `Found it in ${n === 1 ? "1 look" : `${n} looks`}. Always turning over the middle one, it never takes more than ${most}.`,
    pair: (x: number): string => `Two that add up to ${x}`, swap: (a: number, b: number): string => `Swap the ${a} for the ${b}`, short: (n: number): string => `${n} short.`, over: (n: number): string => `${n} over.`,
    lower: "That would add up to even less, and you're already short. Try the other side.", higher: "That would add up to even more, and you're already over. Try the other side.",
    pairFound: (n: number, all: number): string => `Found it in ${n} moves. There were ${all} pairs to check one by one.`,
    size: "How many items?", grow: { log: "Halve what's left each time", n: "Go through the list once", nlogn: "Sort the list", n2: "Compare each one with all the rest" }, steps: "steps",
    speed: "Assuming 200 million steps per second. The cross means: more than 1 second.", less: "under 1 ms", units: { ms: "ms", s: "s", min: "min", h: "h" }, fits: "fits in 1 second", not: "doesn't fit in 1 second", model: "The model answers",
    merge: {
      start: "Count them in both words.", q: "Which pair appears the most?", again: "Now look again.", learned: "Pieces learned",
      less: (p: string, n: number): string => `“${p}” appears ${n === 1 ? "once" : `${n} times`}. Another pair appears more.`, glued: (p: string, n: number): string => `“${p}” appears ${n} times. From now on it's a single piece.`,
      done: (x: string): string => `No pair repeats anymore. ${x}`, count: (w: string, n: number): string => `${w} is ${n === 1 ? "1 piece" : `${n} pieces`}.`,
    },
    map: { start: "Tap a word to see what's close to it.", near: (x: string[]): string => `Closest: ${x.join(" and ")}.` },
    look: { start: "Tap a word to see where it looks.", later: "It can't see the words that come after." },
    desk: {
      used: (a: string, b: string): string => `${a} of ${b} tokens used`, summary: "Summary", add: "Add a message", drop: "Drop the oldest", sum: "Summarize", start: "Add messages until it's full.",
      added: (left: string): string => `${left} left.`, full: (left: string, need: string): string => `It doesn't fit: ${left} left and the message needs ${need}. Make room.`,
      cut: "The oldest message is gone. For the model, it never existed.", summed: (n: number, a: string, b: string): string => `${n} messages went from ${a} tokens to ${b}. A detail, such as a number, may have been lost.`,
    },
    chances: { temperature: "Temperature", "top-p": "Top-p", draw: "Pick 10 times", redraw: "Another 10", out: "out" },
    parts: { q: "Tap to add each part.", yours: "What you ask", back: "What you get", left: (n: number): string => `${n === 1 ? "1 part" : `${n} parts`} to add.` },
    order: {
      q: "Second call: how much is reused?", same: "always the same", changes: "changes every time", up: (x: string): string => `Move up: ${x}`, down: (x: string): string => `Move down: ${x}`,
      reused: "Tokens reused", again: "Tokens processed again", best: "That's it. Everything that never changes is reused.", none: (x: string): string => `“${x}” is first and it changes, so nothing after it can be reused.`, cut: (x: string): string => `Reuse stops at “${x}”, the first one that changes.`,
    },
    recall: {
      intro: (n: number): string => `You'll see ${n} words, one per second. Try to remember them.`, start: "Start", which: "Which ones did you see? Tap them.", done: "See my result", result: "How many you remembered",
      where: ["The first ones", "The middle ones", "The last ones"], of: (a: number, b: number): string => `${a} of ${b}`,
      dip: "You lost more in the middle. It happens to almost everyone.", flat: "Good memory! Most people lose more of the ones in the middle.",
    },
  },
  es: {
    back: "Atrás", next: "Avanzar", again: "Otra vez", of: (i: number, n: number) => `${i} de ${n}`, row: "Fila", empty: "nada", try: "Pruébalo", right: "Eso es.", wrong: "Esa no. Prueba otra vez.",
    sum: "Este tramo suma", best: "Mejor hasta ahora", more: "Sigue hasta el final para estar seguro.", all: (n: number, b: string): string => `Revisaste los ${n} tramos. El mejor es ${b}.`,
    find: (x: number): string => `Encuentra el ${x}`, card: (k: number, v?: number): string => (v === undefined ? `Carta ${k}, boca abajo` : `Carta ${k}: ${v}`), start: "Toca una carta para voltearla.",
    low: (v: number, x: number): string => `${v} es menor que ${x}. Nada a su izquierda puede ser.`, high: (v: number, x: number): string => `${v} es mayor que ${x}. Nada a su derecha puede ser.`,
    found: (n: number, most: number): string => `Lo encontraste en ${n === 1 ? "1 mirada" : `${n} miradas`}. Si siempre volteas la del medio, nunca son más de ${most}.`,
    pair: (x: number): string => `Dos que sumen ${x}`, swap: (a: number, b: number): string => `Cambiar el ${a} por el ${b}`, short: (n: number): string => `Faltan ${n}.`, over: (n: number): string => `Sobran ${n}.`,
    lower: "Así sumaría menos todavía, y ya te falta. Prueba el otro lado.", higher: "Así sumaría más todavía, y ya te pasaste. Prueba el otro lado.",
    pairFound: (n: number, all: number): string => `Lo encontraste en ${n} movimientos. Había ${all} pares para revisar uno por uno.`,
    size: "¿Cuántos datos?", grow: { log: "Descartar la mitad cada vez", n: "Recorrer la lista una vez", nlogn: "Ordenar la lista", n2: "Comparar cada uno con todos los demás" }, steps: "pasos",
    speed: "Suponiendo 200 millones de pasos por segundo. La cruz quiere decir: más de 1 segundo.", less: "menos de 1 ms", units: { ms: "ms", s: "s", min: "min", h: "h" }, fits: "cabe en 1 segundo", not: "no cabe en 1 segundo", model: "El modelo responde",
    merge: {
      start: "Cuenta en las dos palabras.", q: "¿Qué par aparece más veces?", again: "Ahora mira de nuevo.", learned: "Trozos aprendidos",
      less: (p: string, n: number): string => `«${p}» aparece ${n === 1 ? "1 vez" : `${n} veces`}. Hay otro par que aparece más.`, glued: (p: string, n: number): string => `«${p}» aparece ${n} veces. Desde ahora es un solo trozo.`,
      done: (x: string): string => `Ya no se repite ningún par. ${x}`, count: (w: string, n: number): string => `${w} queda en ${n === 1 ? "1 trozo" : `${n} trozos`}.`,
    },
    map: { start: "Toca una palabra para ver qué le queda cerca.", near: (x: string[]): string => `Lo más cercano: ${x.join(" y ")}.` },
    look: { start: "Toca una palabra para ver a cuáles mira.", later: "No puede ver las que vienen después." },
    desk: {
      used: (a: string, b: string): string => `${a} de ${b} tokens ocupados`, summary: "Resumen", add: "Agregar un mensaje", drop: "Borrar el más viejo", sum: "Resumir", start: "Agrega mensajes hasta llenarla.",
      added: (left: string): string => `Quedan ${left}.`, full: (left: string, need: string): string => `No cabe: quedan ${left} y el mensaje necesita ${need}. Haz espacio.`,
      cut: "Se fue el mensaje más viejo. Para el modelo, nunca existió.", summed: (n: number, a: string, b: string): string => `${n} mensajes pasaron de ${a} tokens a ${b}. Puede haberse perdido un detalle, como un número.`,
    },
    chances: { temperature: "Temperatura", "top-p": "Top-p", draw: "Elegir 10 veces", redraw: "Otras 10", out: "fuera" },
    parts: { q: "Toca para agregar cada parte.", yours: "Lo que pides", back: "Lo que recibes", left: (n: number): string => `${n === 1 ? "Falta 1 parte" : `Faltan ${n} partes`}.` },
    order: {
      q: "Segunda llamada: ¿cuánto se reutiliza?", same: "siempre igual", changes: "cambia cada vez", up: (x: string): string => `Subir: ${x}`, down: (x: string): string => `Bajar: ${x}`,
      reused: "Tokens reutilizados", again: "Tokens procesados de nuevo", best: "Eso es. Todo lo que nunca cambia se reutiliza.", none: (x: string): string => `«${x}» va primero y cambia, así que nada de lo que sigue se puede reutilizar.`, cut: (x: string): string => `Se deja de reutilizar en «${x}», lo primero que cambia.`,
    },
    recall: {
      intro: (n: number): string => `Vas a ver ${n} palabras, una por segundo. Trata de recordarlas.`, start: "Empezar", which: "¿Cuáles viste? Tócalas.", done: "Ver mi resultado", result: "Cuántas recordaste",
      where: ["Las primeras", "Las del medio", "Las últimas"], of: (a: number, b: number): string => `${a} de ${b}`,
      dip: "Perdiste más en el medio. Le pasa a casi todo el mundo.", flat: "¡Buena memoria! La mayoría pierde más de las del medio.",
    },
  },
};

/** Keeps a sum such as "11 − 3 + 9 = 17", or a cost such as "O(n log n)", on one line. */
export const eq = (x: string) => x.replace(/O\([^()]*\)/g, (o) => o.replace(/ /g, "\u00a0")).replace(/(\d) ([+−=]) (?=\d)/g, "$1\u00a0$2\u00a0");
