// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les traits à dessiner, sans IA : les limites des surfaces, trouvées par la couleur et la texture (ANA-12), classées
 * de la plus marquée à la moins marquée (ANA-13), les bords droits (ANA-18), et le retrait des traits inutiles (ANA-21).
 * Fonctions pures sur des tableaux, testables sans navigateur. Tout se calcule sur une image réduite, la trame ; seuls les
 * traits retenus sont dessinés à la taille de l'image de travail.
 */
import { part, quantile } from './image.js';
import { TUNING } from './tuning.js';

/**
 * Ce que vaut un pixel de la vue des traits : 0 pour rien, sinon le rang du trait. Pour une photo : grande masse, surface voisine
 * ou bord droit ; `near` : trouvé dans une case agrandie seulement (ETA-16). Pour un dessin, à la place des bords droits : l'encre qui borde une grande masse, le reste de l'encrage, puis ses petits traits.
 */
export const LINE = { mass: 1, surface: 2, straight: 3, border: 4, ink: 5, small: 6, near: 7 };

/** Le nombre de mesures par point : rouge, vert, bleu, et la texture. */
const CHANNELS = 4;

/**
 * Réduit l'image à la taille de la trame : la moyenne des pixels que chaque point remplace. Une image terne est étirée
 * autant que ses gris (ANA-09), et un pixel transparent compte comme blanc.
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image
 * @param {typeof TUNING} [tuning]
 * @param {{ from: number, gain: number }} [fixed] l'étirement de la page, pour une case agrandie (ETA-16)
 * @returns {{ w: number, h: number, colors: Uint8ClampedArray, from: number, gain: number }} rouge, vert et bleu de chaque point, à la
 *   suite ; `from` et `gain` : l'étirement
 */
export function shrinkColors({ w, h, rgba }, { lines, greys } = TUNING, fixed = null) {
  const scale = Math.min(1, lines.grid / Math.max(w, h)), gw = Math.max(1, Math.round(w * scale)), gh = Math.max(1, Math.round(h * scale));
  const means = new Float32Array(gw * gh * 3), luma = new Float32Array(gw * gh);
  for (let y = 0, k = 0; y < gh; y++) for (let x = 0; x < gw; x++, k++) {
    const x0 = Math.floor(x * w / gw), x1 = Math.floor((x + 1) * w / gw), y0 = Math.floor(y * h / gh), y1 = Math.floor((y + 1) * h / gh);
    let r = 0, g = 0, b = 0;
    for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) {
      const j = (v * w + u) * 4, a = rgba[j + 3] / 255, white = 255 * (1 - a);
      r += rgba[j] * a + white; g += rgba[j + 1] * a + white; b += rgba[j + 2] * a + white;
    }
    const n = (x1 - x0) * (y1 - y0);
    means[3 * k] = r / n; means[3 * k + 1] = g / n; means[3 * k + 2] = b / n;
    luma[k] = (r + g + b) / n / 3;
  }
  const low = quantile(luma, greys.low), range = quantile(luma, greys.high) - low;
  const wanted = range < greys.range ? 1 : Math.min(lines.gain, Math.max(1, 255 / range));
  const { gain, from } = fixed ?? { gain: wanted, from: wanted > 1 ? low : 0 };
  return { w: gw, h: gh, from, gain, colors: Uint8ClampedArray.from(means, v => (v - from) * gain) };
}

/**
 * La médiane de chaque voisinage carré : elle efface ce qui est plus fin que son rayon (lignes de texte, feuilles, encre) et
 * laisse les bords à leur place.
 * @param {Uint8ClampedArray} a - plusieurs mesures par point, à la suite
 * @param {number} w
 * @param {number} h
 * @param {number} r - rayon, en points
 * @param {number} count - le nombre de mesures par point
 * @returns {Generator<number, Uint8ClampedArray>}
 */
