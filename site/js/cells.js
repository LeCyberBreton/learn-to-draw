// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le mode case par case (ETA-12 à ETA-16) : fonctions pures, testées sans navigateur.
 *
 * Une case agrandie est analysée de nouveau sur la photo d'origine, mais ce qui passe d'une case à l'autre vient de la page : ses
 * traits, ses grandes taches, ses repères et ses gris. Deux cases voisines se raccordent donc toujours. L'analyse de la case n'ajoute
 * que ce qui était trop petit. Une partie de la page est `{ x, y, w, h }`, de 0 à 1.
 */
import { turnFrame } from './crop.js';
import { runs } from './ink.js';
import { drawLines } from './outlines.js';
import { TUNING } from './tuning.js';

/** Ce qu'on voit des voisines de chaque côté, en part de case. */
export const AROUND = 0.18;

/** @typedef {{ c: number, r: number }} Cell la colonne et la ligne, à partir de 0 */
/** @typedef {{ x: number, y: number, w: number, h: number }} Area */

const clamp = (v, least, most) => Math.min(Math.max(v, least), most);

/** Le nom d'une case, comme « C3 » (GRI-01). */
export const cellName = ({ c, r }) => String.fromCharCode(65 + c) + (r + 1);

/** L'inverse de `cellName()`. */
export const cellFrom = name => ({ c: name.charCodeAt(0) - 65, r: Number(name.slice(1)) - 1 });

/** La case qui contient un point de la page, en parts. */
export const cellOf = ({ x, y }, cols, rows) => ({ c: clamp(Math.floor(x * cols), 0, cols - 1), r: clamp(Math.floor(y * rows), 0, rows - 1) });

/** La place exacte d'une case dans la page. */
export const cellArea = ({ c, r }, cols, rows) => ({ x: c / cols, y: r / rows, w: 1 / cols, h: 1 / rows });

/** La case et ce qu'on voit de ses voisines, sans sortir de la page. */
export function wideArea({ c, r }, cols, rows) {
  const x = Math.max(0, c - AROUND) / cols, y = Math.max(0, r - AROUND) / rows;
  return { x, y, w: Math.min(cols, c + 1 + AROUND) / cols - x, h: Math.min(rows, r + 1 + AROUND) / rows - y };
}

/** La case voisine, ou rien au bord de la grille. */
export function neighbour({ c, r }, dx, dy, cols, rows) {
  const next = { c: c + dx, r: r + dy };
  return next.c < 0 || next.r < 0 || next.c >= cols || next.r >= rows ? null : next;
}

/**
 * La prochaine case qui n'est pas faite, dans le sens de la lecture ; après la dernière, la recherche reprend au début (ETA-15).
 * @param {Cell} cell
 * @param {Set<string>} done les noms des cases faites
 * @param {string[] | null} [among] les seules cases à chercher, celles d'une zone (ZON-10)
 * @returns {Cell | null} rien si toutes les autres sont faites
 */
export function nextCell({ c, r }, cols, rows, done, among = null) {
  for (let k = 1; k < cols * rows; k++) {
    const at = (r * cols + c + k) % (cols * rows), next = { c: at % cols, r: Math.floor(at / cols) };
    if (!done.has(cellName(next)) && (among?.includes(cellName(next)) ?? true)) return next;
  }
  return null;
}

/**
 * Où se trouve une partie de la page dans la photo d'origine, avant de la tourner. La page est le milieu du cadre gardé, ajusté à
 * des cases carrées (PHO-03).
 * @param {Area} area
 * @param {{ frame: Area, size: { w: number, h: number }, turns: number }} origin le cadre et la taille de la photo, une fois tournée de
 *   `turns` quarts de tour (CAD-04)
 * @param {number} ratio la largeur de la page sur sa hauteur
 * @returns {Area} en pixels de la photo d'origine
 */
export function inPhoto(area, { frame, size, turns }, ratio) {
  const w = Math.min(frame.w, frame.h * ratio), h = Math.min(frame.h, frame.w / ratio);
  const part = { x: frame.x + (frame.w - w) / 2 + area.x * w, y: frame.y + (frame.h - h) / 2 + area.y * h, w: area.w * w, h: area.h * h };
  return turnFrame(part, size, -turns);
}

/** Une partie de la page en pixels d'une image qui en montre une autre, plus grande. */
export function inPixels(part, area, w, h) {
  const at = (v, from, size, most) => clamp(Math.round((v - from) / size * most), 0, most);
  const x = at(part.x, area.x, area.w, w), y = at(part.y, area.y, area.h, h);
  return { x, y, w: at(part.x + part.w, area.x, area.w, w) - x, h: at(part.y + part.h, area.y, area.h, h) - y };
}

// ---------- Ce qui vient de la page ----------

