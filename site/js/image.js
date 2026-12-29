// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Traitement d'image classique, sans IA : niveaux de gris, flou, lissage, contours (Sobel), posterisation.
 * Fonctions pures sur des tableaux, testables sans navigateur. Une image en gris est un Float32Array (0 à 255).
 * Les longs calculs existent aussi par morceaux (`…Steps`) : ils rendent la main après chacun, avec la part déjà faite (0 à 1).
 */
import { TUNING } from './tuning.js';

/**
 * Fait d'un trait un calcul par morceaux.
 * @template T
 * @param {Generator<number, T>} steps
 * @returns {T}
 */
export function finish(steps) {
  let step;
  do step = steps.next(); while (!step.done);
  return step.value;
}

/** La clarté naturelle : la part du rouge, du vert et du bleu dans le gris que l'œil perçoit. */
const LUMA = [0.299, 0.587, 0.114];

/**
 * Les niveaux de gris d'une image RGBA.
 * @param {Uint8ClampedArray} rgba
 * @param {number[]} [mix] - la part du rouge, du vert et du bleu, de somme 1 ; la clarté naturelle d'office
 * @returns {Float32Array}
 */
export function toGray(rgba, [red, green, blue] = LUMA) {
  const n = rgba.length >> 2, g = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const a = rgba[j + 3] / 255; // un pixel transparent compte comme blanc
    g[i] = (red * rgba[j] + green * rgba[j + 1] + blue * rgba[j + 2]) * a + 255 * (1 - a);
  }
  return g;
}

/**
 * Le mélange de gris qui sépare le mieux les couleurs voisines de l'image (ANA-09). Des points proches sont comparés deux
 * à deux : un mélange gagne quand leur écart de couleur reste visible en gris, et perd quand il s'éloigne de la clarté
 * naturelle. Un mélange qui rendrait plus foncé le plus clair des deux points ne gagne rien : les ombres restent des ombres.
 * @param {Uint8ClampedArray} rgba
 * @param {number} w
 * @param {number} h
 * @param {typeof TUNING.greys} [set]
 * @returns {number[]} la part du rouge, du vert et du bleu, de somme 1
 */
export function greyMix(rgba, w, h, set = TUNING.greys) {
  const gap = Math.max(1, Math.round(Math.max(w, h) * set.spacing));
  const pairs = []; // à la suite : écarts de rouge, de vert, de bleu et de clarté, puis l'écart de gris espéré
  let hoped = 0;
  const compare = (i, j) => {
    const r = rgba[i] - rgba[j], g = rgba[i + 1] - rgba[j + 1], b = rgba[i + 2] - rgba[j + 2];
    const most = Math.max(Math.abs(r), Math.abs(g), Math.abs(b));
    if (most < set.ignored) return;
    pairs.push(r, g, b, LUMA[0] * r + LUMA[1] * g + LUMA[2] * b, Math.min(most, set.enough));
    hoped += Math.min(most, set.enough);
  };
  for (let y = 0; y < h; y += gap) for (let x = 0; x < w; x += gap) {
    const i = (y * w + x) * 4;
    if (x + gap < w) compare(i, i + gap * 4);
    if (y + gap < h) compare(i, i + gap * w * 4);
  }
  if (!hoped) return LUMA;

  const score = mix => {
    let kept = 0;
    for (let k = 0; k < pairs.length; k += 5) {
      const grey = mix[0] * pairs[k] + mix[1] * pairs[k + 1] + mix[2] * pairs[k + 2], natural = pairs[k + 3];
      if (Math.abs(natural) >= set.ignored && grey * natural < 0) continue; // clair et foncé échangés
      kept += Math.min(Math.abs(grey), pairs[k + 4]);
    }
    const away = (Math.abs(mix[0] - LUMA[0]) + Math.abs(mix[1] - LUMA[1]) + Math.abs(mix[2] - LUMA[2])) / 2;
    return kept / hoped - set.natural * away;
  };
  let best = LUMA, most = score(LUMA);
  for (let r = 0; r <= set.parts; r++) for (let g = 0; g <= set.parts - r; g++) {
    const mix = [r / set.parts, g / set.parts, (set.parts - r - g) / set.parts], s = score(mix);
    if (s > most) { best = mix; most = s; }
  }
  return best;
}