export function* medianSteps(a, w, h, r, count) {
  const out = new Uint8ClampedArray(a.length), hist = new Uint16Array(256), half = ((2 * r + 1) ** 2 + 1) / 2;
  const column = Int32Array.from({ length: w + 2 * r + 1 }, (_, x) => Math.min(w - 1, Math.max(0, x - r)) * count);
  for (let c = 0; c < count; c++) for (let y = 0; y < h; y++) {
    const rows = Array.from({ length: 2 * r + 1 }, (_, k) => Math.min(h - 1, Math.max(0, y + k - r)) * w * count + c);
    hist.fill(0);
    let middle = 0, below = 0; // `below` : combien de valeurs sont plus petites que `middle`
    for (const row of rows) for (let k = 0; k <= 2 * r; k++) hist[a[row + column[k]]]++;
    for (let x = 0; x < w; x++) {
      while (below + hist[middle] < half) below += hist[middle++];
      while (below >= half) below -= hist[--middle];
      out[(y * w + x) * count + c] = middle;
      for (const row of rows) {
        const old = a[row + column[x]], next = a[row + column[x + 2 * r + 1]];
        hist[old]--; hist[next]++;
        if (old < middle) below--;
        if (next < middle) below++;
      }
    }
    if (y % 64 === 63) yield (c + y / h) / count;
  }
  return out;
}

/**
 * Coupe la trame en petits bassins (ligne de partage des eaux) : chacun part d'un endroit uni, et leurs limites suivent les
 * lignes où les mesures changent le plus.
 * @param {Uint8Array} slope - la pente de chaque point, de 0 à 255
 * @param {number} w
 * @param {number} h
 * @returns {{ label: Int32Array, count: number }}
 */
export function basins(slope, w, h) {
  const n = slope.length, label = new Int32Array(n).fill(-1), queue = new Int32Array(n), next = new Int32Array(n);
  const near = (i, visit) => {
    const x = i % w;
    if (x > 0) visit(i - 1);
    if (x < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i + w < n) visit(i + w);
  };
  // Une liste d'attente par pente, dans l'ordre d'arrivée : la moins raide passe d'abord.
  const first = new Int32Array(256).fill(-1), last = new Int32Array(256).fill(-1);
  const wait = (i, level) => {
    next[i] = -1;
    if (first[level] < 0) first[level] = i; else next[last[level]] = i;
    last[level] = i;
  };
  const seen = new Uint8Array(n);
  let count = 0;
  for (let s = 0; s < n; s++) {
    if (seen[s]) continue;
    let size = 1, lowest = true;
    queue[0] = s; seen[s] = 1;
    for (let at = 0; at < size; at++) near(queue[at], j => {
      if (slope[j] < slope[s]) lowest = false;
      else if (slope[j] === slope[s] && !seen[j]) { seen[j] = 1; queue[size++] = j; }
    });
    if (!lowest) continue;
    for (let at = 0; at < size; at++) { label[queue[at]] = count; wait(queue[at], slope[s]); }
    count++;
  }
  for (let level = 0; level < 256;) {
    const i = first[level];
    if (i < 0) { level++; continue; }
    first[level] = next[i];
    near(i, j => {
      if (label[j] >= 0) return;
      label[j] = label[i];
      wait(j, Math.max(level, slope[j]));
    });
  }
  return { label, count };
}

/** Une file où la plus petite clé sort d'abord ; à égalité, la plus ancienne : l'ordre ne dépend que de l'image (ANA-04). */
function priorityQueue() {
  const heap = [];
  let order = 0;
  const before = (a, b) => a.key < b.key || (a.key === b.key && a.order < b.order);
  return {
    push(key, a, b, stamp) {
      const item = { key, a, b, stamp, order: order++ };
      let i = heap.length;
      while (i) {
        const up = (i - 1) >> 1;
        if (!before(item, heap[up])) break;
        heap[i] = heap[up]; i = up;
      }
      heap[i] = item;
    },
    pop() {
      const top = heap[0], item = heap.pop();
      if (!heap.length) return top;
      for (let i = 0; ;) {
        let down = 2 * i + 1;
        if (down + 1 < heap.length && before(heap[down + 1], heap[down])) down++;
        if (down >= heap.length || !before(heap[down], item)) { heap[i] = item; return top; }
        heap[i] = heap[down]; i = down;
      }
    }
  };
}

