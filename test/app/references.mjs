// Résultats de référence de l'analyse sur le banc d'images (TST-03, TST-05). Un écart fait échouer bench.test.mjs, qui
// affiche les nouvelles valeurs : elles se recopient ici seulement si le changement est voulu, et expliqué dans la PR.
// SPDX-License-Identifier: AGPL-3.0-only

/** Les empreintes de chaque image, de ses « Grandes formes » et de ses « Valeurs » : des nombres entiers seulement. */
export const PRINTS = {
  S01: 'ac07de3e1618fabe 4e35fea2471091ce 4e35fea2471091ce',
  S02: 'e3d991243d16beec 029a3bad961dd6ae 8071a339b58a9d20',
  S03: '0fc35d912cd86cdc 84def68d6673c63e a1827b6db68f1c90',
  S04: '34787403b8b716c9 5c7a83d7fb06e984 347b5b7ccc7fc841',
  S05: '1d87f6486ea4cb25 158399aa8f47117b a194bcc6379a33c2',
  S11_white: 'c984ee3cffb73bfe 53853188f83a941e 53853188f83a941e',
  S11_black: '3db4a4d2563a556f 53853188f83a941e 53853188f83a941e',
  S11_dot: '79dfad351f79ef0e 6e340b9cffb37a98 6e340b9cffb37a98',
  S11_strip: 'c669e441d80f2379 b9b6febba6a25bdc 6b34879e1af5a8a0',
  S13: 'c1cc683d33572e08 574cfc005d0ae0b5 18c5a5bebdfb5386',
  S14: 'cd5419ef28e213ec 53853188f83a941e 53853188f83a941e',
  S15: '457faa1be228a6b9 2de7609115238856 f4576fd351224163'
};

/**
 * La leçon au détail moyen : la part des contours gardée, en pour cent, et la longueur à tracer, en grands côtés de
 * l'image. S14 est à 0 : deux couleurs de même clarté se confondent encore (ANA-09, ANA-12).
 */
export const FIDELITY = {
  S03: { kept: 100, length: 5.5 },
  S05: { kept: 50.4, length: 29.8 },
  S13: { kept: 54, length: 18.6 },
  S14: { kept: 0, length: 0 },
  S15: { kept: 63.7, length: 15.2 }
};
