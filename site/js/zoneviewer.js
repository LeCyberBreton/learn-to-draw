// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les zones sur l'image (PRJ-07, ZON-07) : leurs bords, leurs numéros et la case choisie, au doigt ou au clavier. Ce que deviennent
 * les zones est dans `zoneplan.js`.
 */
import { cellFrom, cellOf } from './cells.js';
import { ARROWS, GUIDE, createViewer } from './viewer.js';
import { WHOLE } from './zoom.js';
import { borderOf, outlineOf } from './zoneplan.js';

/** Les deux couleurs d'un bord et d'une pastille : l'une ou l'autre se voit sur toute image. */
export const DARK = '#2A2522', LIGHT = '#FFFFFF';

/** @typedef {{ source: HTMLCanvasElement, cols: number, rows: number, zones: object[], cell: { c: number, r: number } | null }} ZoneScene `cell` : la case choisie */

/** Trace des bords : un trait foncé sur un trait clair, visible sur toute image. */
function drawEdges(ctx, { left, top, line }, edges, w, h) {
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  for (const [x0, y0, x1, y1] of edges) { ctx.moveTo(left + x0 * w, top + y0 * h); ctx.lineTo(left + x1 * w, top + y1 * h); }
  for (const [color, width] of [[LIGHT, line * 6], [DARK, line * 3]]) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); }
}

/** Estompe tout sauf la zone en cours, et trace son bord (ZON-10). */
export function drawAround(ctx, { left, top, scale, across = scale, line }, { source, cols, rows }, zone) {
  const w = source.width * across / cols, h = source.height * scale / rows;
  ctx.beginPath();
  ctx.rect(left, top, cols * w, rows * h);
  for (const { c, r } of zone.cells.map(cellFrom)) ctx.rect(left + c * w, top + r * h, w, h);
  ctx.fillStyle = 'rgba(255, 255, 255, .65)'; // comme les voisines d'une case
  ctx.fill('evenodd');
  drawEdges(ctx, { left, top, line: line / 2 }, borderOf(zone, { cols, rows }), w, h);
}

/** Dessine les bords, la case choisie, puis les numéros. */
function drawZones(ctx, { left, top, scale, line, letter }, { source, cols, rows, zones, cell }) {
  const w = source.width * scale / cols, h = source.height * scale / rows, { edges, marks } = outlineOf(zones, { cols, rows });
  const trace = (color, width) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); };
  drawEdges(ctx, { left, top, line }, edges, w, h);
  if (cell) {
    const inset = line * 4;
    ctx.beginPath();
    ctx.rect(left + cell.c * w + inset, top + cell.r * h + inset, w - 2 * inset, h - 2 * inset);
    trace(LIGHT, line * 5);
    trace(GUIDE, line * 3);
  }
  // Dans le coin de la case : au milieu, la pastille cacherait un visage.
  const radius = Math.min(letter * 0.8, w * 0.4, h * 0.4), gap = radius + line * 2;
  ctx.font = `700 ${radius * 1.4}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const { cell: { c, r }, zone } of marks) {
    const x = left + c * w + gap, y = top + r * h + gap;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    trace(LIGHT, line * 2);
    ctx.fillStyle = DARK;
    ctx.fill();
    ctx.fillStyle = LIGHT;
    ctx.fillText(String(zone + 1), x, y);
  }
}

/**
 * Prépare l'image des zones.
 * @param {HTMLCanvasElement} canvas
 * @param {() => ZoneScene | null} getScene ce qu'il faut montrer ; `null` : rien
 * @param {{ box: HTMLElement, onTap: (cell: { c: number, r: number }) => void, onArrow: (dx: number, dy: number) => void, onNumber: (n: number) => void }} control
 *   la zone qui reçoit les gestes et le clavier ; `onNumber` : le numéro d'une zone, à partir de 1
 */
export function createZoneViewer(canvas, getScene, { box, onTap, onArrow, onNumber }) {
  const viewer = createViewer(canvas, () => {
    const scene = getScene();
    return scene && { ...scene, look: WHOLE, margin: true, grid: true, mark: (ctx, place) => drawZones(ctx, place, scene) };
  });
  // Un appui, pas un glissement : la page défile donc aussi depuis l'image.
  box.addEventListener('click', e => {
    const scene = getScene(), at = scene && viewer.spot(e.clientX, e.clientY);
    if (at) onTap(cellOf(at, scene.cols, scene.rows));
  });
  box.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (ARROWS[e.key]) onArrow(...ARROWS[e.key]);
    else if (/^[1-9]$/.test(e.key)) onNumber(Number(e.key));
    else return;
    e.preventDefault();
  });
  return viewer;
}