/**
 * Réunit les bassins deux à deux, en commençant par la limite la moins marquée. Chaque limite garde la force à laquelle elle
 * a disparu : celles qui restent à une force donnée entourent toujours des surfaces entières (ANA-13).
 * @param {{ label: Int32Array, count: number }} cut
 * @param {Uint8ClampedArray} soft - les mesures de chaque point
 * @param {Uint8ClampedArray} rough - ce que la médiane a effacé en chaque point : la texture
 * @param {number} w
 * @param {number} h
 * @param {number} mm - un millimètre de la feuille, en points
 * @param {typeof TUNING.lines} set
 * @returns {Generator<number, (a: number, b: number) => number>} la force de la limite entre deux bassins
 */
function* mergeSteps({ label, count }, soft, rough, w, h, mm, set) {
  const area = new Float64Array(count), rim = new Float64Array(count), grain = new Float64Array(count), total = new Float64Array(count * CHANNELS);
  const links = Array.from({ length: count }, () => new Map());
  for (let i = 0; i < label.length; i++) {
    area[label[i]]++; grain[label[i]] += rough[i];
    for (let c = 0; c < CHANNELS; c++) total[label[i] * CHANNELS + c] += soft[i * CHANNELS + c];
  }

  // Ce qui sépare deux surfaces, mesuré un peu avant et un peu après chaque côté de pixel de leur limite.
  const reach = Math.max(1, Math.round(set.reach * mm));
  const side = (i, j, step, room, left) => {
    const a = label[i], b = label[j];
    rim[a]++; rim[b]++;
    let link = links[a].get(b);
    if (!link) {
      link = { a, sides: 0, jump: 0, sum: new Float64Array(CHANNELS), stamp: 0 };
      links[a].set(b, link); links[b].set(a, link);
    }
    const p = (i - Math.min(reach - 1, left) * step) * CHANNELS, q = (j + Math.min(reach - 1, room) * step) * CHANNELS, sign = link.a === a ? 1 : -1;
    let all = 0;
    for (let c = 0; c < CHANNELS; c++) {
      const d = soft[q + c] - soft[p + c];
      link.sum[c] += sign * d;
      all += d * d;
    }
    link.jump += Math.sqrt(all / 3);
    link.sides++;
  };
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    if (x + 1 < w && label[i] !== label[i + 1]) side(i, i + 1, 1, w - 2 - x, x);
    if (y + 1 < h && label[i] !== label[i + w]) side(i, i + w, w, h - 2 - y, y);
  }

  const wide = set.wide * mm * set.wide * mm, narrow = set.apart * mm, full = set.full * mm;
  const force = (a, b, link) => {
    let all = 0, apart = 0;
    for (let c = 0; c < CHANNELS; c++) { all += link.sum[c] ** 2; apart += (total[a * CHANNELS + c] / area[a] - total[b * CHANNELS + c] / area[b]) ** 2; }
    const steady = Math.sqrt(all / 3) / link.sides; // l'écart de même sens tout le long : il ne vient pas de la texture
    const texture = (grain[a] / area[a] + grain[b] / area[b]) / 2;
    const edge = Math.max(steady, link.jump / link.sides - set.texture * texture);
    // Les couleurs moyennes comptent aussi : un passage flou dans une limite ne réunit pas deux surfaces différentes. Mais
    // un dégradé, sans bord nulle part, n'est pas coupé.
    const both = Math.min(grain[a] / area[a], grain[b] / area[b]); // entre deux surfaces de même texture, un écart se voit moins
    const contrast = Math.max(0, Math.min(set.blurred * edge, (edge + Math.sqrt(apart / 3)) / 2) - set.masked * both);
    // Une surface plus fine que l'écart entre deux traits ne se dessine pas : elle rejoint d'abord sa voisine la plus semblable.
    if (Math.min(area[a] / rim[a], area[b] / rim[b]) * 2 < narrow) return contrast / 1000;
    // Une petite surface compte moins, et une surface découpée comme un feuillage encore moins.
    const small = area[a] < area[b] ? a : b, thick = 2 * area[small] / rim[small];
    return contrast * Math.min(1, area[small] / wide) ** set.size * Math.min(1, thick / full) ** set.ragged;
  };

  const queue = priorityQueue();
  for (let a = 0; a < count; a++) for (const [b, link] of links[a]) if (a < b) queue.push(force(a, b, link), a, b, 0);
  yield 0.4;

  // L'arbre des réunions : chaque nœud garde la force de sa réunion, qui ne baisse jamais en montant.
  const up = new Int32Array(2 * count).fill(-1), height = new Float64Array(2 * count), node = Int32Array.from({ length: count }, (_, k) => k);
  let left = count - 1, made = count, most = 0;
  for (; left > 0;) {
    const item = queue.pop(), link = links[item.a].get(item.b);
    if (!link || link.stamp !== item.stamp) continue;
    // Les deux surfaces ont pu grandir depuis : si la limite est devenue plus forte, elle attend son tour.
    const key = force(item.a, item.b, link);
    if (key > item.key) { queue.push(key, item.a, item.b, ++link.stamp); continue; }
    const [keep, gone] = links[item.a].size >= links[item.b].size ? [item.a, item.b] : [item.b, item.a];
    if (key > most) most = key;
    up[node[keep]] = up[node[gone]] = made; height[made] = most; node[keep] = made++;
    area[keep] += area[gone]; grain[keep] += grain[gone]; rim[keep] += rim[gone] - 2 * link.sides;
    for (let c = 0; c < CHANNELS; c++) total[keep * CHANNELS + c] += total[gone * CHANNELS + c];
    links[keep].delete(gone); links[gone].delete(keep);
    for (const [c, old] of links[gone]) {
      links[c].delete(gone);
      if (old.a === gone) old.a = keep;
      const same = links[keep].get(c) ?? old;
      if (same === old) { links[keep].set(c, old); links[c].set(keep, old); } else {
        const sign = same.a === old.a ? 1 : -1;
        for (let k = 0; k < CHANNELS; k++) same.sum[k] += sign * old.sum[k];
        same.jump += old.jump; same.sides += old.sides;
      }
      queue.push(force(keep, c, same), keep, c, ++same.stamp);
    }
    links[gone].clear();
    if (--left % 512 === 0) yield 1 - 0.6 * left / count;
  }
  return (a, b) => {
    while (a !== b) if (a < b) a = up[a]; else b = up[b]; // un nœud est toujours créé après ceux qu'il réunit
    return height[a];
  };
}

