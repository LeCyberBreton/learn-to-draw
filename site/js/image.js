// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Traitement d'image classique, sans IA : niveaux de gris, flou, lissage, posterisation. Les traits sont dans `outlines.js`.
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

/**
 * Rend tout de suite la mémoire d'un tableau qui ne sert plus, sans attendre le passage du ramasse-miettes : un calcul en crée assez
 * pour que l'attente double la mémoire prise (PERF-06). Un navigateur plus ancien attend.
 * @param {ArrayBufferView} array devient vide ; il peut l'être déjà
 */
export const free = array => { if (array.length) array.buffer.transfer?.(0); };

/**
 * Les tableaux de pixels d'une vue. Eux-mêmes ne se parcourent pas : leurs valeurs, une par une, prendraient des dizaines de Mo (PERF-06).
 * @param {unknown} value une vue de `analysis.js`
 * @returns {ArrayBufferView[]}
 */
export const arraysIn = value => ArrayBuffer.isView(value) ? [value]
  : value && typeof value === 'object' && !Array.isArray(value) ? Object.values(value).flatMap(arraysIn) : [];

/**
 * Des tableaux de travail qui resservent d'un calcul à l'autre, au lieu d'en créer à chaque fois (PERF-06). Un tableau pris contient
 * des restes : il faut l'écrire en entier.
 * @param {number} size
 */
export function scratch(size) {
  const spare = [];
  return {
    /** @returns {Float32Array} */
    take: () => spare.pop() ?? new Float32Array(size),
    /** Rend des tableaux, qui ne doivent plus servir à celui qui les a pris. */
    give(...arrays) { spare.push(...arrays); },
    /** Libère les tableaux rendus, sauf quelques-uns pour la suite. */
    clear(left = 0) { for (const array of spare.splice(left)) free(array); }
  };
}

/** La clarté naturelle : la part du rouge, du vert et du bleu dans le gris que l'œil perçoit. */
export const LUMA = [0.299, 0.587, 0.114];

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

/** Le gris qui devient noir, et l'étendue qui va de lui au blanc ; une image unie n'est pas étirée. */
export function greyRange(g, set = TUNING.greys) {
  const low = quantile(g, set.low), range = quantile(g, set.high) - low;
  return range < set.range ? { low: 0, range: 255 } : { low, range };
}

/**
 * Étire les gris pour utiliser toute l'étendue, du noir au blanc (ANA-09). Une image unie reste telle quelle.
 * @param {Float32Array} g
 * @param {typeof TUNING.greys} [set]
 * @param {{ low: number, range: number }} [scale] - l'étendue d'office, ou celle de la page pour une case agrandie (ETA-16)
 * @param {Float32Array} [out] - où écrire ; `g` lui-même convient
 * @returns {Float32Array}
 */
