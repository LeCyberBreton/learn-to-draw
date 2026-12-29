// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'encrage d'un dessin (ANA-19), sans IA : les lignes sombres et fines d'origine, suivies en leur milieu, puis réunies
 * aux limites des surfaces. Fonctions pures sur des tableaux, sans hasard, par morceaux comme dans `image.js`.
 */
import { LINE, drawLines, ranked } from './outlines.js';
import { TUNING } from './tuning.js';

/** Le plus grand (`sign` 1) ou le plus petit (`sign` -1) de chaque voisinage carré. */
function extreme(a, w, h, r, sign) {
  const pass = (src, len, lines, step, stride) => {
    const out = new Uint8Array(src.length);
    for (let l = 0; l < lines; l++) for (let i = 0, o = l * stride; i < len; i++) {
      let most = src[o + i * step];
      for (let k = Math.max(0, i - r); k <= Math.min(len - 1, i + r); k++) if (sign * (src[o + k * step] - most) > 0) most = src[o + k * step];
      out[o + i * step] = most;
    }
    return out;
  };
  return pass(pass(a, w, h, 1, w), h, w, w, 1);
}

/** Les voisins d'un point, en tournant, à partir de celui du dessus. */
const around = w => [-w, 1 - w, 1, w + 1, w, w - 1, -1, -w - 1];

/**
 * Les points des lignes sombres et fines : ce qu'un voisinage plus large qu'elles efface. Une ligne commence sur un point
 * bien marqué et continue sur les plus pâles.
 * @returns {Uint8Array} l'écart de clarté avec le fond, 0 hors d'une ligne
 */
function darkLines(colors, w, h, mm, set) {
  const grey = new Uint8Array(w * h).map((_, i) => 0.299 * colors[3 * i] + 0.587 * colors[3 * i + 1] + 0.114 * colors[3 * i + 2]);
  const r = Math.max(1, Math.round(set.width * mm / 2)), ground = extreme(extreme(grey, w, h, r, 1), w, h, r, -1);
  const gap = ground.map((v, i) => v - grey[i]), out = new Uint8Array(w * h), queue = [];
  const inside = i => i % w > 0 && i % w < w - 1 && i >= w && i < w * (h - 1); // le tour de l'image reste vide
  const add = i => { if (!out[i] && gap[i] >= set.faint && inside(i)) { out[i] = gap[i]; queue.push(i); } };
  for (let i = 0; i < gap.length; i++) if (gap[i] >= set.dark) add(i);
  for (let at = 0; at < queue.length; at++) for (const o of around(w)) add(queue[at] + o);
  return out;
}

/** Amincit les lignes jusqu'à un point de large, sans les couper (méthode de Zhang et Suen). */
function thin(marks, w) {
  const on = marks.map(v => v ? 1 : 0), turn = around(w);
  let list = [];
  for (let i = 0; i < on.length; i++) if (on[i]) list.push(i);
  for (let quiet = 0, side = 0; quiet < 2; side ^= 1) {
    const gone = list.filter(i => {
      const n = turn.map(o => on[i + o]);
      let count = 0, changes = 0;
      for (let k = 0; k < 8; k++) { count += n[k]; if (!n[k] && n[(k + 1) % 8]) changes++; }
      if (count < 2 || count > 6 || changes !== 1) return false;
      return side ? !(n[0] && n[2] && n[6]) && !(n[0] && n[4] && n[6]) : !(n[0] && n[2] && n[4]) && !(n[2] && n[4] && n[6]);
    });
    for (const i of gone) on[i] = 0;
    quiet = gone.length ? 0 : quiet + 1;
    if (gone.length) list = list.filter(i => on[i]);
  }
  return { on, list };
}

/** Suit les lignes amincies, d'un croisement ou d'un bout à l'autre : une suite de points par morceau. */
function pieces({ on, list }, w) {
  // Une diagonale ne compte pas si un côté mène déjà au même point : un coude n'est pas un croisement.
  const next = i => around(w).filter((o, k, all) => on[i + o] && (k % 2 === 0 || (!on[i + all[k - 1]] && !on[i + all[(k + 1) % 8]]))).map(o => i + o);
  const links = new Map(list.map(i => [i, next(i)])), used = new Set(), found = [];
  const follow = (from, to) => {
    const path = [from];
    for (let before = from, here = to; ;) {
      used.add(before * on.length + here); used.add(here * on.length + before);
      path.push(here);
      const ways = links.get(here), way = ways.length === 2 ? ways[ways[0] === before ? 1 : 0] : -1;
      if (way < 0 || used.has(here * on.length + way)) break;
      before = here; here = way;
    }
    found.push(path);
  };
  const start = i => { for (const j of links.get(i)) if (!used.has(i * on.length + j)) follow(i, j); };
  for (const i of list) if (links.get(i).length !== 2) start(i);
  for (const i of list) start(i); // les boucles
  return found;
}

