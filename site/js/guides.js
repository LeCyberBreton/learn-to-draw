// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les repères de construction (ANA-22) : les points et les lignes droites de l'enveloppe, et la carte des ombres. Ils aident
 * à placer le dessin et n'en font pas partie. Fonctions pures. Une suite de lignes est `{ points, ends }` : tous les x et y,
 * puis le nombre de points à la fin de chaque ligne ; elle passe sans copie d'un fil à l'autre.
 */
import { LINE, smoothArcs, trace } from './outlines.js';
import { TUNING } from './tuning.js';

/** Réunit des lignes et les met à l'échelle de l'image de travail. */
function pack(paths, scale = 1) {
  const ends = new Uint32Array(paths.length);
  let n = 0;
  paths.forEach((path, k) => { n += path.length / 2; ends[k] = n; });
  const points = new Float32Array(2 * n);
  paths.forEach((path, k) => points.set(path, 2 * (ends[k] - path.length / 2)));
  for (let i = 0; i < points.length; i++) points[i] *= scale;
  return { points, ends };
}

/**
 * Les limites entre les zones d'une vue, lissées.
 * @param {(i: number) => number} zone la zone d'un pixel
 * @returns {Float32Array[]} les x et y de chaque ligne, en pixels de l'image
 */
function borders(zone, w, h, mm) {
  const scale = Math.max(1, Math.max(w, h) / TUNING.lines.grid), gw = Math.max(1, Math.round(w / scale)), gh = Math.max(1, Math.round(h / scale));
  const small = new Uint8Array(gw * gh);
  for (let y = 0, k = 0; y < gh; y++) for (let x = 0; x < gw; x++, k++) small[k] = zone(Math.floor((y + 0.5) * h / gh) * w + Math.floor((x + 0.5) * w / gw));
  const paths = trace((i, j) => small[i] === small[j] ? 0 : 1, gw, gh);
  const { points, arcs } = smoothArcs(paths, gw + 1, Math.round(2 * (TUNING.lines.smooth * mm / scale) ** 2));
  return arcs.map(({ path }) => Float32Array.from({ length: 2 * path.length }, (_, k) => points[2 * path[k >> 1] + k % 2] * (k % 2 ? h / gh : w / gw)));
}

const between = (path, a, b) => Math.hypot(path[2 * a] - path[2 * b], path[2 * a + 1] - path[2 * b + 1]);

function long(path) {
  let length = 0;
  for (let k = 1; k < path.length / 2; k++) length += between(path, k - 1, k);
  return length;
}

/**
 * La carte des ombres : le tour des parties sombres.
 * @param {Uint8Array} tones le ton de chaque pixel, en grandes taches
 * @param {number} dark le premier ton sombre
 * @returns {{ points: Float32Array, ends: Uint32Array }}
 */
export const shadowMap = (tones, w, h, dark, mm) => pack(borders(i => tones[i] >= dark ? 1 : 0, w, h, mm));

/** Les points à garder pour qu'une ligne droite de l'un à l'autre ne s'écarte pas de plus de `gap`, entre `a` et `b`. */
function corners(path, a, b, gap) {
  let far = gap, at = -1;
  const x = path[2 * a], y = path[2 * a + 1], dx = path[2 * b] - x, dy = path[2 * b + 1] - y, size = dx * dx + dy * dy;
  for (let k = a + 1; k < b; k++) {
    const u = path[2 * k] - x, v = path[2 * k + 1] - y, t = size ? Math.min(1, Math.max(0, (u * dx + v * dy) / size)) : 0;
    const off = Math.hypot(u - t * dx, v - t * dy);
    if (off > far) { far = off; at = k; }
  }
  return at < 0 ? [b] : [...corners(path, a, at, gap), ...corners(path, at, b, gap)];
}