/**
 * Suit les limites entre les surfaces, d'un croisement à l'autre.
 * @param {(i: number, j: number) => number} force - la force de la limite entre deux points voisins, 0 s'il n'y en a pas
 * @returns {{ force: number, path: number[] }[]} les coins de pixel de chaque limite, à la suite
 */
export function trace(force, w, h) {
  const W = w + 1, corners = W * (h + 1), across = new Float64Array(corners), down = new Float64Array(corners);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, c = y * W + x;
    if (y + 1 < h) across[c + W] = force(i, i + w); // du coin (x, y + 1) au coin (x + 1, y + 1)
    if (x + 1 < w) down[c + 1] = force(i, i + 1);   // du coin (x + 1, y) au coin (x + 1, y + 1)
  }
  /** Les côtés qui partent d'un coin : à droite, en bas, à gauche, en haut. */
  const sides = c => [[across, c, c + 1], [down, c, c + W], [across, c - 1, c - 1], [down, c - W, c - W]].filter(([a, k]) => k >= 0 && a[k] > 0);
  const paths = [];
  const follow = (from, [list, k, to]) => {
    const strength = list[k], path = [from];
    for (; ;) {
      list[k] = -list[k]; // déjà suivi
      path.push(to);
      if (joints[to]) break;
      const [next] = sides(to);
      if (!next) break; // une boucle refermée
      [list, k, to] = next;
    }
    paths.push({ force: strength, path });
  };
  const joints = new Uint8Array(corners), crossed = [];
  for (let c = 0; c < corners; c++) {
    const n = (across[c] > 0) + (down[c] > 0) + (across[c - 1] > 0) + (down[c - W] > 0);
    if (n) crossed.push(c);
    if (n && n !== 2) joints[c] = 1;
  }
  // Deux limites de force différente se rejoignent toujours à un croisement : la force est la même tout le long.
  for (const c of crossed) if (joints[c]) for (const side of sides(c)) if (side[0][side[1]] > 0) follow(c, side);
  for (const c of crossed) for (let side; (side = sides(c)[0]);) follow(c, side);
  return paths;
}

/**
 * Lisse les dentelures : chaque point va vers le milieu de ses voisins. À un croisement, seules comptent les deux limites
 * qui se prolongent le mieux : celle qui bute contre elles ne les déforme pas.
 * @returns {{ points: Float32Array, arcs: { force: number, path: Int32Array }[], pairs: (number[] | null)[] }} les points,
 *   les limites, et les deux voisins de chaque point
 */