/**
 * Étire les gris pour utiliser toute l'étendue, du noir au blanc (ANA-09). Une image unie reste telle quelle.
 * @param {Float32Array} g
 * @param {typeof TUNING.greys} [set]
 * @returns {Float32Array}
 */
export function stretch(g, set = TUNING.greys) {
  const low = quantile(g, set.low), range = quantile(g, set.high) - low;
  if (range < set.range) return g.slice();
  return g.map(v => Math.min(255, Math.max(0, (v - low) * 255 / range)));
}

/**
 * Un lissage qui garde les bords (filtre guidé par l'image elle-même) : autour de chaque pixel, une zone presque unie prend
 * son gris moyen, et une zone qui contient un bord net garde ses gris (ANA-09).
 * @param {Float32Array} g
 * @param {number} w
 * @param {number} h
 * @param {typeof TUNING.smooth} [set]
 * @returns {Float32Array}
 */
export const smooth = (g, w, h, set = TUNING.smooth) => finish(smoothSteps(g, w, h, set));

/** `smooth()` par morceaux. */
export function* smoothSteps(g, w, h, set = TUNING.smooth) {
  const r = Math.round(Math.max(w, h) * set.radius);
  if (!r) return g.slice();
  const spare = new Float32Array(g.length), flat = set.texture * set.texture;
  let done = 0;
  const mean = function* (a) {
    boxLine(a, spare, w, h, r, 1, w);
    yield ++done / 10;
    boxLine(spare, a, h, w, r, w, 1);
    yield ++done / 10;
    return a;
  };
  const base = yield* mean(g.slice()), keep = yield* mean(g.map(v => v * v));
  for (let i = 0; i < g.length; i++) {
    const spread = Math.max(0, keep[i] - base[i] * base[i]); // la variance : grande sur un bord, petite ailleurs
    keep[i] = spread / (spread + flat);
    base[i] *= 1 - keep[i];
  }
  yield ++done / 10;
  yield* mean(keep);
  yield* mean(base);
  for (let i = 0; i < g.length; i++) base[i] += keep[i] * g[i];
  return base;
}

/**
 * Un calcul par morceaux qui n'est qu'une partie d'un autre : sa part faite, de 0 à 1, devient `from` à `from + share`.
 * @template T
 * @param {Generator<number, T>} steps
 * @param {number} from
 * @param {number} share
 * @returns {Generator<number, T>}
 */
export function* part(steps, from, share) {
  for (;;) {
    const { done, value } = steps.next();
    if (done) return value;
    yield from + share * value;
  }
}

/**
 * Un flou rapide : trois passes de flou en boîte, proche d'un flou gaussien.
 * @param {Float32Array} src
 * @param {number} w
 * @param {number} h
 * @param {number} r - rayon en pixels
 * @returns {Float32Array}
 */
export const blur = (src, w, h, r) => finish(blurSteps(src, w, h, r));

/** `blur()` par morceaux. */
export function* blurSteps(src, w, h, r) {
  r = Math.max(0, Math.round(r));
  if (!r) return src.slice();
  const a = src.slice(), b = new Float32Array(src.length);
  for (let pass = 0; pass < 3; pass++) {
    boxLine(a, b, w, h, r, 1, w);  // horizontal
    yield (2 * pass + 1) / 6;
    boxLine(b, a, h, w, r, w, 1);  // vertical
    yield (2 * pass + 2) / 6;
  }
  return a;
}

