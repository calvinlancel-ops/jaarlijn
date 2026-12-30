// Afstanden: Math.hypot houdt rekening met reuzengetallen die hier nooit voorkomen, en is daardoor drie keer zo traag als een gewone wortel. Het spel vraagt er miljoenen, bij het laden en elk beeld weer.
import { remt } from './vlug.js';
const oud = Math.hypot; if (remt().deel <= 1.2) Math.hypot = function (a, b, c) { const n = arguments.length; return n === 2 ? Math.sqrt(a * a + b * b) : n === 3 ? Math.sqrt(a * a + b * b + c * c) : oud.apply(Math, arguments); }; // zonder de snelle vertaler is de ingebouwde juist vlugger