/**
 * Les traits de la page qui passent dans une partie, ramenés à elle : ses points vont de 0 à 1.
 * @param {{ w: number, h: number, strokes: { detail: number, kind: number, points: Float32Array }[] }} outline
 * @param {Area} area
 */
export function cropOutline({ w, h, strokes }, area) {
  const moved = strokes.map(s => ({ ...s, points: s.points.map((v, k) => k % 2 ? (v / h - area.y) / area.h : (v / w - area.x) / area.w) }));
  const inside = points => {
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (let k = 0; k < points.length; k += 2) {
      left = Math.min(left, points[k]); right = Math.max(right, points[k]);
      top = Math.min(top, points[k + 1]); bottom = Math.max(bottom, points[k + 1]);
    }
    return left < 1 && right > 0 && top < 1 && bottom > 0;
  };
  return { w: 1, h: 1, strokes: moved.filter(s => inside(s.points)) };
}

/** Le même trait, avec un point au moins tous les pixels. */
function dense(points) {
  const out = [points[0], points[1]];
  for (let k = 2; k < points.length; k += 2) {
    const x = points[k - 2], y = points[k - 1], dx = points[k] - x, dy = points[k + 1] - y, count = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    for (let n = 1; n <= count; n++) out.push(x + dx * n / count, y + dy * n / count);
  }
  return Float32Array.from(out);
}

/**
 * Ajoute aux traits de la page ceux que seule la case agrandie montre (ETA-16). Un trait déjà sur la page n'est pas tracé deux fois.
 * @param {{ w: 1, h: 1, strokes: object[] }} outline de `cropOutline()`
 * @param {{ w: number, h: number, strokes: object[] }} found les traits de la case, sur sa trame
 * @param {number} mm un millimètre de la feuille, en part de la largeur
 * @param {number} kind le rang des nouveaux traits, une valeur de `LINE`
 */
export function addNear(outline, found, mm, kind, { close: set } = TUNING) {
  const { w, h } = found, size = mm * w, least = set.least * size;
  // Autour des traits de la page, une bande dont la valeur est le plus petit détail qui les montre.
  const band = drawLines({ ...outline, strokes: outline.strokes.map(s => ({ ...s, kind: s.detail })) }, w, h, 5, { pen: set.apart * size / Math.max(w, h) });
  const strokes = [...outline.strokes];
  for (const { detail, points } of found.strokes) {
    const line = dense(points);
    const known = (x, y) => {
      const shown = band[clamp(Math.floor(y), 0, h - 1) * w + clamp(Math.floor(x), 0, w - 1)];
      return shown && shown <= detail ? 1 : 0;
    };
    for (const { value, from, to } of runs(line, known, Math.ceil(least / 2))) {
      if (value) continue;
      const piece = line.slice(2 * from, 2 * to + 2);
      let length = 0;
      for (let k = 2; k < piece.length; k += 2) length += Math.hypot(piece[k] - piece[k - 2], piece[k + 1] - piece[k - 1]);
      if (length >= least) strokes.push({ detail, kind, points: piece.map((v, k) => v / (k % 2 ? h : w)) });
    }
  }
  return { ...outline, strokes };
}

/** Des repères de la page, en pixels de la partie agrandie : les mêmes points, avec les mêmes numéros. */
function moveGuides({ points, ends, dots }, page, area, w, h) {
  const move = list => list?.map((v, k) => k % 2 ? (v / page.h - area.y) / area.h * h : (v / page.w - area.x) / area.w * w);
  return { points: move(points), ends, dots: move(dots) };
}

/**
 * Agrandit une vue de la page dont chaque pixel est un numéro : chaque point prend celui qui pèse le plus parmi les quatre pixels
 * voisins, sans marches d'escalier ni valeur inventée.
 * @param {Uint8Array} zones
 * @param {{ w: number, h: number }} page
 * @param {Area} area
 * @returns {Generator<void, Uint8Array>}
 */
export function* enlargeSteps(zones, page, area, w, h) {
  const out = new Uint8Array(w * h);
  const line = (count, from, size, most) => Array.from({ length: count }, (_, k) => {
    const at = clamp((from + (k + 0.5) / count * size) * most - 0.5, 0, most - 1), low = Math.floor(at);
    return [low, Math.min(most - 1, low + 1), at - low];
  });
  const across = line(w, area.x, area.w, page.w), down = line(h, area.y, area.h, page.h);
  for (let y = 0, i = 0; y < h; y++) {
    if (y % 24 === 0) yield;
    const [top, bottom, v] = down[y];
    for (let x = 0; x < w; x++, i++) {
      const [left, right, u] = across[x];
      const a = zones[top * page.w + left], b = zones[top * page.w + right], c = zones[bottom * page.w + left], d = zones[bottom * page.w + right];
      if (a === b && a === c && a === d) { out[i] = a; continue; }
      const all = [[a, (1 - u) * (1 - v)], [b, u * (1 - v)], [c, (1 - u) * v], [d, u * v]];
      let most = -1;
      for (const [zone] of all) {
        const weight = all.reduce((sum, [other, share]) => other === zone ? sum + share : sum, 0);
        if (weight > most + 1e-9) { most = weight; out[i] = zone; }
      }
    }
  }
  return out;
}