/** Un flou en boîte sur chaque ligne (step : pas entre deux pixels de la ligne, stride : entre deux lignes). */
function boxLine(src, dst, len, lines, r, step, stride) {
  const k = 2 * r + 1;
  for (let l = 0; l < lines; l++) {
    const o = l * stride;
    const at = i => src[o + Math.min(len - 1, Math.max(0, i)) * step];
    let s = 0;
    for (let i = -r; i <= r; i++) s += at(i);
    for (let i = 0; i < len; i++) {
      dst[o + i * step] = s / k;
      s += at(i + r + 1) - at(i - r);
    }
  }
}

/**
 * Le gradient de Sobel : force et direction des contours.
 * @param {Float32Array} g
 * @param {number} w
 * @param {number} h
 * @returns {{mag: Float32Array, gx: Float32Array, gy: Float32Array}}
 */
export const sobel = (g, w, h) => finish(sobelSteps(g, w, h));

/** Le nombre de lignes traitées d'un trait, pour un calcul découpé en quatre bandes. */
const band = h => Math.ceil(h / 4);

/** `sobel()` par morceaux. */
export function* sobelSteps(g, w, h) {
  const mag = new Float32Array(w * h), gx = new Float32Array(w * h), gy = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    if (y % band(h) === 0) yield y / h;
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const tl = g[i - w - 1], t = g[i - w], tr = g[i - w + 1], l = g[i - 1], r = g[i + 1], bl = g[i + w - 1], b = g[i + w], br = g[i + w + 1];
      gx[i] = tr + 2 * r + br - tl - 2 * l - bl;
      gy[i] = bl + 2 * b + br - tl - 2 * t - tr;
      mag[i] = Math.hypot(gx[i], gy[i]);
    }
  }
  return { mag, gx, gy };
}

/**
 * Garde seulement le sommet de chaque contour (suppression des non-maxima, comme Canny) : des traits fins.
 * @returns {Float32Array}
 */
export const thin = (slope, w, h) => finish(thinSteps(slope, w, h));

/** `thin()` par morceaux. */
export function* thinSteps({ mag, gx, gy }, w, h) {
  const out = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    if (y % band(h) === 0) yield y / h;
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, m = mag[i];
      if (!m) continue;
      const a = Math.atan2(gy[i], gx[i]) * 180 / Math.PI, d = (a + 180) % 180;
      const o = d < 22.5 || d >= 157.5 ? 1 : d < 67.5 ? w + 1 : d < 112.5 ? w : w - 1;
      if (m >= mag[i + o] && m >= mag[i - o]) out[i] = m;
    }
  }
  return out;
}

/**
 * La valeur sous laquelle se trouve la proportion q des pixels (histogramme sur 1024 cases).
 * @param {Float32Array} a
 * @param {number} q - entre 0 et 1
 * @param {boolean} [skipZero] - ignorer les zéros
 * @returns {number}
 */
export function quantile(a, q, skipZero = false) {
  let max = 0, n = 0;
  for (let i = 0; i < a.length; i++) { if (a[i] > max) max = a[i]; if (!skipZero || a[i]) n++; }
  if (!max) return 0;
  const B = 1024, hist = new Uint32Array(B);
  for (let i = 0; i < a.length; i++) if (!skipZero || a[i]) hist[Math.min(B - 1, (a[i] / max * B) | 0)]++;
  const goal = q * n;
  let acc = 0;
  for (let b = 0; b < B; b++) { acc += hist[b]; if (acc >= goal) return (b + 1) / B * max; }
  return max;
}

/**
 * Les contours simplifiés : flou, Sobel, traits affinés, double seuil, petits bouts retirés, puis épaissis pour l'écran.
 * @param {Float32Array} g - niveaux de gris
 * @param {number} w
 * @param {number} h
 * @param {number} detail - de 1 (très simple) à 5 (très détaillé)
 * @param {typeof TUNING.lines} [set]
 * @returns {Uint8Array} 1 sur un trait, 0 ailleurs
 */
