// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Une image de la leçon à l'écran, avec sa grille, ses repères et ses numéros, et les gestes du zoom (doigts, souris,
 * clavier). L'image est peinte une fois par `app.js`, puis seulement recopiée, plus ou moins grande : agrandir ne recalcule
 * rien (PERF-04). Les traits et les lettres gardent leur taille. Les calculs sont dans `zoom.js`.
 */
import { WHOLE, ZOOM_STEP, hold, onImage, pointAt, seen, step, toggle, zoomBy } from './zoom.js';

/** La couleur de la grille. */
export const GRID = '#AD5A4D';
/** La couleur des repères, qui ne restent pas sur le dessin (ANA-22). */
export const GUIDE = '#1F5FBF';
/** Un double appui : deux appuis courts, au même endroit. */
const TAP_MS = 350, TAP_MOVE = 10, TAP_GAP = 30;
/** Une taille assez grande pour que seule la CSS limite l'image, le temps de la mesurer. */
const LARGE = 2048;
export const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/**
 * Le lissage d'une image recopiée. Le plus léger suffit, sauf pour une forte réduction, où il crée de faux traits ; les autres prennent
 * jusqu'à cinq fois plus de temps à chaque image du zoom, sans différence visible (PERF-04, PERF-05).
 * @param {number} scale en pixels de l'écran par pixel de l'image
 * @returns {ImageSmoothingQuality}
 */
export const smoothingFor = scale => scale < 0.5 ? 'medium' : 'low';

/**
 * @typedef {{ source: HTMLCanvasElement, cols: number, rows: number, look: { zoom: number, x: number, y: number }, home?: { zoom: number, x: number, y: number }, most: number, margin?: boolean,
 *   grid?: boolean, flip?: boolean, mirror?: boolean, mark?: (ctx: CanvasRenderingContext2D, place: object) => void, spots?: { x: number, y: number, tone: number, room: number }[], over?: object | null }} Scene
 *   `source` : l'image peinte ; `margin` : une place pour les lettres de la grille ; `mark` : un dessin de plus, sur la grille et les repères ; `home` : ce que remontre « Recentrer », l'image entière d'office ; `over` : les repères ;
 *   `flip` : la page tourne le canvas d'un demi-tour ; `mirror` : l'image est dessinée gauche-droite, mais les lettres restent lisibles (IMG-07)
 */

/**
 * Prépare une image.
 * @param {HTMLCanvasElement} canvas
 * @param {() => Scene | null} getScene ce qu'il faut montrer ; `null` : rien
 * @param {{ box: HTMLElement, onLook: (look: { zoom: number, x: number, y: number }) => void }} [control] la zone qui reçoit les gestes et le
 *   clavier, et la fonction qui reçoit le nouveau regard ; sans elle, l'image suit les autres
 */
export function createViewer(canvas, getScene, control) {
  let size = null; // { wide, m, w, h, dots } : la largeur à l'écran, la marge, puis l'image, en pixels CSS

  /** Mesure la place à l'écran, puis prépare le canvas. À appeler quand la mise en page a pu changer. */
  function fit() {
    const scene = getScene();
    size = null;
    if (!scene?.source.width || !canvas.getClientRects().length) return; // caché, ou pas encore d'image
    const { width, height } = scene.source;
    // Les lettres et les numéros ont à l'écran la taille du texte (SEN-01) : la marge en dépend.
    const letter = parseFloat(getComputedStyle(document.documentElement).fontSize);
    let wide, m = 0, high, ratio = height / width;
    for (let turn = 0; turn < 3; turn++) { // la marge change un peu les proportions, donc la place
      const k = LARGE / Math.max(1, ratio);
      canvas.width = Math.round(k); canvas.height = Math.round(k * ratio);
      wide = canvas.clientWidth;
      m = scene.margin ? Math.min(letter * 1.4, wide / 5) : 0;
      high = (wide - m) * height / width + m;
      ratio = high / wide;
    }
    const dots = Math.min(Math.max(devicePixelRatio || 1, 1), 2);
    canvas.width = Math.round(wide * dots); canvas.height = Math.round(high * dots);
    size = { wide, m, w: wide - m, h: high - m, dots };
  }

  /** Dessine ce que le regard montre. */
  function draw() {
    if (!size) fit(); // l'image n'était pas encore peinte à la dernière mesure
    const scene = size && getScene();
    if (!scene) return;
    const { source, cols, rows, look, spots = [], over = null, mirror = false } = scene, { m, w, h, dots, wide } = size;
    const part = seen(look), scale = w * look.zoom / source.width; // en pixels CSS par pixel de l'image
    const start = m - part.x * source.width * scale, left = mirror ? 2 * m + w - start : start, top = m - part.y * source.height * scale;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dots, 0, 0, dots, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, wide, m + h + 1);
    ctx.imageSmoothingQuality = smoothingFor(scale * dots);
    ctx.save();
    if (mirror) turnOver(ctx, m, w);
    ctx.drawImage(source, part.x * source.width, part.y * source.height, part.w * source.width, part.h * source.height, m, m, w, h);
    ctx.restore();
    // `across` : l'échelle de gauche à droite, négative dans le miroir ; `left` est toujours le bord de la colonne A.
    const place = { left, top, scale, across: mirror ? -scale : scale, m, w, h, line: Math.max(w / 350, 1.5), letter: m / 1.4 }; // au moins 1,5 px (GRI-04)
    ctx.save();
    ctx.beginPath();
    ctx.rect(m, m, w, h);
    if (look.zoom > 1) ctx.clip(); // image entière : les traits du bord gardent leur épaisseur
    if (scene.grid) drawLines(ctx, place, source, cols, rows);
    if (over) drawGuides(ctx, place, over);
    scene.mark?.(ctx, place);
    drawNumbers(ctx, place, spots);
    ctx.restore();
    if (scene.grid) drawNames(ctx, place, source, cols, rows);
  }

  /** L'endroit de l'image entière sous un point de l'écran, en parts ; rien en dehors. */
  function spot(x, y) {
    if (!size) return null;
    const { left, top } = canvas.getBoundingClientRect(), { m, w, h } = size, at = { x: (x - left - m) / w, y: (y - top - m) / h };
    return at.x < 0 || at.y < 0 || at.x >= 1 || at.y >= 1 ? null : at;
  }

  if (control) listen(canvas, () => size && getScene(), () => size, control);
  return { fit, draw, spot };
}

