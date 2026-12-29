// Résultats de référence de l'analyse sur le banc d'images (TST-03, TST-05). Un écart fait échouer bench.test.mjs, qui
// affiche les nouvelles valeurs : elles se recopient ici seulement si le changement est voulu, et expliqué dans la PR.
// SPDX-License-Identifier: AGPL-3.0-only

/** Les empreintes de chaque image, de ses « Grandes formes » et de ses « Valeurs » : des nombres entiers seulement. */
export const PRINTS = {
  S01: 'ac07de3e1618fabe a4db8b21b40d2a35 98c74db408e5d141',
  S02: 'e3d991243d16beec 16e103b4130f5dbc 314c753d382e31cf',
  S03: '0fc35d912cd86cdc d14f84aefed1cf39 64de88ebbfe2cce9',
  S04: '34787403b8b716c9 a2ca384c9e5db886 11672ac949711c2d',
  S05: '1d87f6486ea4cb25 c9de73ca78cd387f f04fcdc66cba26df',
  S11_white: 'c984ee3cffb73bfe 53853188f83a941e 53853188f83a941e',
  S11_black: '3db4a4d2563a556f 53853188f83a941e 53853188f83a941e',
  S11_dot: '79dfad351f79ef0e 6e340b9cffb37a98 6e340b9cffb37a98',
  S11_strip: 'c669e441d80f2379 b9b6febba6a25bdc f0d3c483c0736786',
  S13: 'c1cc683d33572e08 9b2a281d25a74997 2e82e053f2501606',
  S14: 'cd5419ef28e213ec acc04d8a41ca4053 d0114c690cc122d8',
  S15: '457faa1be228a6b9 1ddf7b1400fce6f0 d37ae44bd8b43f52'
};

/**
 * La leçon au détail moyen : la part des contours gardée, en pour cent, et la longueur à tracer, en grands côtés de l'image.
 */
export const FIDELITY = {
  S03: { kept: 100, length: 3.7 },
  S05: { kept: 69.9, length: 35.3 },
  S13: { kept: 82.4, length: 22.1 },
  S14: { kept: 100, length: 2.3 },
  S15: { kept: 83, length: 10.5 }
};