export const edges = (g, w, h, detail, set = TUNING.lines) => finish(edgeSteps(g, w, h, detail, set));

/** `edges()` par morceaux. */
export function* edgeSteps(g, w, h, detail, set = TUNING.lines) {
  const size = Math.max(w, h);
  let soft = yield* part(blurSteps(g, w, h, size * set.blur * (7 - detail)), 0, 0.3);
  let slope = yield* part(sobelSteps(soft, w, h), 0.3, 0.2);
  soft = null; // libéré avant de créer les tableaux suivants (ANA-16)
  yield 0.5;
  const t = yield* part(thinSteps(slope, w, h), 0.5, 0.2);
  slope = null;
  yield 0.7;
  const hi = Math.max(set.least, quantile(t, 1 - (set.share + detail * set.perDetail), true)), lo = hi * set.weak;
  // Double seuil : un pixel faible est gardé s'il touche un trait fort.
  const out = new Uint8Array(w * h), stack = [];
  for (let i = 0; i < t.length; i++) if (t[i] >= hi && !out[i]) { out[i] = 1; stack.push(i); }
  while (stack.length) {
    const i = stack.pop();
    for (const o of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) {
      const j = i + o;
      if (j >= 0 && j < t.length && !out[j] && t[j] >= lo) { out[j] = 1; stack.push(j); }
    }
  }
  yield 0.8;
  dropSpecks(out, w, h, Math.round(size * set.speck * (6 - detail)));
  yield 0.9;
  return dilate(out, w, h, Math.max(0, Math.round(size * set.width)));
}

/** Épaissit les traits de r pixels. */
export function dilate(mask, w, h, r) {
  if (!r) return mask;
  const out = new Uint8Array(mask.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!mask[y * w + x]) continue;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < w && ny < h && dx * dx + dy * dy <= r * r) out[ny * w + nx] = 1;
    }
  }
  return out;
}

/**
 * Retire les taches de moins de min pixels (voisinage 8).
 * @param {Uint8Array} mask
 * @param {number} w
 * @param {number} h
 * @param {number} min
 * @returns {Uint8Array}
 */
export function dropSpecks(mask, w, h, min) {
  const seen = new Uint8Array(mask.length), stack = new Int32Array(mask.length), comp = [];
  for (let s = 0; s < mask.length; s++) {
    if (!mask[s] || seen[s]) continue;
    let top = 0;
    stack[top++] = s; seen[s] = 1; comp.length = 0;
    while (top) {
      const i = stack[--top], x = i % w, y = (i / w) | 0;
      comp.push(i);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (mask[j] && !seen[j]) { seen[j] = 1; stack[top++] = j; }
      }
    }
    if (comp.length < min) for (const i of comp) mask[i] = 0;
  }
  return mask;
}

/**
 * Réduit l'image à quelques tons : les tons les plus représentatifs (k-moyennes sur l'histogramme),
 * pour qu'un sujet de ton moyen ne se fonde pas dans le fond.
 * @param {Float32Array} g
 * @param {number} levels - 2, 3…
 * @returns {Uint8Array} 0 (le plus clair) à levels - 1 (le plus foncé)
 */
export const posterize = (g, levels) => finish(posterizeSteps(g, levels));

