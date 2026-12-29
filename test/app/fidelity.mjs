// Mesure de la fidélité : quelle part des contours de l'image se retrouve dans ce que la personne trace (TST-05).
// Le détecteur lit les couleurs et n'emploie rien du code de l'application : il ne partage donc pas ses erreurs.
// SPDX-License-Identifier: AGPL-3.0-only

/** L'écart de couleur, sur 255, à partir duquel un contour se voit. */
const VISIBLE = 24;

/** Un trait posé à moins de ce décalage compte comme juste : 1/200 du grand côté, soit 1,5 mm sur une feuille A4. */
export const tolerance = (w, h) => Math.max(1, Math.round(Math.max(w, h) / 200));

/**
 * Les contours visibles d'une image : là où la couleur change le plus vite, en largeur ou en hauteur.
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image
 * @returns {Uint8Array} 1 sur un contour, 0 ailleurs
 */
export function visibleContours({ w, h, rgba }) {
  const out = new Uint8Array(w * h);
  // L'écart entre les deux pixels d'avant et les deux d'après, pour la couleur qui change le plus.
  const jump = (i, step) => {
    let most = 0;
    for (let c = 0; c < 3; c++) {
      const at = k => rgba[(i + k * step) * 4 + c];
      most = Math.max(most, Math.abs(at(0) + at(1) - at(-1) - at(-2)) / 2);
    }
    return most;
  };
  for (let y = 3; y < h - 3; y++) for (let x = 3; x < w - 3; x++) {
    const i = y * w + x;
    for (const step of [1, w]) {
      const here = jump(i, step);
      if (here >= VISIBLE && here > jump(i - step, step) && here >= jump(i + step, step)) out[i] = 1;
    }
  }
  return out;
}

/** Les limites entre deux valeurs voisines (tons, ou trait et papier) : 1 sur le pixel qui précède la limite. */
export function borders(values, w, h) {
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if ((x + 1 < w && values[i] !== values[i + 1]) || (y + 1 < h && values[i] !== values[i + w])) out[i] = 1;
  }
  return out;
}

/** La longueur de ces limites, en côtés de pixel. Une oblique compte un peu plus que sa vraie longueur. */
function borderLength(values, w, h) {
  let n = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (x + 1 < w && values[i] !== values[i + 1]) n++;
    if (y + 1 < h && values[i] !== values[i + w]) n++;
  }
  return n;
}

/**
 * La part des contours `wanted` qui ont un trait de `drawn` tout près, en pour cent.
 * @param {Uint8Array} wanted
 * @param {Uint8Array} drawn
 * @param {number} w
 * @param {number} h
 * @returns {number} `NaN` s'il n'y a aucun contour à retrouver
 */
export function keptShare(wanted, drawn, w, h) {
  const r = tolerance(w, h);
  let all = 0, kept = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!wanted[y * w + x]) continue;
    all++;
    near: for (let v = Math.max(0, y - r); v <= Math.min(h - 1, y + r); v++) for (let u = Math.max(0, x - r); u <= Math.min(w - 1, x + r); u++) {
      if (drawn[v * w + u]) { kept++; break near; }
    }
  }
  return 100 * kept / all;
}

/**
 * Ce que gardent les traits et les tons à tracer, et combien il y a à tracer.
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image
 * @param {Uint8Array} ranks le rang du trait sur un trait, 0 ailleurs
 * @param {Uint8Array} tones le ton de chaque pixel
 * @returns {{ kept: number, length: number }} la part gardée, en pour cent, et la longueur, en grands côtés de l'image
 */
export function fidelity(image, ranks, tones) {
  const { w, h } = image, lines = ranks.map(rank => rank ? 1 : 0), drawn = borders(tones, w, h);
  for (let i = 0; i < drawn.length; i++) if (lines[i]) drawn[i] = 1;
  // Un trait épais a deux bords : sa longueur est la moitié de son tour.
  const length = borderLength(lines, w, h) / 2 + borderLength(tones, w, h);
  return { kept: keptShare(visibleContours(image), drawn, w, h), length: length / Math.max(w, h) };
}
