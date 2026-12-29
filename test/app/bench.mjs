// Banc d'images de test, dessinées par le code à partir d'une graine fixe : aucun fichier image (TST-03).
// Seulement des additions et des produits : les mêmes octets sous Windows, sous Linux et en CI.
// SPDX-License-Identifier: AGPL-3.0-only

/** @typedef {{ w: number, h: number, rgba: Uint8ClampedArray }} Picture */

const W = 480, H = 360;
const WHITE = [255, 255, 255], BLACK = [0, 0, 0];

/** Une suite de nombres entre 0 et 1, toujours la même pour une graine (mulberry32). */
function random(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Une image dont chaque pixel vient de `color(x, y)`. */
function paint(w, h, color) {
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j += 4) {
    const c = color(x, y);
    rgba[j] = c[0]; rgba[j + 1] = c[1]; rgba[j + 2] = c[2]; rgba[j + 3] = 255;
  }
  return { w, h, rgba };
}

/** Des formes posées sur une image, en unités d'une page de 480 × 360, quelle que soit la taille réelle. */
function brush({ w, h, rgba }) {
  const kx = w / W, ky = h / H;
  const fill = (x0, y0, x1, y1, color, inside = () => true) => {
    const right = Math.min(w, Math.round(x1 * kx)), bottom = Math.min(h, Math.round(y1 * ky));
    for (let y = Math.max(0, Math.round(y0 * ky)); y < bottom; y++) for (let x = Math.max(0, Math.round(x0 * kx)); x < right; x++) {
      if (!inside((x + 0.5) / kx, (y + 0.5) / ky)) continue;
      const j = (y * w + x) * 4;
      rgba[j] = color[0]; rgba[j + 1] = color[1]; rgba[j + 2] = color[2];
    }
  };
  return {
    rect: fill,
    disc: (cx, cy, r, color) => fill(cx - r, cy - r, cx + r, cy + r, color, (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r),
    /** Un triangle posé sur sa base, pointe en haut. */
    peak: (cx, top, half, base, color) => fill(cx - half, top, cx + half, base, color, (x, y) => Math.abs(x - cx) * (base - top) <= half * (y - top))
  };
}

/** S05 : une affiche chargée, de la taille voulue, avec un dégradé, des formes superposées et des blocs de traits. */
export function poster(w, h) {
  const image = paint(w, h, (x, y) => [70 + 150 * x / w, 90 + 130 * y / h, 190 - 120 * x / w]);
  const { rect, disc, peak } = brush(image), next = random(5);
  const between = (a, b) => a + (b - a) * next();
  const color = () => [between(0, 255), between(0, 255), between(0, 255)];
  for (let n = 0; n < 90; n++) {
    const x = between(0, W), y = between(0, H), r = between(8, 45), c = color();
    if (n % 3 === 0) disc(x, y, r, c);
    else if (n % 3 === 1) peak(x, y - r, r, y + r, c);
    else rect(x - r, y - r / 2, x + r, y + r / 2, c);
  }
  // Les blocs de traits, comme des lignes de texte.
  for (let n = 0; n < 12; n++) {
    const x = between(0, W - 90), y = between(0, H - 50), c = color();
    for (let line = 0; line < 7; line++) for (let at = 0; at < 80;) {
      const word = between(4, 16);
      rect(x + at, y + line * 7, x + at + word, y + line * 7 + 3, c);
      at += word + 4;
    }
  }
  return image;
}

/** S15 : des aplats bordés de lignes noires fines, et deux aplats voisins sans ligne entre eux. */
function comic() {
  const image = paint(W, H, () => WHITE), { rect, disc, peak } = brush(image);
  rect(37, 197, 443, 323, BLACK); rect(40, 200, 240, 320, [240, 200, 90]); rect(240, 200, 440, 320, [90, 150, 210]);
  disc(120, 100, 63, BLACK); disc(120, 100, 60, [225, 90, 80]);
  peak(340, 33, 87, 173, BLACK); peak(340, 42, 78, 170, [110, 180, 100]);
  return image;
}

/** S03 : le fond, puis le ton et le centre de chaque disque. */
export const DISCS = { background: 230, radius: 55, at: [[100, 180, 170], [240, 180, 100], [380, 180, 30]] };

/** S14 : un rouge et un bleu de même clarté. */
export const TWINS = [[200, 80, 80], [85, 122, 165]];

/** Une partie d'une image. */
export function crop({ w, rgba }, x, y, cw, ch) {
  const out = new Uint8ClampedArray(cw * ch * 4);
  for (let row = 0; row < ch; row++) out.set(rgba.subarray(((y + row) * w + x) * 4, ((y + row) * w + x + cw) * 4), row * cw * 4);
  return { w: cw, h: ch, rgba: out };
}

/** Une image réduite : chaque pixel est la moyenne de ceux qu'il remplace, comme le fait le navigateur, à peu près. */
export function shrink({ w, h, rgba }, tw, th) {
  return paint(tw, th, (x, y) => {
    const x0 = Math.floor(x * w / tw), x1 = Math.floor((x + 1) * w / tw), y0 = Math.floor(y * h / th), y1 = Math.floor((y + 1) * h / th);
    let r = 0, g = 0, b = 0;
    for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const j = (v * w + u) * 4; r += rgba[j]; g += rgba[j + 1]; b += rgba[j + 2]; }
    const n = (x1 - x0) * (y1 - y0);
    return [r / n, g / n, b / n];
  });
}

/**
 * Les images du banc, décrites dans documentation/application/analyse_image.md. Chaque appel redessine l'image.
 * @type {Record<string, () => Picture>}
 */
export const BENCH = {
  S01: () => paint(W, H, x => { const v = 255 * x / (W - 1); return [v, v, v]; }),
  S02: () => paint(W, H, (x, y) => ((x >> 2) + (y >> 2)) % 2 ? WHITE : BLACK),
  S03: () => {
    const image = paint(W, H, () => [DISCS.background, DISCS.background, DISCS.background]);
    for (const [x, y, v] of DISCS.at) brush(image).disc(x, y, DISCS.radius, [v, v, v]);
    return image;
  },
  S04: () => { const next = random(4); return paint(W, H, () => [255 * next(), 255 * next(), 255 * next()]); },
  S05: () => poster(W, H),
  S11_white: () => paint(W, H, () => WHITE),
  S11_black: () => paint(W, H, () => BLACK),
  S11_dot: () => paint(1, 1, () => [128, 128, 128]),
  S11_strip: () => paint(800, 40, x => x < 400 ? [60, 60, 60] : [200, 200, 200]),
  S13: () => crop(poster(W, H), 0, 0, W / 2, H / 2),
  S14: () => paint(W, H, x => TWINS[x < W / 2 ? 0 : 1]),
  S15: comic
};

/** S12 : 24 mégapixels, environ 96 Mo. À part, pour n'être dessinée que par le test qui s'en sert. */
export const large = () => poster(6000, 4000);
