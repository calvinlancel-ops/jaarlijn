// Nieuw klein leven bij elkaar: adem in de kou, kikkers, hagedissen en adders, een otter en bruinvissen.
import * as adem from './adem.js';
import * as kruipers from './kruipers.js';
import * as otter from './otter.js';
import * as bruinvis from './bruinvis.js';
import { uit } from './game.js';
export const lijst = () => [...otter.lijst(), ...bruinvis.lijst()];
export const WILD = { otter: ['Otter', 'Eet vooral vis en is in de schemer op pad. Sinds 2002 weer terug in Nederland.'], bruinvis: ['Bruinvis', 'De kleinste walvis van de Noordzee. Bij gladde zee zie je even zijn rug en een driehoekig vinnetje.'] };
export function stap(dt) { if (uit.g === 'nestcam') return; adem.stap(dt); kruipers.stap(dt); otter.stap(dt); bruinvis.stap(dt); }
