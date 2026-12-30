// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Peint l'image de chaque sous-étape à partir des vues de l'analyse : fonctions pures, testées sans navigateur.
 * Tout se peint par morceaux courts, pour que la page réponde entre deux (PERF-05).
 */
import { LUMA, greyOf, laidScale, toneSpotSteps } from './image.js';
import { HELP, added, detailGreys, helpMapSteps, widenSteps } from './layers.js';
import { LINE } from './outlines.js';
import { usesTones } from './levels.js';
import { TUNING } from './tuning.js';

/** Les traits nouveaux et les traits déjà posés (ETA-09). */
const NEW = [142, 36, 170], OLD = [120, 112, 106];
/** Les couleurs de la carte d'aide, comme dans sa légende. */
const DARKEN = [31, 95, 191], LIGHTEN = [184, 92, 0];
/** Le nombre de pixels peints d'un trait. */
const PIECE = 1 << 16;

/** Les vues de l'analyse qui servent à chaque image. `modele` est le rendu final (IMG-11). */
export const VIEWS = {
  reperes: ['guides'], contours: ['lines', 'guides'], traits: ['lines'], encrage: ['lines'], carte: ['lines', 'layers'],
  clair: ['layers', 'lines'], moyen: ['layers', 'lines'], fonce: ['layers', 'lines'], noir: ['layers', 'lines'], affiner: ['layers', 'lines'], petits: ['layers', 'lines'],
  textures: ['layers', 'lines'], fondre: ['layers'], modeler: ['layers'], taches: ['layers'], details: ['layers', 'target'], accents: ['layers', 'target'], nuances: ['target'],
  points: ['guides'], tour: ['forms'], dessin: ['lines', 'forms'], claires: ['target', 'layers', 'lines'], foncees: ['target'], modele: ['target']
};

/** Un trait de la page qui attend une étape suivante (ETA-09), à la sous-étape des formes : les bords droits d'une photo, ou l'encrage d'un dessin. */
const isLater = (rank, drawing) => rank === LINE.near || (drawing ? [LINE.surface, LINE.ink].includes(rank) : rank === LINE.straight);

/** Les sous-étapes où l'on trace, donc où une case montre ses points de passage (ETA-13). */
const TRACED = ['contours', 'traits', 'encrage', 'petits', 'dessin'];

/**
 * Les traits de la page que montre une sous-étape de tracé : de quoi placer les points de passage d'une case (ETA-13).
 * @param {{ id: string }} sub
 * @param {boolean} drawing
 * @returns {((rank: number) => boolean) | null} `null` : rien ne se trace ici
 */
export const tracedRanks = ({ id }, drawing) => !TRACED.includes(id) ? null
  : rank => rank > 0 && (rank !== LINE.small || id === 'petits') && (id !== 'contours' || !isLater(rank, drawing));

/** Les gris de l'échelle, du plus clair au plus foncé : les mêmes dans l'image et dans les pastilles (NIV-07). */
export const toneGreys = count => laidScale(count).map(greyOf);

/**
 * Peint une image, par morceaux.
 * @param {{ id: string, tone?: number }} sub la sous-étape ; `photo` : la photo d'origine ; `tone` : le ton à poser
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray, mm: number, tones: number, colored: boolean, drawing: boolean, pen?: number, cell?: { x: number, y: number, w: number, h: number } }} image
 *   `pen` : un millimètre pour l'épaisseur des traits, si l'image est agrandie ; `cell` : les numéros se placent dans cette partie seulement
 * @param {{ lines?: Uint8Array, layers?: object, guides?: object, forms?: Uint8Array, target?: Uint8Array }} found les vues de `VIEWS`
 * @param {boolean} [map] montrer la carte d'aide (ETA-19)
 * @returns {Generator<void, { data: Uint8ClampedArray, spots: object[], over: object | null }>} les pixels, où écrire les numéros
 *   des tons quand l'échelle accompagne l'image, et les repères à dessiner dessus
 */