/** Les bouts de morceau qui se touchent, par point. */
function endsOf(paths) {
  const ends = new Map();
  paths.forEach((path, n) => {
    for (const last of [false, true]) {
      const at = last ? path.at(-1) : path[0];
      if (!ends.has(at)) ends.set(at, []);
      ends.get(at).push({ n, last });
    }
  });
  return ends;
}

/**
 * Refait les traits de plume : à un croisement, chaque morceau continue avec celui qui le prolonge le mieux. Les barbes, des
 * bouts très courts accrochés à une ligne, sont retirées d'abord.
 * @returns {number[][]} les points de chaque trait
 */
function strokesOf(paths, w, least) {
  const ends = endsOf(paths), kept = paths.filter(path => {
    const free = [path[0], path.at(-1)].filter(i => ends.get(i).length === 1).length;
    return free !== 1 || path.length >= least;
  });
  const partner = new Map(), key = ({ n, last }) => 2 * n + (last ? 1 : 0);
  for (const list of endsOf(kept).values()) {
    const toward = list.map(({ n, last }) => {
      const path = kept[n], a = path.at(last ? -1 : 0), b = path.at(last ? -Math.min(path.length, 7) : Math.min(path.length, 7) - 1);
      const x = b % w - a % w, y = Math.floor(b / w) - Math.floor(a / w), size = Math.sqrt(x * x + y * y) || 1;
      return [x / size, y / size];
    });
    const pairs = [];
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
      const turn = toward[a][0] * toward[b][0] + toward[a][1] * toward[b][1];
      if (turn < -0.5 || list.length === 2) pairs.push({ turn, a: key(list[a]), b: key(list[b]) });
    }
    for (const { a, b } of pairs.sort((p, q) => p.turn - q.turn)) if (!partner.has(a) && !partner.has(b)) { partner.set(a, b); partner.set(b, a); }
  }
  const seen = new Set(), out = [];
  const walk = first => {
    const line = [];
    for (let end = first; end !== undefined && !seen.has(end >> 1); end = partner.get(end ^ 1)) {
      seen.add(end >> 1);
      const path = end & 1 ? kept[end >> 1].toReversed() : kept[end >> 1];
      line.push(...(line.length ? path.slice(1) : path));
    }
    if (line.length) out.push(line);
  };
  for (let end = 0; end < 2 * kept.length; end++) if (!partner.has(end)) walk(end);
  for (let end = 0; end < 2 * kept.length; end += 2) walk(end); // les boucles
  return out;
}

/** Les points d'un trait, lissés ; ses deux bouts ne bougent pas. */
function smoothLine(line, w, passes) {
  let points = Float32Array.from({ length: 2 * line.length }, (_, k) => (k % 2 ? Math.floor(line[k >> 1] / w) : line[k >> 1] % w) + 0.5);
  for (let pass = 0; pass < passes; pass++) points = points.map((v, k) => k < 2 || k >= points.length - 2 ? v : (points[k - 2] + 2 * v + points[k + 2]) / 4);
  return points;
}

/**
 * Les traits d'encre d'un dessin, avec le détail qui montre chacun.
 * @param {{ w: number, h: number, colors: Uint8ClampedArray }} grid l'image réduite par `shrinkColors()`
 * @param {number} mm un millimètre de la feuille, en points de cette image
 * @param {typeof TUNING.ink} [set]
 * @returns {Generator<number, { w: number, h: number, strokes: { detail: number, kind: number, points: Float32Array }[] }>}
 */