export function smoothArcs(paths, W, passes) {
  const index = new Map(), xy = [], best = [];
  const at = c => {
    if (!index.has(c)) { index.set(c, best.length); xy.push(c % W, Math.floor(c / W)); best.push([]); }
    return index.get(c);
  };
  const arcs = paths.map(({ force, path }) => ({ force, path: Int32Array.from(path, at) }));
  for (const { path } of arcs) {
    // Le voisin d'un point, et un point un peu plus loin sur le même chemin : il donne la direction.
    const join = (k, step) => best[path[k]].push([path[k + step], path[Math.max(0, Math.min(path.length - 1, k + 6 * step))]]);
    for (let k = 1; k < path.length; k++) { join(k - 1, 1); join(k, -1); }
  }
  const pairs = best.map((list, i) => {
    if (list.length < 3) return list.length < 2 ? null : [list[0][0], list[1][0]];
    const toward = list.map(([, far]) => {
      const x = xy[2 * far] - xy[2 * i], y = xy[2 * far + 1] - xy[2 * i + 1], size = Math.sqrt(x * x + y * y) || 1;
      return [x / size, y / size];
    });
    let pair = null, least = Infinity;
    for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
      const turn = toward[a][0] * toward[b][0] + toward[a][1] * toward[b][1];
      if (turn < least) { least = turn; pair = [list[a][0], list[b][0]]; }
    }
    return pair;
  });
  let points = Float32Array.from(xy);
  for (let pass = 0; pass < passes; pass++) points = settlePoints(points, pairs);
  return { points, arcs, pairs };
}

function settlePoints(points, pairs, fixed) {
  const out = points.slice();
  for (let i = 0; i < pairs.length; i++) {
    if (!pairs[i] || fixed?.[i]) continue; // un bout de trait, au bord de l'image, ne bouge pas
    const [a, b] = pairs[i];
    for (const c of [0, 1]) out[2 * i + c] = (2 * points[2 * i + c] + points[2 * a + c] + points[2 * b + c]) / 4;
  }
  return out;
}

/**
 * Les bords longs et droits (ANA-18) : des points voisins dont la pente a la même direction, réunis en segments.
 * @param {Uint8ClampedArray} colors - rouge, vert et bleu de chaque point
 * @param {Uint8ClampedArray} texture - la texture autour de chaque point : un bord doit la dépasser
 * @param {number} w
 * @param {number} h
 * @param {number} mm - un millimètre de la feuille, en points
 * @param {typeof TUNING.lines} [set]
 * @returns {{ x: number, y: number, dx: number, dy: number, half: number, force: number }[]} le milieu, la direction et la
 *   demi-longueur de chaque segment, du plus marqué au moins marqué
 */
export function straightEdges(colors, texture, w, h, mm, set = TUNING.lines) {
  const n = w * h, gx = new Float32Array(n), gy = new Float32Array(n), size = new Float32Array(n);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    // La couleur qui change le plus donne la direction : deux couleurs de même clarté ont donc un bord aussi.
    for (let c = 0; c < 3; c++) {
      const at = (dx, dy) => colors[(i + dy * w + dx) * 3 + c];
      const u = (at(1, -1) + 2 * at(1, 0) + at(1, 1) - at(-1, -1) - 2 * at(-1, 0) - at(-1, 1)) / 8;
      const v = (at(-1, 1) + 2 * at(0, 1) + at(1, 1) - at(-1, -1) - 2 * at(0, -1) - at(1, -1)) / 8;
      const s = Math.sqrt(u * u + v * v);
      if (s >= set.slope + set.above * texture[i] && s > size[i]) { size[i] = s; gx[i] = u / s; gy[i] = v / s; }
    }
  }
  const order = [];
  for (let i = 0; i < n; i++) if (size[i]) order.push(i);
  order.sort((a, b) => size[b] - size[a] || a - b);
  const used = new Uint8Array(n), found = [], least = set.straight * mm;
  for (const s of order) {
    if (used[s]) continue;
    const group = [s];
    let sx = gx[s], sy = gy[s];
    used[s] = 1;
    for (let at = 0; at < group.length; at++) for (const o of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) {
      const j = group[at] + o; // jamais hors de l'image : le bord n'a pas de pente
      if (used[j] || !size[j] || gx[j] * sx + gy[j] * sy < set.aligned * Math.sqrt(sx * sx + sy * sy)) continue;
      used[j] = 1; group.push(j); sx += gx[j]; sy += gy[j];
    }
    if (group.length < least) continue;
    const segment = fit(group, size, w, least, set);
    if (segment) found.push(segment);
  }
  return found.sort((a, b) => b.force - a.force);
}