/** `posterize()` par morceaux. */
export function* posterizeSteps(g, levels) {
  const hist = new Float64Array(256);
  for (let i = 0; i < g.length; i++) hist[Math.max(0, Math.min(255, Math.round(g[i])))]++;
  yield 0.2;
  let c = [];
  for (let k = 0; k < levels; k++) c.push(quantile(g, (k + 0.5) / levels));
  yield 0.8;
  for (let it = 0; it < 20; it++) {
    const sum = new Float64Array(levels), n = new Float64Array(levels);
    for (let v = 0; v < 256; v++) {
      if (!hist[v]) continue;
      let best = 0;
      for (let k = 1; k < levels; k++) if (Math.abs(v - c[k]) < Math.abs(v - c[best])) best = k;
      sum[best] += v * hist[v]; n[best] += hist[v];
    }
    c = c.map((old, k) => n[k] ? sum[k] / n[k] : old);
  }
  c.sort((a, b) => b - a);
  const thr = c.slice(1).map((v, k) => (c[k] + v) / 2);
  const out = new Uint8Array(g.length);
  for (let i = 0; i < g.length; i++) {
    let l = 0;
    while (l < thr.length && g[i] <= thr[l]) l++;
    out[i] = l;
  }
  return out;
}

/**
 * L'endroit le plus dégagé de chaque tache, pour y écrire le numéro de son ton (NIV-07).
 * @param {Uint8Array} tones le ton de chaque pixel
 * @param {number} w
 * @param {number} h
 * @returns {{ x: number, y: number, tone: number, room: number }[]} `room` : la distance de ce point au bord de la tache, en pixels
 */
export function toneSpots(tones, w, h) {
  // La distance au bord, en deux passages : du haut à gauche vers le bas à droite, puis retour.
  const room = new Uint16Array(tones.length), inside = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const t = tones[i];
    const edge = !inside(x, y) || tones[i - 1] !== t || tones[i + 1] !== t || tones[i - w] !== t || tones[i + w] !== t ||
      tones[i - w - 1] !== t || tones[i - w + 1] !== t || tones[i + w - 1] !== t || tones[i + w + 1] !== t;
    room[i] = edge ? 1 : 1 + Math.min(room[i - 1], room[i - w - 1], room[i - w], room[i - w + 1]);
  }
  for (let y = h - 2; y > 0; y--) for (let x = w - 2; x > 0; x--) {
    const i = y * w + x;
    room[i] = Math.min(room[i], 1 + Math.min(room[i + 1], room[i + w - 1], room[i + w], room[i + w + 1]));
  }
  const spots = [], seen = new Uint8Array(tones.length), queue = new Int32Array(tones.length);
  for (let s = 0; s < tones.length; s++) {
    if (seen[s]) continue;
    const tone = tones[s];
    let best = s, last = 0;
    const visit = j => { if (!seen[j] && tones[j] === tone) { seen[j] = 1; queue[last++] = j; } };
    visit(s);
    for (let at = 0; at < last; at++) {
      const i = queue[at], x = i % w;
      if (room[i] > room[best]) best = i;
      if (x > 0) visit(i - 1);
      if (x < w - 1) visit(i + 1);
      if (i >= w) visit(i - w);
      if (i + w < tones.length) visit(i + w);
    }
    spots.push({ x: best % w, y: Math.floor(best / w), tone, room: room[best] });
  }
  return spots;
}

/** La clarté perçue d'un gris de 0 à 255 : L* de CIE Lab, de 0 (noir) à 100 (blanc). */
export function lightness(v) {
  const c = v / 255, y = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return y <= 216 / 24389 ? y * 24389 / 27 : 116 * Math.cbrt(y) - 16;
}

/** Le gris, de 0 à 255, qui a cette clarté : l'inverse de `lightness()`, arrondi. */
export function greyOf(light) {
  const y = light <= 8 ? light * 27 / 24389 : ((light + 16) / 116) ** 3;
  return Math.round(255 * (y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055));
}

/**
 * La clarté de chaque ton, du plus clair au plus foncé, espacée également pour l'œil (NIV-07).
 * @param {number} count - le nombre de tons, 2 au moins
 * @param {typeof TUNING.tones} [set]
 * @returns {number[]}
 */
export const toneScale = (count, { lightest, darkest } = TUNING.tones) =>
  Array.from({ length: count }, (_, k) => lightest - (lightest - darkest) * k / (count - 1));

