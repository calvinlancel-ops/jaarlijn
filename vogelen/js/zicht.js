// Wie buiten beeld loopt of helemaal achter een huis staat, hoeft zijn houding niet elk beeld opnieuw uit te rekenen. Los bestandje, want ook de rekenkern die vogels en mensen maakt leest dit mee: daar blijft f leeg.
export const zicht = { f: null, w: new Set() };
/** hoog: hoe hoog dit lijf is, in meters. Alleen voor wie los in de wereld staat (w), niet voor een vogel in de gids of op een foto */
export const nietTeZien = (o, hoog = 1) => { const p = o.parent; return zicht.f !== null && p !== null && zicht.w.has(p) && zicht.f(o.matrixWorld.elements, hoog); };