export function* paintSteps(sub, { w, h, rgba, mm, tones: count, colored, drawing, pen = mm, cell = null }, found, map = true) {
  const { id } = sub, { layers, guides, forms, target } = found, size = w * h;
  // Les petits traits d'un dessin attendent l'étape 4 (ANA-19) ; le parcours court s'en passe.
  const { lines } = found, hidden = ['petits', 'textures'].includes(id) ? 0 : LINE.small;
  const rankOf = i => lines[i] === hidden ? 0 : lines[i];
  const data = new Uint8ClampedArray(size * 4);
  const pixels = new Uint32Array(data.buffer); // un gris opaque s'écrit d'un coup, au lieu de quatre
  const paint = (i, v) => { pixels[i] = 0xFF000000 | v * 0x010101; };
  const color = (i, [r, g, b]) => { pixels[i] = 0xFF000000 | b << 16 | g << 8 | r; };
  /** Fait la même chose à chaque pixel, un morceau de l'image à la fois. */
  function* each(act) {
    for (let from = 0; from < size; from += PIECE) {
      for (let i = from, to = Math.min(size, from + PIECE); i < to; i++) act(i);
      yield;
    }
  }
  /** La photo en gris pâle, en clarté naturelle. */
  const pale = share => each(i => {
    const grey = LUMA[0] * rgba[4 * i] + LUMA[1] * rgba[4 * i + 1] + LUMA[2] * rgba[4 * i + 2];
    paint(i, Math.round(255 - (255 - grey) * share));
  });
  /** Les limites entre les zones d'une vue : 1 sur le pixel qui précède la limite. */
  function* edges(zones) {
    const edge = new Uint8Array(size);
    yield* each(i => { edge[i] = (i % w + 1 < w && zones[i + 1] !== zones[i]) || (i + w < size && zones[i + w] !== zones[i]) ? 1 : 0; });
    return edge;
  }
  /** Les traits : ceux que `isNew` choisit ressortent, plus épais ; les autres sont déjà posés (ETA-09). */
  function* drawLines(isNew, later = () => false) {
    const marks = new Uint8Array(size);
    yield* each(i => {
      const rank = rankOf(i);
      if (!rank) return;
      if (!later(rank)) color(i, OLD);
      if (isNew(rank, i)) marks[i] = 1;
    });
    const added = yield* widenSteps(marks, w, h, Math.max(1, Math.round(pen * 0.3)));
    yield* each(i => { if (added[i]) color(i, NEW); });
  }
  /** Où écrire les numéros : dans une case agrandie, chaque tache est coupée à son bord, pour que son numéro y soit. */
  function* numbers(zones) {
    if (!cell) return yield* toneSpotSteps(zones, w, h);
    const inside = new Uint8Array(cell.w * cell.h);
    for (let y = 0; y < cell.h; y++) inside.set(zones.subarray((cell.y + y) * w + cell.x, (cell.y + y) * w + cell.x + cell.w), y * cell.w);
    return (yield* toneSpotSteps(inside, cell.w, cell.h)).map(spot => ({ ...spot, x: spot.x + cell.x, y: spot.y + cell.y }));
  }
  let spots = [], over = null;

  if (id === 'photo') data.set(rgba);
  else if (['grille', 'cases'].includes(id)) yield* pale(0.45); // la grille se trace sur la photo, en gris pâle
  else if (['reperes', 'points'].includes(id)) {
    yield* pale(0.12);
    over = { ...guides, numbered: id === 'points' };
  } else if (id === 'contours') {
    yield* pale(0.12);
    const later = rank => isLater(rank, drawing);
    yield* drawLines(rank => !later(rank), later);
    over = { ...guides, dots: [], dashed: true };
  } else if (id === 'traits') {
    yield* pale(0.12);
    yield* drawLines(rank => rank === LINE.straight || rank === LINE.near);
  } else if (id === 'encrage') { // l'encre repasse aussi sur le bord des grandes masses
    yield* pale(0.12);
    yield* drawLines(rank => rank !== LINE.mass);
  } else if (id === 'dessin') { // le tour des formes est déjà posé : un trait qui le suit de près n'est pas nouveau
    yield* pale(0.12);
    const laid = yield* widenSteps(yield* edges(forms), w, h, Math.round(mm * 3));
    yield* drawLines((rank, i) => rank === LINE.near || !laid[i]);
  } else if (id === 'carte') {
    yield* pale(0.12);
    yield* drawLines(() => false);
    over = { points: layers.points, ends: layers.ends, dashed: true };
  } else if (id === 'tour') {
    const tones = toneGreys(count), edge = yield* edges(forms);
    yield* each(i => paint(i, edge[i] ? 40 : tones[forms[i]]));
    spots = yield* numbers(forms);
  } else if (usesTones(sub)) { // les gris déjà posés, jusqu'à celui de cette sous-étape
    const { tone } = sub, greys = toneGreys(count), laid = tone ? new Uint8Array(size) : layers.tones;
    if (tone) yield* each(i => { laid[i] = Math.min(layers.coarse[i], tone); });
    yield* each(i => paint(i, Math.min(greys[laid[i]], rankOf(i) ? OLD[0] : 255)));
    if (id === 'petits') yield* drawLines(rank => rank === LINE.small);
    spots = yield* numbers(laid);
  } else if (id === 'textures') {
    yield* each(i => paint(i, Math.min(layers.texture[i], rankOf(i) ? OLD[0] : 255)));
  } else if (id === 'modeler' && map) {
    const help = yield* helpMapSteps(layers.blend, layers.model, w, h, mm), step = Math.max(6, Math.round(mm * 3));
    yield* each(i => {
      const x = i % w, y = (i - x) / w, u = x % step - step / 2, v = y % step - step / 2;
      if (help[i] === HELP.darken && (x + y) % step < step / 3) color(i, DARKEN);
      else if (help[i] === HELP.lighten && u * u + v * v < step * step / 12) color(i, LIGHTEN);
      else paint(i, Math.round(255 - (255 - layers.blend[i]) * 0.5));
    });
  } else if (target && colored) {
    yield* each(i => {
      if (layers?.dark[i]) { if (rankOf(i)) color(i, OLD); else paint(i, 255); } // 'claires' : les parties foncées attendent
      else pixels[i] = 0xFF000000 | target[i * 3 + 2] << 16 | target[i * 3 + 1] << 8 | target[i * 3];
    });
  } else if (['taches', 'details', 'accents'].includes(id)) { // ce qui s'ajoute ressort sur le dessin d'avant, en pâle (ETA-19)
    const stripe = Math.max(2, Math.round(mm * TUNING.layers.stripe));
    for (let from = 0; from < size; from += PIECE) {
      const cut = view => view.subarray(from, from + PIECE), patches = cut(layers.patches);
      const drawn = id === 'taches' ? patches : detailGreys(patches, cut(target));
      const before = { taches: cut(layers.model), details: patches, accents: drawn }[id], after = id === 'accents' ? cut(target) : drawn;
      const marks = map ? added(before, after) : null;
      for (let k = 0; k < after.length; k++) {
        const i = from + k, x = i % w, y = (i - x) / w;
        if (marks?.[k] === HELP.darken) color(i, NEW);
        else if (marks?.[k] === HELP.lighten && (x + y) % (3 * stripe) < 2 * stripe) color(i, LIGHTEN);
        else paint(i, map ? Math.round(255 - (255 - before[k]) * 0.5) : after[k]);
      }
      yield;
    }
  } else {
    const greys = { fondre: layers?.blend, modeler: layers?.model }[id] ?? target;
    yield* each(i => paint(i, greys[i]));
  }
  return { data, spots, over };
}