/**
 * Réduit l'image à quelques tons (ANA-10) : les ombres sont éclaircies, le contraste local renforcé, puis chaque pixel prend
 * le ton de l'échelle le plus proche de sa clarté. Une image claire reste donc claire : aucun ton n'est donné par rang.
 * @param {Float32Array} g
 * @param {number} w
 * @param {number} h
 * @param {number} count - le nombre de tons
 * @param {typeof TUNING.tones} [set]
 * @returns {Uint8Array} 0 (le plus clair) à count - 1 (le plus foncé)
 */
export const nearestTones = (g, w, h, count, set = TUNING.tones) => finish(nearestToneSteps(g, w, h, count, set));

/** `nearestTones()` par morceaux. */
export function* nearestToneSteps(g, w, h, count, set = TUNING.tones) {
  // Une table évite de refaire ce calcul à chaque pixel ; son arrondi donne le même résultat sur tous les appareils (ANA-04).
  const table = Float32Array.from({ length: 1021 }, (_, k) => Math.round(6400 * (lightness(k / 4) / 100) ** set.shadows) / 64);
  const light = g.map(v => table[Math.round(v * 4)]);
  yield 0.2;
  // Le voisinage garde les bords nets : renforcer l'écart ne dessine presque pas de halo autour d'eux.
  const around = yield* part(smoothSteps(light, w, h, set.local), 0.2, 0.7);
  const scale = toneScale(count, set), out = new Uint8Array(g.length);
  for (let i = 0; i < g.length; i++) {
    const v = light[i] + set.boost * (light[i] - around[i]);
    let tone = 0;
    while (tone < count - 1 && v < (scale[tone] + scale[tone + 1]) / 2) tone++;
    out[i] = tone;
  }
  return out;
}

/**
 * Retire les taches trop petites pour un crayon (ANA-11) : chacune prend le ton qui la borde le plus. Une tache est trop
 * petite si elle tient dans un carré de moins de `size` pixels de côté, ou si elle couvre moins qu'un disque de ce diamètre.
 * @param {Uint8Array} tones
 * @param {number} w
 * @param {number} h
 * @param {number} levels - le nombre de tons
 * @param {number} size - en pixels
 * @returns {Uint8Array}
 */
export const mergeSpecks = (tones, w, h, levels, size) => finish(mergeSpeckSteps(tones, w, h, levels, size));

/** `mergeSpecks()` par morceaux. */
export function* mergeSpeckSteps(tones, w, h, levels, size) {
  const out = tones.slice(), work = { patch: new Int32Array(out.length), seen: new Uint8Array(out.length), around: new Uint32Array(levels) };
  // Les plus petites d'abord : elles se réunissent parfois en une tache assez grande. Chaque tache retirée en rejoint une
  // autre : il y en a toujours moins, et le dernier passage n'en trouve plus.
  let done = 0;
  for (let least = Math.min(size, 2); ;) {
    const merged = mergeOnce(out, w, h, least, work);
    yield done += (1 - done) / 4;
    if (least < size) least = Math.min(size, least * 2);
    else if (!merged) return out;
  }
}

/** Un passage sur toute l'image ; rend le nombre de taches retirées. */
function mergeOnce(tones, w, h, size, { patch, seen, around }) {
  const least = Math.PI * size * size / 4;
  let merged = 0;
  seen.fill(0);
  for (let s = 0; s < tones.length; s++) {
    if (seen[s]) continue;
    const tone = tones[s];
    let n = 1, left = w, right = 0, bottom = 0;
    const top = (s / w) | 0;
    around.fill(0);
    patch[0] = s; seen[s] = 1;
    const visit = j => {
      if (tones[j] !== tone) around[tones[j]]++;
      else if (!seen[j]) { seen[j] = 1; patch[n++] = j; }
    };
    for (let k = 0; k < n; k++) {
      const i = patch[k], y = (i / w) | 0, x = i - y * w;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y > bottom) bottom = y;
      if (x) visit(i - 1);
      if (x + 1 < w) visit(i + 1);
      if (y) visit(i - w);
      if (y + 1 < h) visit(i + w);
    }
    if (n >= least && Math.max(right - left, bottom - top) + 1 >= size) continue;
    let most = tone;
    for (let t = 0; t < around.length; t++) if (around[t] > (most === tone ? 0 : around[most])) most = t;
    if (most === tone) continue; // la tache couvre toute l'image
    for (let k = 0; k < n; k++) tones[patch[k]] = most;
    merged++;
  }
  return merged;
}

