// Een wegdek ligt met een zetje naar de kijker toe in beeld (polygonOffset), anders flikkert het met de grond eronder. Dunne vogelpootjes verloren daardoor hun onderste vijf beeldpunten:
// tenen weg, en de vogel hing boven de straat. Hier krijgen de tenen van wie op een weg staat hetzelfde zetje, precies zo ver als nodig. Ook de schaduw onder de poten gebruikt het.
export const uZet = { value: .0002 }; // hoeveel radialen één beeldpunt beslaat
// zet(D, h): deel van de afstand dat een punt op de grond naar je toe moet om n beeldpunten voor de weg uit te komen. D is de afstand, h hoe hoog je oog boven de grond is
export const ZET = 'uniform float uZet; float zet_(float n, float D, float h) { return clamp(n * uZet * D / max(.08, h), 0., .3); }\n';
// in de onderste rij van bindMatrixInverse is plaats voor drie getallen per vogel die verder niemand leest: [0] hoeveel beeldpunten zet (0 = geen), [1] hoogte van de grond
export const TEEN_V = `#include <project_vertex>
#if defined(USE_SKINNING) && defined(USE_MAP)
 if (bindMatrixInverse[0][3] > .5 && uv.x > .4375 && uv.x < .6 && uv.y > .31) { float hv_ = (modelMatrix * vec4(transformed, 1.)).y - bindMatrixInverse[1][3], D_ = length(mvPosition.xyz), zt_ = zet_(bindMatrixInverse[0][3], D_, cameraPosition.y - bindMatrixInverse[1][3]) * (1. - smoothstep(0., 9. * uZet * D_, hv_)); vec4 pz_ = projectionMatrix * vec4(mvPosition.xyz * (1. - zt_), 1.); gl_Position.z = pz_.z / pz_.w * gl_Position.w; }
#endif\n`;
// hetzelfde voor schoenen en broekspijpen van mensen op straat: zonder dit verdwijnt van een afstand de onderste helft van hun schoenen in het asfalt
export const SCHOEN_V = `#include <project_vertex>
#ifdef USE_SKINNING
 if (bindMatrixInverse[0][3] > .5 && aX.x > 1.5 && aX.x < 3.5) { float hv_ = (modelMatrix * vec4(transformed, 1.)).y - bindMatrixInverse[1][3], D_ = length(mvPosition.xyz), zt_ = zet_(bindMatrixInverse[0][3], D_, cameraPosition.y - bindMatrixInverse[1][3]) * (1. - smoothstep(0., 12. * uZet * D_, hv_)); vec4 pz_ = projectionMatrix * vec4(mvPosition.xyz * (1. - zt_), 1.); gl_Position.z = pz_.z / pz_.w * gl_Position.w; }
#endif\n`;
export const schoenhoogte = (vel, weg) => { let x = 1e9, z = 1e9, y = -99; vel.onBeforeRender = () => { const e = vel.bindMatrixInverse.elements, w = vel.matrixWorld.elements; if (Math.abs(w[12] - x) + Math.abs(w[14] - z) > .15) { x = w[12]; z = w[14]; y = weg(x, z); } const op = y > -90 && Math.abs(w[13] - y) < .35; e[3] = op ? 10 : 0; e[7] = op ? y : 0; }; };
export const teenhoogte = m => { m.mPoot.onBeforeRender = () => { const e = m.mPoot.bindMatrixInverse.elements; e[3] = m.zet || 0; e[7] = m.opWeg || 0; }; };
export const beeldhoek = (cam, h) => { uZet.value = 2 * Math.tan(cam.fov * Math.PI / 360) / Math.max(200, h); };