export function stretch(g, set = TUNING.greys, { low, range } = greyRange(g, set), out = new Float32Array(g.length)) {
  for (let i = 0; i < g.length; i++) out[i] = Math.min(255, Math.max(0, (g[i] - low) * 255 / range));
  return out;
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

/** `smooth()` par morceaux ; `room` : de `scratch()`. */
export function* smoothSteps(g, w, h, set = TUNING.smooth, room = scratch(g.length)) {
  const r = Math.round(Math.max(w, h) * set.radius), base = room.take();
  base.set(g);
  if (!r) return base;
  const keep = room.take(), spare = room.take(), flat = set.texture * set.texture;
  let done = 0;
  const mean = function* (a) {
    boxLine(a, spare, w, h, r, 1, w);
    yield ++done / 10;
    boxLine(spare, a, h, w, r, w, 1);
    yield ++done / 10;
    return a;
  };
  yield* mean(base);
  for (let i = 0; i < g.length; i++) keep[i] = g[i] * g[i];
  yield* mean(keep);
  for (let i = 0; i < g.length; i++) {
    const spread = Math.max(0, keep[i] - base[i] * base[i]); // la variance : grande sur un bord, petite ailleurs
    keep[i] = spread / (spread + flat);
    base[i] *= 1 - keep[i];
  }
  yield ++done / 10;
  yield* mean(keep);
  yield* mean(base);
  for (let i = 0; i < g.length; i++) base[i] += keep[i] * g[i];
  room.give(keep, spare);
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
  const room = scratch(src.length), a = yield* softenSteps(src.slice(), w, h, r, room);
  room.clear();
  return a;
}

/** Le même flou, dans le tableau reçu ; `room` : de `scratch()`. */
export function* softenSteps(a, w, h, r, room) {
  r = Math.max(0, Math.round(r));
  if (!r) return a;
  const b = room.take();
  for (let pass = 0; pass < 3; pass++) {
    boxLine(a, b, w, h, r, 1, w);  // horizontal
    yield (2 * pass + 1) / 6;
    boxLine(b, a, h, w, r, w, 1);  // vertical
    yield (2 * pass + 2) / 6;
  }
  room.give(b);
  return a;
}

/**
 * Un flou en boîte sur chaque ligne (step : pas entre deux pixels de la ligne, stride : entre deux lignes). Toutes les lignes
 * avancent ensemble : une colonne se lit ainsi dans l'ordre de la mémoire, ce qui est bien plus rapide.
 */
function boxLine(src, dst, len, lines, r, step, stride) {
  const k = 2 * r + 1;
  if (step < stride) {
    for (let l = 0; l < lines; l++) {
      const o = l * stride, last = o + (len - 1) * step;
      let s = 0;
      for (let i = -r; i <= r; i++) s += src[Math.min(last, Math.max(o, o + i * step))];
      for (let i = 0; i < len; i++) {
        const at = o + i * step, next = at + (r + 1) * step, before = at - r * step;
        dst[at] = s / k;
        s += src[next < last ? next : last] - src[before > o ? before : o];
      }
    }
    return;
  }
  const sums = new Float64Array(lines), row = i => Math.min(len - 1, Math.max(0, i)) * step;
  for (let i = -r; i <= r; i++) for (let l = 0, o = row(i); l < lines; l++, o += stride) sums[l] += src[o];
  for (let i = 0; i < len; i++) {
    for (let l = 0, at = i * step, next = row(i + r + 1), before = row(i - r); l < lines; l++, at += stride, next += stride, before += stride) {
      dst[at] = sums[l] / k;
      sums[l] += src[next] - src[before];
    }
  }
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

/** Le nombre de lignes traitées d'un trait, pour les calculs faits pendant la leçon. */
const ROWS = 24;

/**
 * L'endroit le plus dégagé de chaque tache, pour y écrire le numéro de son ton (NIV-07).
 * @param {Uint8Array} tones le ton de chaque pixel
 * @param {number} w
 * @param {number} h
 * @returns {{ x: number, y: number, tone: number, room: number }[]} `room` : la distance de ce point au bord de la tache, en pixels
 */
export const toneSpots = (tones, w, h) => finish(toneSpotSteps(tones, w, h));

/** `toneSpots()` par morceaux courts, sans dire leur part : la page les enchaîne pendant la leçon (PERF-05). */
export function* toneSpotSteps(tones, w, h) {
  // La distance au bord, en deux passages : du haut à gauche vers le bas à droite, puis retour.
  const room = new Uint16Array(tones.length), inside = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1;
  for (let y = 0, i = 0; y < h; y++) {
    if (y % ROWS === 0) yield;
    for (let x = 0; x < w; x++, i++) {
      const t = tones[i];
      const edge = !inside(x, y) || tones[i - 1] !== t || tones[i + 1] !== t || tones[i - w] !== t || tones[i + w] !== t ||
        tones[i - w - 1] !== t || tones[i - w + 1] !== t || tones[i + w - 1] !== t || tones[i + w + 1] !== t;
      room[i] = edge ? 1 : 1 + Math.min(room[i - 1], room[i - w - 1], room[i - w], room[i - w + 1]);
    }
  }
  for (let y = h - 2; y > 0; y--) {
    if (y % ROWS === 0) yield;
    for (let x = w - 2; x > 0; x--) {
      const i = y * w + x;
      room[i] = Math.min(room[i], 1 + Math.min(room[i + 1], room[i + w - 1], room[i + w], room[i + w + 1]));
    }
  }
  const spots = [], seen = new Uint8Array(tones.length), queue = new Int32Array(tones.length);
  let visited = 0;
  for (let s = 0; s < tones.length; s++) {
    if (seen[s]) continue;
    const tone = tones[s];
    let best = s, last = 0;
    const visit = j => { if (!seen[j] && tones[j] === tone) { seen[j] = 1; queue[last++] = j; } };
    visit(s);
    for (let at = 0; at < last; at++) {
      if (++visited % (ROWS * w) === 0) yield;
      const i = queue[at], x = i % w;
      if (room[i] > room[best]) best = i;
      if (x > 0) visit(i - 1);
      if (x < w - 1) visit(i + 1);
      if (i >= w) visit(i - w);
      if (i + w < tones.length) visit(i + w);
    }
    spots.push({ x: best % w, y: Math.floor(best / w), tone, room: room[best] });
  }
  for (const array of [room, seen, queue]) free(array);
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
 * La clarté des gris à poser sur la feuille, du plus clair au plus foncé : ceux de l'image et des pastilles (NIV-07). Le
 * blanc reste celui du papier ; les autres sont un peu plus clairs que leur ton, car un crayon fonce mieux qu'il n'éclaircit (IMG-13).
 * @param {number} count - le nombre de tons, 2 au moins
 * @param {typeof TUNING.tones} [set]
 * @returns {number[]}
 */
export const laidScale = (count, set = TUNING.tones) =>
  toneScale(count, set).map((light, k) => k ? light + set.lift * (set.lightest - set.darkest) / (count - 1) : light);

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

/** `nearestTones()` par morceaux ; `room` : de `scratch()`. */
export function* nearestToneSteps(g, w, h, count, set = TUNING.tones, room = scratch(g.length)) {
  // Une table évite de refaire ce calcul à chaque pixel ; son arrondi donne le même résultat sur tous les appareils (ANA-04).
  const table = Float32Array.from({ length: 1021 }, (_, k) => Math.round(6400 * (lightness(k / 4) / 100) ** set.shadows) / 64);
  const light = room.take();
  for (let i = 0; i < g.length; i++) light[i] = table[Math.round(g[i] * 4)];
  yield 0.2;
  // Le voisinage garde les bords nets : renforcer l'écart ne dessine presque pas de halo autour d'eux.
  const around = yield* part(smoothSteps(light, w, h, set.local, room), 0.2, 0.7);
  const scale = toneScale(count, set), out = new Uint8Array(g.length);
  for (let i = 0; i < g.length; i++) {
    const v = light[i] + set.boost * (light[i] - around[i]);
    let tone = 0;
    while (tone < count - 1 && v < (scale[tone] + scale[tone + 1]) / 2) tone++;
    out[i] = tone;
  }
  room.give(light, around);
  return out;
}

/**
 * Combien de points ont chaque clarté, au quart : ce qui fait reconnaître les aplats d'un dessin (ANA-20).
 * @param {Float32Array} g
 * @returns {number[]}
 */
export function lightCounts(g) {
  const hist = Array(100 * FLAT_PARTS + 1).fill(0), table = lightTable();
  for (let i = 0; i < g.length; i++) hist[table[Math.round(g[i])]]++;
  return hist;
}

/** Les clartés comptées, par unité de clarté. */
const FLAT_PARTS = 4;
const lightTable = () => Uint16Array.from({ length: 256 }, (_, v) => Math.round(FLAT_PARTS * lightness(v)));

/**
 * Les tons d'un dessin (ANA-20) : la clarté de chaque surface donne son ton, sans rien éclaircir ni renforcer. Les clartés les
 * plus fréquentes sont celles des aplats : celles qui les entourent de près prennent le même ton, et aucun aplat n'est coupé.
 * @param {Float32Array} g
 * @param {number} count - le nombre de tons
 * @param {typeof TUNING.tones} [set]
 * @param {number[]} [hist] - les clartés de l'image, ou celles de la page pour une case agrandie (ETA-16)
 * @returns {Uint8Array} 0 (le plus clair) à count - 1 (le plus foncé)
 */
export function flatTones(g, count, set = TUNING.tones, hist = lightCounts(g)) {
  const parts = FLAT_PARTS, table = lightTable(), most = 100 * parts;
  const wide = new Float64Array(most + 1), scale = toneScale(count, set);
  // Un flou : un aplat un peu bruité ne donne qu'une bosse.
  const reach = Math.round(set.flat * parts / 2);
  for (let k = 0; k <= most; k++) for (let d = 1 - reach; d < reach; d++) wide[k] += (reach - Math.abs(d)) * (hist[k + d] ?? 0);
  // De chaque clarté, monter pas à pas vers la plus fréquente toute proche : celle de son aplat.
  const climb = k => {
    let top = k;
    for (let d = -parts; d <= parts; d++) if (wide[k + d] > wide[top]) top = k + d;
    return top === k ? k : climb(top);
  };
  const tones = Uint8Array.from(wide, (_, k) => {
    let top = climb(k);
    if (Math.abs(top - k) > set.flat * parts) top = k; // un dégradé n'est pas un aplat
    let tone = 0;
    while (tone < count - 1 && top / parts < (scale[tone] + scale[tone + 1]) / 2) tone++;
    return tone;
  });
  return new Uint8Array(g.length).map((_, i) => tones[table[Math.round(g[i])]]);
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

/**
 * `mergeSpecks()` par morceaux : un par passage sur l'image, ou plus courts, de `piece` pixels, si la page les enchaîne
 * pendant la leçon (PERF-05).
 */
export function* mergeSpeckSteps(tones, w, h, levels, size, piece = Infinity) {
  const out = tones.slice(), work = { patch: new Int32Array(out.length), seen: new Uint8Array(out.length), around: new Uint32Array(levels) };
  // Les plus petites d'abord : elles se réunissent parfois en une tache assez grande. Chaque tache retirée en rejoint une
  // autre : il y en a toujours moins, et le dernier passage n'en trouve plus.
  let done = 0;
  for (let least = Math.min(size, 2); ;) {
    const pass = mergeOnce(out, w, h, least, size, work, piece);
    let turn;
    while (!(turn = pass.next()).done) yield done;
    const merged = turn.value;
    yield done += (1 - done) / 4;
    if (least < size) least = Math.min(size, least * 2);
    else if (!merged) { free(work.patch); free(work.seen); return out; }
  }
}

/** Un pixel d'une tache assez grande : les passages suivants ne la parcourent plus. */
const LARGE = 2;

/**
 * Un passage sur toute l'image ; rend le nombre de taches retirées. Une tache d'au moins `enough` pixels de côté ne peut que
 * grandir : elle est marquée une fois pour toutes, et ce qui la touche dans le même ton en fait partie au passage suivant.
 */
function* mergeOnce(tones, w, h, size, enough, { patch, seen, around }, piece) {
  const least = Math.PI * size * size / 4, plenty = Math.PI * enough * enough / 4;
  let merged = 0, rest = piece;
  for (let i = 0; i < seen.length; i++) if (seen[i] !== LARGE) seen[i] = 0;
  for (let s = 0; s < tones.length; s++) {
    if (seen[s]) continue;
    const tone = tones[s];
    let n = 1, left = w, right = 0, bottom = 0, joins = false;
    const top = (s / w) | 0;
    around.fill(0);
    patch[0] = s; seen[s] = 1;
    for (let k = 0; k < n; k++) {
      if (--rest < 0) { rest = piece; yield; }
      const i = patch[k], y = (i / w) | 0, x = i - y * w;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y > bottom) bottom = y;
      for (let side = 0; side < 4; side++) {
        let j = i;
        if (side === 0) { if (!x) continue; j--; } else if (side === 1) { if (x + 1 === w) continue; j++; }
        else if (side === 2) { if (!y) continue; j -= w; } else { if (y + 1 === h) continue; j += w; }
        if (tones[j] !== tone) around[tones[j]]++;
        else if (!seen[j]) { seen[j] = 1; patch[n++] = j; }
        else if (seen[j] === LARGE) joins = true;
      }
    }
    const side = Math.max(right - left, bottom - top) + 1;
    if (joins || (n >= plenty && side >= enough)) {
      for (let k = 0; k < n; k++) seen[patch[k]] = LARGE;
      continue;
    }
    if (n >= least && side >= size) continue;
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

/** `settle()` par morceaux ; `room` : de `scratch()`. */
export function* settleSteps(tones, w, h, levels, radius = TUNING.tones.settle, room = scratch(tones.length)) {
  const r = Math.round(Math.max(w, h) * radius);
  if (!r) return tones.slice();
  // Des nombres entiers de pixels : une égalité est exacte, et deux octets suffisent (ANA-16).
  const n = tones.length, around = (2 * r + 1) ** 2;
  const share = room.take(), spare = room.take(), own = new Uint16Array(n), most = new Uint16Array(n);
  const out = new Uint8Array(n);
  for (let tone = 0; tone < levels; tone++) {
    for (let i = 0; i < n; i++) share[i] = tones[i] === tone ? 1 : 0;
    boxLine(share, spare, w, h, r, 1, w);
    yield (tone + 0.4) / levels;
    boxLine(spare, share, h, w, r, w, 1);
    yield (tone + 0.8) / levels;
    for (let i = 0; i < n; i++) {
      const count = Math.round(share[i] * around);
      if (tones[i] === tone) own[i] = count;
      if (count > most[i]) { most[i] = count; out[i] = tone; }
    }
  }
  for (let i = 0; i < n; i++) if (most[i] === own[i]) out[i] = tones[i];
  room.give(share, spare);
  free(own); free(most);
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
  const out = yield* part(posterizeSteps(soft, levels), 0.7, 0.3);
  free(soft);
  return out;
}