/** Retourne gauche-droite ce qui sera dessiné entre `m` et `m + w` (IMG-07). */
export function turnOver(ctx, m, w) {
  ctx.translate(2 * m + w, 0);
  ctx.scale(-1, 1);
}

/** Les lignes de la grille ; un bord blanc sous le trait les garde visibles sur une image foncée (ACC-07). */
function drawLines(ctx, { left, top, scale, across, line }, { width, height }, cols, rows) {
  const w = width * across, h = height * scale;
  ctx.beginPath();
  for (let i = 0; i <= cols; i++) { ctx.moveTo(left + i * w / cols, top); ctx.lineTo(left + i * w / cols, top + h); }
  for (let j = 0; j <= rows; j++) { ctx.moveTo(left, top + j * h / rows); ctx.lineTo(left + w, top + j * h / rows); }
  for (const [color, thick] of [['#FFFFFF', line * 2], [GRID, line]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = thick;
    ctx.stroke();
  }
}

/** Les lettres des colonnes et les numéros des lignes, au milieu de la partie visible de chaque case : ils restent là quand on agrandit. */
function drawNames(ctx, { left, top, scale, across, m, w, h, letter }, { width, height }, cols, rows) {
  ctx.fillStyle = '#6B3A31';
  ctx.font = `600 ${letter}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const names = (count, start, cell, room, write) => {
    for (let i = 0; i < count; i++) {
      const a = start + i * cell, b = a + cell, from = Math.max(m, Math.min(a, b)), to = Math.min(m + room, Math.max(a, b));
      if (to - from > letter * 0.8) write(i, (from + to) / 2);
    }
  };
  names(cols, left, width * across / cols, w, (i, x) => ctx.fillText(String.fromCharCode(65 + i), x, m / 2));
  names(rows, top, height * scale / rows, h, (j, y) => ctx.fillText(String(j + 1), m / 2, y));
}

/**
 * Les repères de construction (ANA-22), d'une couleur à part : lignes de l'enveloppe et ses points, ou carte des ombres en pointillé.
 * @param {{ points: Float32Array, ends: Uint32Array, dots?: Float32Array, dashed?: boolean, numbered?: boolean }} over
 */
export function drawGuides(ctx, { left, top, scale, across, m, w, line, letter }, { points, ends, dots = [], dashed, numbered }) {
  ctx.beginPath();
  for (let k = 0, i = 0; k < ends.length; i = ends[k++]) {
    let u = 0, v = 0;
    for (let p = i; p < ends[k]; p++) {
      const x = left + points[2 * p] * across, y = top + points[2 * p + 1] * scale;
      if (p > i && p < ends[k] - 1 && Math.abs(x - u) < 2 && Math.abs(y - v) < 2) continue; // trop près pour se voir, et long à dessiner
      ctx[p === i ? 'moveTo' : 'lineTo'](u = x, v = y);
    }
  }
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = GUIDE;
  ctx.lineWidth = line * (dashed ? 1.2 : 1.8);
  if (dashed) ctx.setLineDash([line * 3, line * 3]);
  ctx.stroke();
  ctx.setLineDash([]);
  const r = line * 3;
  ctx.font = `600 ${letter}px system-ui, sans-serif`;
  ctx.lineWidth = letter / 4;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let k = 0; k < dots.length; k += 2) {
    const x = left + dots[k] * across, y = top + dots[k + 1] * scale;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.strokeStyle = '#FFFFFF'; ctx.fillStyle = GUIDE;
    ctx.stroke(); ctx.fill();
    if (!numbered) continue;
    // Le numéro reste dans l'image, en haut à droite du point ou de l'autre côté.
    const u = x + (x + 2 * letter > m + w ? -1 : 1) * (r + letter * 0.6), v = y + (y - 1.5 * letter < m ? 1 : -1) * (r + letter * 0.4);
    ctx.strokeText(String(k / 2 + 1), u, v);
    ctx.fillText(String(k / 2 + 1), u, v);
  }
}

/** Le numéro de son ton sur chaque tache assez grande à l'écran, à la taille des lettres de la grille (NIV-07). */
export function drawNumbers(ctx, { left, top, scale, across, m, w, h, letter }, spots) {
  ctx.font = `600 ${letter}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = letter / 4;
  ctx.strokeStyle = '#FFFFFF'; // un bord blanc garde le numéro lisible sur tous les gris (ACC-07)
  ctx.fillStyle = '#2A2522';
  for (const { x, y, tone, room } of spots) {
    if (room * scale < letter * 0.8) continue;
    const u = left + x * across, v = top + y * scale;
    if (u < m || v < m || u > m + w || v > m + h) continue;
    ctx.strokeText(String(tone + 1), u, v);
    ctx.fillText(String(tone + 1), u, v);
  }
}

/** Suit les doigts, la souris et le clavier. Chaque geste a un bouton qui fait la même chose (SEN-05). */
function listen(canvas, getScene, getSize, { box, onLook }) {
  const pointers = new Map();
  let gesture = null; // au début du geste : l'endroit de l'image tenu, et l'écart des doigts
  let tap = null;

  /** Un endroit de l'écran, en parts du cadre de l'image ; une image à l'envers ou dans le miroir se lit dans l'autre sens. */
  const place = ({ x, y }) => {
    const { left, top, width, height } = canvas.getBoundingClientRect(), { wide, m, w, h } = getSize(), { flip, mirror } = getScene(), way = flip ? -1 : 1;
    // Depuis le milieu, qui ne bouge pas pendant que l'image se retourne.
    const across = (wide / 2 + way * (x - left - width / 2) - m) / w;
    return { x: mirror ? 1 - across : across, y: ((m + h) / 2 + way * (y - top - height / 2) - m) / h };
  };
  const pair = () => {
    const [a, b] = [...pointers.values()];
    return { middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
  };

  box.addEventListener('pointerdown', e => {
    const scene = getScene();
    if (!scene || e.button !== 0 || pointers.size === 2) return;
    const at = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, at);
    box.setPointerCapture(e.pointerId); // le geste continue hors de l'image
    if (pointers.size === 2) {
      const { middle, distance } = pair();
      gesture = { fingers: 2, point: pointAt(scene.look, place(middle)), zoom: scene.look.zoom, distance };
      tap = null;
    } else gesture = { fingers: 1, point: pointAt(scene.look, place(at)), from: at, time: e.timeStamp };
  });

  box.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const at = { x: e.clientX, y: e.clientY }, scene = getScene();
    pointers.set(e.pointerId, at);
    if (!gesture || !scene) return;
    if (gesture.fingers === 2) {
      const { middle, distance } = pair();
      onLook(hold(gesture.point, place(middle), gesture.zoom * distance / gesture.distance, scene.most));
      return;
    }
    gesture.moved ||= Math.hypot(at.x - gesture.from.x, at.y - gesture.from.y) > TAP_MOVE;
    if (scene.look.zoom > 1) onLook(hold(gesture.point, place(at), scene.look.zoom, scene.most));
  });

  box.addEventListener('pointerup', e => {
    if (!pointers.delete(e.pointerId)) return;
    const done = gesture, scene = getScene();
    gesture = null; // un doigt resté posé après un zoom ne déplace rien
    if (!scene || done?.fingers !== 1 || done.moved || e.timeStamp - done.time > TAP_MS) { tap = null; return; }
    const at = { x: e.clientX, y: e.clientY };
    if (tap && e.timeStamp - tap.time < TAP_MS && Math.hypot(at.x - tap.x, at.y - tap.y) < TAP_GAP) {
      onLook(toggle(scene.look, place(at), scene.most));
      tap = null;
    } else tap = { ...at, time: e.timeStamp };
  });
  box.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); gesture = tap = null; }); // la page défile

  box.addEventListener('keydown', e => {
    const scene = getScene();
    if (!scene || e.altKey || e.ctrlKey || e.metaKey) return;
    const { look } = scene, next = turnKey(e.key, scene);
    if (!next || (ARROWS[e.key] && look.zoom === 1)) return; // image entière : les flèches font défiler la page
    onLook(next);
    e.preventDefault();
  });
}

/** Le regard après une touche ou un bouton : `+`, `-`, `0` ou une flèche ; rien pour une autre. */
export function turnKey(key, { look, home = WHOLE, most, flip, mirror }) {
  if (ARROWS[key]) return step(look, ...onImage(...ARROWS[key], { flip, mirror }), most);
  if (key === '+' || key === '=') return zoomBy(look, ZOOM_STEP, most);
  if (key === '-') return zoomBy(look, 1 / ZOOM_STEP, most);
  return key === '0' ? home : null;
}