/** Le segment qui suit un groupe de points, ou rien s'il est trop court, trop large ou courbe. */
function fit(group, size, w, least, set) {
  let sum = 0, x = 0, y = 0, xx = 0, xy = 0, yy = 0;
  for (const i of group) { const s = size[i]; sum += s; x += s * (i % w); y += s * Math.floor(i / w); }
  x /= sum; y /= sum;
  for (const i of group) { const s = size[i], u = i % w - x, v = Math.floor(i / w) - y; xx += s * u * u; xy += s * u * v; yy += s * v * v; }
  // L'axe le plus long du groupe.
  const gap = Math.sqrt((xx - yy) ** 2 + 4 * xy * xy), long = (xx + yy + gap) / 2, short = (xx + yy - gap) / 2;
  let dx = long - yy, dy = xy;
  if (xx < yy) { dx = xy; dy = long - xx; }
  const norm = Math.sqrt(dx * dx + dy * dy);
  if (!norm) return null;
  dx /= norm; dy /= norm;
  let low = Infinity, high = -Infinity;
  for (const i of group) { const t = (i % w - x) * dx + (Math.floor(i / w) - y) * dy; low = Math.min(low, t); high = Math.max(high, t); }
  const length = high - low;
  if (length < least || Math.sqrt(short / sum) > set.width) return null;
  // Sur une courbe, le milieu s'écarte de la droite qui passe par les bouts.
  let mid = 0, midSum = 0, ends = 0, endSum = 0;
  for (const i of group) {
    const u = i % w - x, v = Math.floor(i / w) - y, t = (u * dx + v * dy - low) / length, off = v * dx - u * dy, s = size[i];
    if (t > 1 / 3 && t < 2 / 3) { mid += s * off; midSum += s; } else { ends += s * off; endSum += s; }
  }
  if (!midSum || !endSum || Math.abs(mid / midSum - ends / endSum) > set.bend + set.sway * length) return null;
  const middle = (low + high) / 2;
  return { x: x + middle * dx + 0.5, y: y + middle * dy + 0.5, dx, dy, half: length / 2, force: length * sum / group.length };
}

/** La position d'un point le long d'un segment et sa distance au segment ; rien s'il est trop loin. */
function beside({ x, y, dx, dy, half }, px, py, apart) {
  const u = px - x, v = py - y, along = u * dx + v * dy, off = v * dx - u * dy;
  return Math.abs(off) <= apart && Math.abs(along) <= half ? { along, off } : null;
}

/** Les morceaux d'un segment assez longs, une fois retiré ce qui est déjà tracé tout près. */
function remains(segment, taken, least) {
  const steps = Math.floor(2 * segment.half), out = [];
  for (let k = 0, from = -1; k <= steps + 1; k++) {
    const free = k <= steps && !taken(k - segment.half);
    if (free && from < 0) from = k;
    if (free || from < 0) continue;
    const length = k - 1 - from, middle = (from + k - 1) / 2 - segment.half;
    if (length >= least) out.push({ ...segment, x: segment.x + middle * segment.dx, y: segment.y + middle * segment.dy, half: length / 2 });
    from = -1;
  }
  return out;
}

/** Ne garde qu'un trait quand deux bords droits se suivent à moins de `apart` (ANA-21) : le plus marqué. */
export function singleEdges(segments, apart, least, aligned) {
  const kept = [];
  for (const segment of segments) {
    const near = kept.filter(k => Math.abs(k.dx * segment.dx + k.dy * segment.dy) > aligned);
    kept.push(...remains(segment, t => near.some(k => beside(k, segment.x + t * segment.dx, segment.y + t * segment.dy, apart)), least));
  }
  return kept;
}

