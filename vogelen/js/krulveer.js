// De krulveren van een woerd: vier glimmend zwarte bovenstaartdekveren die omhoog en naar voren omrollen. Platte linten die kantelen terwijl ze krullen, zodat je van opzij de brede kant ziet en niet een draadje.
export function krulveren(g, F, uvV) {
  for (const [m, z, q, kant] of [[1, .009, 0, 1], [.92, -.01, .006, -1], [.7, .013, .018, 1], [.62, -.014, .022, -1]]) g.grid(12, 2, (u, b) => {
    const h = u * 4.6 * (.86 + .14 * m), R = .032 * m * (1 - .5 * u), c = b * 2 - 1, br = .0115 * m * Math.min(1, .35 + u * 2.4) * (1 - .75 * Math.max(0, (u - .55) / .45) ** 2), kan = .5 + .75 * Math.min(1, u * 1.6);
    const nx = Math.sin(h), ny = Math.cos(h); /* van het midden van de krul af */
    return [F.x + .014 + q - Math.sin(h) * R - nx * c * br * Math.sin(kan) * .55, F.y + .01 + .032 * m - Math.cos(h) * R - ny * c * br * Math.sin(kan) * .55 + .0016 * (1 - c * c), kant * (Math.abs(z) * (1 + .7 * u) + c * br * Math.cos(kan)), ...uvV('kuif', u, b)];
  }, kant < 0, 2);
}
