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
export const teenhoogte = m => { m.mPoot.onBeforeRender = () => { const e = m.mPoot.bindMatrixInverse.elements; e[3] = m.zet || 0; e[7] = m.opWeg || 0; }; };
export const beeldhoek = (cam, h) => { uZet.value = 2 * Math.tan(cam.fov * Math.PI / 360) / Math.max(200, h); };