/**
 * Donne à chaque pixel le ton le plus fréquent autour de lui : les points isolés disparaissent, les bords droits ne bougent
 * pas. À égalité, le pixel garde son ton.
 * @param {Uint8Array} tones
 * @param {number} w
 * @param {number} h
 * @param {number} levels - le nombre de tons
 * @param {number} [radius] - rayon du voisinage, en part du grand côté
 * @returns {Uint8Array}
 */
export const settle = (tones, w, h, levels, radius = TUNING.tones.settle) => finish(settleSteps(tones, w, h, levels, radius));

/** `settle()` par morceaux. */
export function* settleSteps(tones, w, h, levels, radius = TUNING.tones.settle) {
  const r = Math.round(Math.max(w, h) * radius);
  if (!r) return tones.slice();
  const n = tones.length, more = 0.5 / (2 * r + 1) ** 2; // moins d'un pixel d'écart : une égalité, aux arrondis près
  const share = new Float32Array(n), spare = new Float32Array(n), own = new Float32Array(n), most = new Float32Array(n);
  const out = new Uint8Array(n);
  for (let tone = 0; tone < levels; tone++) {
    for (let i = 0; i < n; i++) share[i] = tones[i] === tone ? 1 : 0;
    boxLine(share, spare, w, h, r, 1, w);
    yield (tone + 0.4) / levels;
    boxLine(spare, share, h, w, r, w, 1);
    yield (tone + 0.8) / levels;
    for (let i = 0; i < n; i++) {
      if (tones[i] === tone) own[i] = share[i];
      if (share[i] > most[i] + more) { most[i] = share[i]; out[i] = tone; }
    }
  }
  for (let i = 0; i < n; i++) if (most[i] <= own[i] + more) out[i] = tones[i];
  return out;
}

/**
 * Les grandes formes : un flou fort, puis deux ou trois tons.
 * @param {Float32Array} g
 * @param {number} w
 * @param {number} h
 * @param {number} levels
 * @param {number} [radius] - rayon du flou, en part du grand côté
 * @returns {Uint8Array}
 */
export const shapes = (g, w, h, levels, radius = TUNING.forms.blur) => finish(shapeSteps(g, w, h, levels, radius));

/** `shapes()` par morceaux. */
export function* shapeSteps(g, w, h, levels, radius = TUNING.forms.blur) {
  const soft = yield* part(blurSteps(g, w, h, Math.max(w, h) * radius), 0, 0.7);
  return yield* part(posterizeSteps(soft, levels), 0.7, 0.3);
}

/**
 * Le nombre de lignes de la grille pour un nombre de colonnes, avec des cases carrées.
 * @param {number} w
 * @param {number} h
 * @param {number} cols
 * @returns {number}
 */
export function gridRows(w, h, cols) {
  return Math.max(1, Math.round(cols * h / w));
}

/**
 * La taille d'une case de la grille sur une feuille A4, tournée comme l'image, avec 1 cm de marge.
 * @param {number} cols
 * @param {number} rows
 * @returns {number} en centimètres, au demi-centimètre inférieur
 */
export function cellSize(cols, rows) {
  const [across, down] = cols > rows ? [27.7, 19] : [19, 27.7];
  return Math.max(0.5, Math.floor(Math.min(across / cols, down / rows) * 2) / 2);
}