export function* inkSteps({ w, h, colors }, mm, set = TUNING.ink) {
  if (w < 3 || h < 3) return { w, h, strokes: [] };
  const marks = darkLines(colors, w, h, mm, set);
  yield 0.4;
  const skeleton = thin(marks, w);
  yield 0.8;
  const all = strokesOf(pieces(skeleton, w), w, set.spur * mm).map(line => {
    const points = smoothLine(line, w, Math.round(2 * (set.smooth * mm) ** 2));
    let length = 0;
    for (let k = 2; k < points.length; k += 2) length += Math.sqrt((points[k] - points[k - 2]) ** 2 + (points[k + 1] - points[k - 1]) ** 2);
    return { length: length / Math.max(w, h), force: length / mm * line.reduce((sum, i) => sum + marks[i], 0) / line.length, size: length / mm, points };
  }).filter(({ size }) => size >= set.speck);
  const strokes = [[LINE.ink, all.filter(s => s.size >= set.long), set.strong, set.budget], [LINE.small, all.filter(s => s.size < set.long), set.fine, set.extra]]
    .flatMap(([kind, list, least, budget]) => ranked(list, least, budget).map(({ detail, points }) => ({ detail, kind, points })));
  yield 1;
  return { w, h, strokes };
}

/** Coupe une ligne en morceaux de même valeur, avec leurs premier et dernier points ; un morceau très court suit celui d'avant. */
export function* runs(points, value, least) {
  const n = points.length / 2, values = Array.from({ length: n }, (_, k) => value(points[2 * k], points[2 * k + 1]));
  for (let k = 0, from = 0, now = values[0]; k <= n; k++) {
    if (k < n && values[k] === now) continue;
    let end = k;
    while (end < n && values[end] !== now) end++;
    // Le même morceau reprend un peu plus loin : la coupure ne compte pas.
    if (end < n && end - k < least) { k = end; continue; }
    yield { value: now, from, to: Math.min(n - 1, k) };
    from = k; now = values[k];
  }
}

/**
 * Réunit l'encrage et les limites des surfaces : une limite qui longe une ligne d'encre n'est pas tracée deux fois (ANA-21).
 * L'encre qui borde une grande masse se dessine déjà avec elle (`LINE.border`), au même détail ; les bords droits d'une photo ne
 * servent pas.
 * @param {{ w: number, h: number, strokes: { detail: number, kind: number, points: Float32Array }[] }} outline de `outlineSteps()`
 * @param {{ w: number, h: number, strokes: { detail: number, kind: number, points: Float32Array }[] }} ink de `inkSteps()`
 * @param {number} mm un millimètre de la feuille, en points de `ink`
 * @param {typeof TUNING.ink} [set]
 * @returns {{ w: number, h: number, strokes: object[], masses: object[] }} `masses` : les grandes masses entières, pour l'enveloppe
 */
export function inkOver(outline, ink, mm, set = TUNING.ink) {
  const { w, h } = ink, kx = w / outline.w, ky = h / outline.h;
  const surfaces = outline.strokes.filter(s => s.kind !== LINE.straight), masses = surfaces.filter(s => s.kind === LINE.mass);
  // Autour de chaque ligne, une bande où l'autre fait double emploi ; sa valeur est le plus petit détail qui la montre.
  const band = ({ strokes, ...size }) => drawLines({ ...size, strokes: strokes.map(s => ({ ...s, kind: s.detail })) }, w, h, 5, { pen: set.near * mm / Math.max(w, h) });
  const at = (view, sx = 1, sy = 1) => (x, y) => view[Math.min(h - 1, Math.floor(y * sy)) * w + Math.min(w - 1, Math.floor(x * sx))];
  const main = ink.strokes.filter(s => s.kind === LINE.ink), least = set.near * mm;
  const beside = at(band({ ...outline, strokes: surfaces })), strokes = ink.strokes.filter(s => s.kind === LINE.small);
  for (const { detail, points } of main) for (const run of runs(points, beside, least)) {
    strokes.push({ detail: Math.min(detail, run.value || detail), kind: run.value === 1 ? LINE.border : LINE.ink, points: points.slice(2 * run.from, 2 * run.to + 2) });
  }
  const inked = at(band({ w, h, strokes: main }), kx, ky);
  for (const { detail, kind, points } of surfaces) for (const run of runs(points, (x, y) => inked(x, y) ? 1 : 0, least / kx)) {
    const reach = Math.round(least / kx); // la limite va jusqu'à l'encre qui la remplace, sans trou entre les deux
    if (!run.value && run.to - run.from > reach) strokes.push({ detail, kind, points: points.slice(2 * Math.max(0, run.from - reach), 2 * (run.to + reach) + 2) });
  }
  // L'encre et les surfaces n'ont pas la même trame : tout revient à celle de l'encre.
  for (const s of strokes) if ([LINE.mass, LINE.surface].includes(s.kind)) s.points = s.points.map((v, k) => v * (k % 2 ? ky : kx));
  return { w, h, strokes, masses: masses.map(s => ({ ...s, points: s.points.map((v, k) => v * (k % 2 ? ky : kx)) })) };
}