/** Pose sur un bord droit les limites qui le suivent de près (ANA-18), puis rend les bords droits sans limite. */
function straighten(net, segments, apart, snap, least, set) {
  const { points, arcs, pairs } = net, fixed = new Uint8Array(pairs.length), moved = points.slice(), on = segments.map(() => []);
  for (const { path } of arcs) for (let k = 0; k < path.length; k++) {
    const i = path[k], a = path[Math.max(0, k - 3)], b = path[Math.min(path.length - 1, k + 3)];
    const tx = points[2 * b] - points[2 * a], ty = points[2 * b + 1] - points[2 * a + 1], norm = Math.sqrt(tx * tx + ty * ty);
    let closest = null, off = Infinity;
    segments.forEach((s, n) => {
      if (Math.abs(tx * s.dx + ty * s.dy) < set.aligned * norm) return;
      const place = beside(s, points[2 * i], points[2 * i + 1], apart);
      if (!place) return;
      on[n].push(place.along);
      if (Math.abs(place.off) < Math.abs(off)) { off = place.off; closest = s; }
    });
    if (!closest || !pairs[i] || Math.abs(off) > snap) continue; // un contour qui s'écarte du bord droit garde sa forme
    fixed[i] = 1;
    moved[2 * i] = points[2 * i] + off * closest.dy;
    moved[2 * i + 1] = points[2 * i + 1] - off * closest.dx;
  }
  net.points = moved;
  for (let pass = 0; pass < set.join; pass++) net.points = settlePoints(net.points, pairs, fixed);
  return segments.flatMap((s, n) => remains(s, t => on[n].some(along => Math.abs(along - t) <= apart), least));
}

/**
 * Tous les traits d'une image, avec leur force : un trait n'est montré qu'à partir d'un certain détail (ANA-13).
 * @param {{ w: number, h: number, colors: Uint8ClampedArray }} grid - l'image réduite par `shrinkColors()`
 * @param {number} mm - un millimètre de la feuille, en points de la trame
 * @param {typeof TUNING.lines} [set]
 * @returns {Generator<number, { w: number, h: number, strokes: { detail: number, kind: number, points: Float32Array }[] }>}
 *   `detail` : le plus petit détail qui montre le trait ; `points` : ses x et y, à la suite
 */
export function* outlineSteps({ w, h, colors }, mm, set = TUNING.lines) {
  const strokes = [], n = w * h;
  if (w < 3 || h < 3) return { w, h, strokes };
  const flat = yield* part(medianSteps(colors, w, h, Math.max(1, Math.round(set.median * mm)), 3), 0, 0.45);

  // La texture : ce que la médiane a effacé, étalé sur son voisinage. Un feuillage et un mur de même couleur diffèrent par elle.
  const rough = new Uint8ClampedArray(n);
  for (let i = 0; i < n; i++) {
    const j = 3 * i;
    rough[i] = (Math.abs(colors[j] - flat[j]) + Math.abs(colors[j + 1] - flat[j + 1]) + Math.abs(colors[j + 2] - flat[j + 2])) / 3;
  }
  const spread = yield* part(medianSteps(rough, w, h, Math.max(1, Math.round(set.spread * mm)), 1), 0.45, 0.15);
  const soft = new Uint8ClampedArray(n * CHANNELS), slope = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) soft[i * CHANNELS + c] = flat[3 * i + c];
    soft[i * CHANNELS + 3] = spread[i] * set.grain;
  }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const l = x ? i - 1 : i, r = x + 1 < w ? i + 1 : i, t = y ? i - w : i, b = y + 1 < h ? i + w : i;
    let all = 0;
    for (let c = 0; c < CHANNELS; c++) all += (soft[r * CHANNELS + c] - soft[l * CHANNELS + c]) ** 2 + (soft[b * CHANNELS + c] - soft[t * CHANNELS + c]) ** 2;
    slope[i] = Math.min(255, Math.sqrt(all / 3));
  }
  const cut = basins(slope, w, h);
  yield 0.65;
  const height = yield* part(mergeSteps(cut, soft, spread, w, h, mm, set), 0.65, 0.2);

  const { label } = cut, faintest = set.visible[4];
  const paths = trace((i, j) => {
    if (label[i] === label[j]) return 0;
    const force = height(label[i], label[j]);
    return force < faintest ? 0 : force;
  }, w, h);
  yield 0.88;
  const net = smoothArcs(paths, w + 1, Math.round(2 * (set.smooth * mm) ** 2)); // chaque passage ajoute une demi-variance
  const apart = set.apart * mm, least = set.straight * mm;
  const edges = singleEdges(straightEdges(colors, spread, w, h, mm, set), apart, least, set.aligned);
  yield 0.95;
  const alone = straighten(net, edges, apart, set.snap * mm, least, set);

  const side = Math.max(w, h);
  // Un chemin lissé est plus court que ses côtés de pixel : sa longueur se mesure sur ses points.
  const surfaces = net.arcs.map(({ force, path }) => {
    const points = new Float32Array(2 * path.length);
    path.forEach((p, k) => { points[2 * k] = net.points[2 * p]; points[2 * k + 1] = net.points[2 * p + 1]; });
    let length = 0;
    for (let k = 2; k < points.length; k += 2) length += Math.sqrt((points[k] - points[k - 2]) ** 2 + (points[k + 1] - points[k - 1]) ** 2);
    return { force, length: length / side, points };
  });
  const straights = alone.map(({ x, y, dx, dy, half, force }) => ({
    force: force / mm, length: 2 * half / side, points: Float32Array.of(x - half * dx, y - half * dy, x + half * dx, y + half * dy)
  }));
  for (const { detail, points } of ranked(surfaces, set.visible, set.budget)) strokes.push({ detail, kind: detail === 1 ? LINE.mass : LINE.surface, points });
  for (const { detail, points } of ranked(straights, set.strong, set.extra)) strokes.push({ detail, kind: LINE.straight, points });
  return { w, h, strokes };
}