/** Les vues de `VIEWS` que la case agrandie recalcule, à demander à sa propre analyse. Les autres viennent de la page. */
export const closeViews = ({ id }, needs) => needs.filter(name => ['lines', 'target'].includes(name) ||
  (name === 'layers' && ['affiner', 'petits', 'textures', 'fondre', 'modeler', 'taches', 'details', 'accents'].includes(id)));

/**
 * Réunit les vues d'une case, pour `paintSteps()` : celles de sa propre analyse, et celles de la page, agrandies.
 * @param {{ id: string, tone?: number }} sub
 * @param {object} fromPage les vues de `VIEWS` pour cette sous-étape, dans la page
 * @param {object} fromCell celles de `closeViews()`
 * @param {{ w: number, h: number }} page
 * @param {Area} area
 */
export function* cellViewSteps(sub, fromPage, fromCell, page, area, w, h) {
  const { forms, guides, layers } = fromPage, enlarge = zones => enlargeSteps(zones, page, area, w, h), found = { ...fromCell };
  if (forms) found.forms = yield* enlarge(forms);
  if (guides) found.guides = moveGuides(guides, page, area, w, h);
  if (layers) {
    found.layers = { ...fromCell.layers };
    if (sub.id === 'carte') Object.assign(found.layers, moveGuides(layers, page, area, w, h));
    if (sub.tone) found.layers.coarse = yield* enlarge(layers.coarse);
    if (layers.dark) found.layers.dark = yield* enlarge(layers.dark);
  }
  return found;
}

// ---------- Les points de passage (ETA-13) ----------

/** En dessous de cet écart, deux passages n'en font qu'un ; au-delà de cette longueur, un trait longe la grille. En mm. */
const SAME = 2.5, ALONG = 5;

/**
 * Les endroits où les traits coupent chaque ligne de la grille. Ils se cherchent une fois par ligne, sur la page : les deux cases qui
 * la partagent ont donc les mêmes.
 * @param {ArrayLike<number>} view une vue de la page : les traits, ou les grandes formes
 * @param {((rank: number) => boolean) | null} isLine les traits qui comptent ; `null` : la vue a des zones, dont on cherche les limites
 * @param {{ w: number, h: number, cols: number, rows: number, mm: number }} page
 * @returns {{ down: number[][], across: number[][] }} pour chaque ligne verticale, puis horizontale : la place des passages, de 0 à 1
 */
export function crossings(view, isLine, { w, h, cols, rows, mm }) {
  const find = (count, at) => {
    const marks = [], out = [];
    if (!isLine) for (let k = 1; k < count; k++) { if (view[at(k)] !== view[at(k - 1)]) marks.push(k); }
    else for (let k = 0, from = -1; k <= count; k++) {
      const on = k < count && isLine(view[at(k)]);
      if (on && from < 0) from = k;
      if (on || from < 0) continue;
      // Un trait qui longe la ligne se marque à ses deux bouts.
      if (k - from > ALONG * mm) marks.push(from, k); else marks.push((from + k) / 2);
      from = -1;
    }
    for (const mark of marks) if (!out.length || mark - out.at(-1) >= SAME * mm) out.push(mark);
    return out.map(mark => mark / count);
  };
  return {
    down: Array.from({ length: cols + 1 }, (_, i) => { const x = Math.min(w - 1, Math.round(i * w / cols)); return find(h, k => k * w + x); }),
    across: Array.from({ length: rows + 1 }, (_, j) => { const y = Math.min(h - 1, Math.round(j * h / rows)); return find(w, k => y * w + k); })
  };
}

/**
 * Les points de passage d'une case, sur ses quatre bords.
 * @param {{ down: number[][], across: number[][] }} lines de `crossings()`
 * @returns {{ x: number, y: number }[]} en parts de la page
 */
export function passages({ down, across }, { c, r }, cols, rows) {
  const within = (list, k, count) => list.filter(at => at >= k / count && at <= (k + 1) / count);
  return [
    ...[c, c + 1].flatMap(i => within(down[i], r, rows).map(y => ({ x: i / cols, y }))),
    ...[r, r + 1].flatMap(j => within(across[j], c, cols).map(x => ({ x, y: j / rows })))
  ];
}
