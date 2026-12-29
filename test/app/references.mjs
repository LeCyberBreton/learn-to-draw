// Résultats de référence de l'analyse sur le banc d'images (TST-03, TST-05). Un écart fait échouer bench.test.mjs, qui
// affiche les nouvelles valeurs : elles se recopient ici seulement si le changement est voulu, et expliqué dans la PR.
// SPDX-License-Identifier: AGPL-3.0-only

/** Les empreintes de chaque image, de ses « Grandes formes » et de ses « Valeurs » en 5 tons : des nombres entiers seulement. */
export const PRINTS = {
  S01: 'ac07de3e1618fabe 1227f9f72f5ed4c3 cad909cae5031f8f',
  S02: 'e3d991243d16beec 2f940072da261cf6 f530c014f29819dd',
  S03: '0fc35d912cd86cdc 28586bbbeb2f06fd 6920d4a11a086bae',
  S04: '34787403b8b716c9 9dcfe745e6fefde7 b7be7afb74d6b7f5',
  S05: '1d87f6486ea4cb25 d705ec908be12f69 ddd72a3bf6eea3c4',
  S11_white: 'c984ee3cffb73bfe d1c92df221c0d656 53853188f83a941e',
  S11_black: '3db4a4d2563a556f d1c92df221c0d656 f530c014f29819dd',
  S11_dot: '79dfad351f79ef0e dbc1b4c900ffe48d dbc1b4c900ffe48d',
  S11_strip: 'c669e441d80f2379 0c5df41435e4fe9d 1105c3c44ca5ef02',
  S13: 'c1cc683d33572e08 a12f21476b4e0d6d 2b4361dc36b42d54',
  S14: 'cd5419ef28e213ec de5b8ddc3c0d4d83 7b4811c766e77d40',
  S15: '457faa1be228a6b9 2ead13b0b35058fa ed97cb394c5f598e'
};

/** Le score de complexité de chaque image, de 0 à 100 (CPX-01). */
export const SCORES = {
  S01: 15, S02: 65, S03: 0, S04: 84, S05: 82, S11_white: 0, S11_black: 0, S11_dot: 0, S11_strip: 0, S13: 39, S14: 0, S15: 16
};

/**
 * La leçon au détail moyen, en 5 tons : la part des contours gardée, en pour cent, et la longueur à tracer, en grands côtés de l'image.
 * « dessin » : avec le réglage « Dessin » (PRJ-19) ; les autres sont lues comme des photos.
 */
export const FIDELITY = {
  S03: { kept: 100, length: 6.5 },
  S05: { kept: 69, length: 35.2 },
  S13: { kept: 89.7, length: 28.1 },
  S14: { kept: 100, length: 1.5 },
  S15: { kept: 100, length: 14.9 },
  'S05 dessin': { kept: 84.1, length: 39.4 },
  'S15 dessin': { kept: 100, length: 13.9 }
};