/** Ajoute à une ligne les points où elle coupe la grille, et rend leur place. */
function crossings(path, cell) {
  const out = [path[0], path[1]], on = [];
  for (let k = 2; k < path.length; k += 2) {
    const a = [path[k - 2], path[k - 1]], b = [path[k], path[k + 1]], found = [];
    for (const c of [0, 1]) {
      const from = Math.min(a[c], b[c]) / cell[c], to = Math.max(a[c], b[c]) / cell[c];
      for (let line = Math.floor(from) + 1; line <= to; line++) found.push((line * cell[c] - a[c]) / (b[c] - a[c]));
    }
    for (const t of found.sort((p, q) => p - q)) {
      on.push(out.length / 2);
      out.push(a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]));
    }
    out.push(...b);
  }
  return { path: out, on };
}

/**
 * L'enveloppe : les grandes limites en lignes droites, avec un point à chaque endroit où elles coupent la grille.
 * @param {Float32Array[]} paths les limites, en pixels
 * @param {{ w: number, h: number, cols: number, rows: number, mm: number, numbered?: boolean }} sheet `numbered` : chaque angle a
 *   aussi son point, pour les relier dans l'ordre ; les limites les plus longues d'abord, tant qu'il n'y a pas trop de points
 * @returns {{ points: Float32Array, ends: Uint32Array, dots: Float32Array }} les lignes, et le x et le y de chaque point
 */
export function envelope(paths, { w, h, cols, rows, mm, numbered = false }, { guides: set } = TUNING) {
  const cell = [w / cols, h / rows], apart = (numbered ? set.spaced : set.apart) * mm, gap = (numbered ? set.easy : set.gap) * mm, dots = [], lines = [];
  const near = (x, y) => dots.find(d => Math.hypot(d[0] - x, d[1] - y) < apart);
  const inside = (x, y) => x > 1 && y > 1 && x < w - 1 && y < h - 1; // le bord de la feuille n'est pas une ligne à trouver
  for (const whole of [...paths].sort((a, b) => long(b) - long(a))) {
    if (numbered && dots.length && (dots.length >= set.most || long(whole) < set.short * mm)) break;
    const { path, on } = crossings(whole, cell), last = path.length / 2 - 1, marks = [];
    for (const k of on) {
      const x = path[2 * k], y = path[2 * k + 1];
      if (k === last || !inside(x, y) || near(x, y)) continue;
      dots.push([x, y]); marks.push(k);
    }
    const kept = [0];
    for (const k of [...marks, last]) kept.push(...corners(path, kept.at(-1), k, gap));
    const line = kept.map(k => [path[2 * k], path[2 * k + 1]]);
    if (!numbered) { lines.push(line.flat()); continue; }
    // Deux angles très proches n'en font qu'un : la ligne passe par le point déjà posé.
    lines.push(line.map(([x, y]) => near(x, y) ?? (dots.push([x, y]), [x, y])).filter((p, k, all) => p !== all[k - 1]).flat());
  }
  return { ...pack(lines.filter(line => line.length > 2)), dots: Float32Array.from(numbered ? inOrder(lines, dots) : dots.flat()) };
}

/** Les points dans l'ordre où les lignes passent, pour des numéros qui se suivent. */
function inOrder(lines, dots) {
  const seen = new Set(), out = [];
  for (const line of lines) for (let k = 0; k < line.length; k += 2) {
    const dot = dots.find(d => d[0] === line[k] && d[1] === line[k + 1]);
    if (dot && !seen.has(dot)) { seen.add(dot); out.push(...dot); }
  }
  return out;
}

/** Les limites des « Grandes formes », pour l'enveloppe du parcours court. */
export const formBorders = (forms, w, h, mm) => borders(i => forms[i], w, h, mm);

/** Les limites des grandes masses, en pixels de l'image de travail (ANA-13) : entières, même là où l'encre d'un dessin les remplace. */
export const massBorders = (outline, w, h) => (outline.masses ?? outline.strokes.filter(s => s.kind === LINE.mass))
  .map(({ points }) => points.map((v, k) => v * (k % 2 ? h / outline.h : w / outline.w)));
