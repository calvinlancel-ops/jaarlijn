// Waar de drijvende schuilhutten liggen en welk riet daar gemaaid is: een kom om de hut en een kijkstrook naar open water.
export const HUTPLEK = [[162.1, -246.3, 1.57], [-154.6, -494.2, 2.62], [863.5, -710.6, 1.05]]; // x, z, en de hoek naar de oever
/** staat hier geen riet omdat er een hut ligt? */
export const gemaaid = (x, z) => Math.abs(x - 138.6) < 6.4 && Math.abs(z + 219.5) < 6.6 /* het terreintje aan het begin van het pad, zie hutinrichting.js */ || HUTPLEK.some(([a, b, h]) => { const dx = x - a, dz = z - b; if (Math.abs(dx) > 34 || Math.abs(dz) > 34) return false; const c = Math.cos(h), s = Math.sin(h), voor = -(dx * c + dz * s), zij = Math.abs(dz * c - dx * s); return dx * dx + dz * dz < 6.2 || (voor > 0 ? voor < 32 && zij < 1.5 + voor * .42 : voor > -13 && zij < .9); });