/**
 * Donne à chaque trait le plus petit détail qui le montre. Les plus marqués passent d'abord, tant que la longueur à tracer
 * tient dans le budget de ce détail : une image chargée ne couvre pas la page de traits, une image pâle en garde assez.
 */
export function ranked(strokes, least, budget) {
  const order = [...strokes].sort((a, b) => b.force - a.force), out = [];
  let total = 0, detail = 1;
  for (let k = 0, next; k < order.length; k = next) {
    const { force } = order[k];
    // Des traits de même force entourent ensemble une surface : ils ne se séparent pas.
    for (next = k; next < order.length && order[next].force === force; next++) total += order[next].length;
    while (detail <= 5 && (force < least[detail - 1] || (k && total > budget[detail - 1]))) detail++;
    if (detail > 5) break;
    for (; k < next; k++) out.push({ detail, points: order[k].points });
  }
  return out;
}

/**
 * Dessine les traits d'un détail à la taille de l'image de travail.
 * @param {{ w: number, h: number, strokes: { detail: number, kind: number, points: Float32Array }[] }} outline
 * @param {number} w
 * @param {number} h
 * @param {number} detail - de 1 (très simple) à 5 (très détaillé)
 * @param {typeof TUNING.lines} [set]
 * @returns {Uint8Array} le rang du trait (`LINE`) sur un trait, 0 ailleurs
 */
export function drawLines(outline, w, h, detail, set = TUNING.lines) {
  const out = new Uint8Array(w * h), kx = w / outline.w, ky = h / outline.h, r = Math.max(w, h) * set.pen + 0.5;
  for (const { detail: from, kind, points } of outline.strokes) {
    if (from > detail) continue;
    for (let k = 2; k < points.length; k += 2) {
      const ax = points[k - 2] * kx, ay = points[k - 1] * ky, bx = points[k] * kx, by = points[k + 1] * ky, ux = bx - ax, uy = by - ay;
      const long = ux * ux + uy * uy || 1;
      for (let y = Math.max(0, Math.floor(Math.min(ay, by) - r)); y <= Math.min(h - 1, Math.max(ay, by) + r); y++) {
        for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - r)); x <= Math.min(w - 1, Math.max(ax, bx) + r); x++) {
          const px = x + 0.5 - ax, py = y + 0.5 - ay, t = Math.min(1, Math.max(0, (px * ux + py * uy) / long));
          const i = y * w + x;
          if ((px - t * ux) ** 2 + (py - t * uy) ** 2 <= r * r && (!out[i] || kind < out[i])) out[i] = kind;
        }
      }
    }
  }
  return out;
}
