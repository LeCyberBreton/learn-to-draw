// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Une case agrandie à l'écran (ETA-12) : la case, ses voisines en pâle, ses points de passage (ETA-13) et sa sous-grille
 * (ETA-14). On change de case au doigt ou avec les flèches du clavier. Les calculs sont dans `cells.js`.
 */
import { AROUND } from './cells.js';
import { ARROWS, GRID, GUIDE, drawGuides, drawNumbers, smoothingFor, turnOver } from './viewer.js';
import { onImage } from './zoom.js';

/** Un appui ne bouge pas de plus que cela, et un glissement change de case à partir de là, en pixels CSS. */
const TAP_MOVE = 10, SWIPE = 40;

/**
 * @typedef {{ source: HTMLCanvasElement, area: { x: number, y: number, w: number, h: number }, cell: { c: number, r: number }, cols: number, rows: number,
 *   flip?: boolean, mirror?: boolean, busy?: boolean, passes?: { x: number, y: number }[], spots?: object[], over?: object | null }} CellScene
 *   `source` : une image peinte, et `area` : la partie de la page qu'elle montre
 */

/**
 * Prépare l'image de la case.
 * @param {HTMLCanvasElement} canvas
 * @param {() => CellScene | null} getScene ce qu'il faut montrer ; `null` : rien
 * @param {{ box: HTMLElement, onMove: (dx: number, dy: number) => void }} control la zone qui reçoit les gestes et le clavier, et la fonction
 *   qui change de case
 */
export function createCellViewer(canvas, getScene, { box, onMove }) {
  let size = null; // { wide, m, side, dots } : la largeur à l'écran, la marge des noms, et le côté de l'image carrée, en pixels CSS

  /** Mesure la place à l'écran, puis prépare le canvas. */
  function fit() {
    size = null;
    if (!getScene()?.source.width || !canvas.getClientRects().length) return; // caché, ou pas encore d'image
    const letter = parseFloat(getComputedStyle(document.documentElement).fontSize), dots = Math.min(Math.max(devicePixelRatio || 1, 1), 2);
    canvas.width = canvas.height = 2048; // carré et assez grand : seule la CSS limite l'image
    const wide = canvas.clientWidth, m = Math.min(letter * 1.4, wide / 5);
    canvas.width = canvas.height = Math.round(wide * dots);
    size = { wide, m, side: wide - m, dots };
  }

  function draw() {
    if (!size) fit();
    const scene = size && getScene();
    if (!scene) return;
    const { source, area, cell: { c, r }, cols, rows, busy = false, passes = [], spots = [], over = null, mirror = false } = scene, { wide, m, side, dots } = size;
    const one = side / (1 + 2 * AROUND); // le côté de la case
    const across = x => m + (x * cols - c + AROUND) * one, X = x => mirror ? 2 * m + side - across(x) : across(x), Y = y => m + (y * rows - r + AROUND) * one;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dots, 0, 0, dots, 0, 0);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, wide, wide);
    ctx.save();
    ctx.beginPath();
    ctx.rect(m, m, side, side);
    ctx.clip();
    // Seulement la partie visible : la page entière serait recopiée en très grand.
    const x0 = Math.max(area.x, (c - AROUND) / cols), y0 = Math.max(area.y, (r - AROUND) / rows);
    const x1 = Math.min(area.x + area.w, (c + 1 + AROUND) / cols), y1 = Math.min(area.y + area.h, (r + 1 + AROUND) / rows);
    const kx = source.width / area.w, ky = source.height / area.h;
    ctx.imageSmoothingQuality = smoothingFor(cols * one / kx * dots);
    ctx.save();
    if (mirror) turnOver(ctx, m, side);
    ctx.drawImage(source, (x0 - area.x) * kx, (y0 - area.y) * ky, (x1 - x0) * kx, (y1 - y0) * ky, across(x0), Y(y0), across(x1) - across(x0), Y(y1) - Y(y0));
    ctx.restore();
    const line = Math.max(side / 350, 1.5), scale = cols * one / kx;
    const place = { left: X(area.x), top: Y(area.y), scale, across: mirror ? -scale : scale, m, w: side, h: side, line, letter: m / 1.4 };
    if (over) drawGuides(ctx, place, over);
    // Les voisines, en pâle.
    const left = across(c / cols), top = Y(r / rows); // la case est au milieu : le miroir la laisse là
    ctx.fillStyle = 'rgba(255, 255, 255, .65)';
    ctx.fillRect(m, m, side, top - m);
    ctx.fillRect(m, top + one, side, side);
    ctx.fillRect(m, top, left - m, one);
    ctx.fillRect(left + one, top, side, one);
    drawNumbers(ctx, place, spots);
    const stroke = (thick, trace) => {
      ctx.beginPath();
      trace();
      for (const [color, width] of [['#FFFFFF', thick * 2], [GRID, thick]]) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); }
    };
    if (busy) {
      ctx.setLineDash([line * 5, line * 4]);
      stroke(line, () => {
        ctx.moveTo(left + one / 2, top); ctx.lineTo(left + one / 2, top + one);
        ctx.moveTo(left, top + one / 2); ctx.lineTo(left + one, top + one / 2);
      });
      ctx.setLineDash([]);
    }
    stroke(line * 1.6, () => ctx.rect(left, top, one, one));
    ctx.fillStyle = GUIDE; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = line * 1.5;
    for (const { x, y } of passes) {
      ctx.beginPath();
      ctx.arc(X(x), Y(y), line * 3, 0, 2 * Math.PI);
      ctx.stroke(); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#6B3A31';
    ctx.font = `600 ${m / 1.4}px system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String.fromCharCode(65 + c), left + one / 2, m / 2);
    ctx.fillText(String(r + 1), m / 2, top + one / 2);
  }

  /** Change de case, dans le sens de l'écran. */
  const move = (dx, dy) => onMove(...onImage(dx, dy, getScene() ?? {}));
  let from = null;
  box.addEventListener('pointerdown', e => { from = e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY } : null; });
  box.addEventListener('pointercancel', () => { from = null; }); // la page défile
  box.addEventListener('pointerup', e => {
    if (!from || !size || !e.isPrimary) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    from = null;
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > 2 * Math.abs(dy)) { move(-Math.sign(dx), 0); return; } // la case suit le doigt
    if (Math.hypot(dx, dy) > TAP_MOVE) return;
    // Un appui sur une voisine l'ouvre.
    const { left, top, width } = canvas.getBoundingClientRect(), { wide, m, side } = size, { flip, mirror } = getScene() ?? {}, way = flip ? -1 : 1;
    const at = (client, start) => (wide / 2 + way * (client - start - width / 2) - m) / side * (1 + 2 * AROUND) - AROUND;
    const beside = v => v < 0 ? -1 : v > 1 ? 1 : 0, across = at(e.clientX, left), u = mirror ? 1 - across : across, v = at(e.clientY, top);
    if (beside(u) || beside(v)) onMove(beside(u), beside(v));
  });
  box.addEventListener('keydown', e => {
    if (!ARROWS[e.key] || e.altKey || e.ctrlKey || e.metaKey) return;
    move(...ARROWS[e.key]);
    e.preventDefault();
  });
  return { fit, draw, move };
}
