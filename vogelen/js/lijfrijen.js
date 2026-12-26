// Hoe de 96 ringen van het vogellijf over kop, hals en romp verdeeld zijn. Het lijf (birdmodel.js) en de losse veren die erop liggen (veerkaart.js) moeten dezelfde verdeling gebruiken.
// Een lange hals krijgt meer ringen, anders zie je er hoeken in. r: plek van de ring 0…1 · a: plek langs het lijf 0…1
const lang = P => P.hals || P.gk;
export const ringplek = (P, r) => lang(P) ? r < .44 ? r * .375 / .44 : r < .76 ? .375 + (r - .44) * .275 / .32 : .65 + (r - .76) * .35 / .24 : r < .5 ? r * .76 : .38 + (r - .5) * 1.24;
export const plekring = (P, a) => lang(P) ? a < .375 ? a * .44 / .375 : a < .65 ? .44 + (a - .375) * .32 / .275 : .76 + (a - .65) * .24 / .35 : a < .38 ? a / .76 : .5 + (a - .38) / 1.24;
