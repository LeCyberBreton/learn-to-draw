// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le cadre à l'écran : la photo sur un canvas, le cadre et ses poignées en SVG par-dessus, et les gestes
 * (doigt, souris, deux doigts, clavier). Les calculs sont dans `crop.js`.
 */
import { arrowStep, follow, fullFrame, handlePair, moveFrame, ratios, shapeFrame, turnFrame, turnSize, viewScale, zoomTo } from './crop.js';
import { drawTurned } from './photo.js';

const ZOOM_STEP = 1.4;
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Écrit les attributs d'un élément SVG. */
const set = (el, values) => { for (const [k, v] of Object.entries(values)) el.setAttribute(k, String(v)); };

/**
 * Prépare le cadre dans sa zone.
 * @param {HTMLElement} stage la zone, qui contient le canvas et le SVG
 * @param {(state: { frame: { x: number, y: number, w: number, h: number }, size: { w: number, h: number }, part: SVGElement, format: string, ratio: number, turns: number }) => void} onChange
 *   appelée quand un déplacement est terminé, ou que la partie, le format ou le sens de la photo change
 */
export function createCropper(stage, onChange) {
  const canvas = stage.querySelector('canvas');
  const svg = stage.querySelector('svg');
  const parts = Object.fromEntries([...svg.querySelectorAll('[data-part]')].map(el => [el.dataset.part, el]));
  const shade = svg.querySelector('.shade');
  const edges = svg.querySelectorAll('.edge');
  const body = parts.all.querySelector('.hit');

  let photo = null; // l'aperçu : un canvas aux proportions de la photo
  let size = null, frame = null, view = null;
  let turns = 0; // les quarts de tour vers la droite ; `size` et `frame` sont ceux de la photo tournée
  let format = 'free', ratio = 0;
  let base = null; // le cadre placé à la main : changer de format en repart, pour ne pas le réduire à chaque essai
  let part = 'all';
  let box = null, tap = 0;
  const pointers = new Map();
  let gesture = null; // l'état au début du geste : { kind, frame, view, … }

  const report = () => onChange({ frame, size, part: parts[part], format, ratio, turns });

  /** Mesure la zone ; une marge d'une demi-cible garde les poignées à l'intérieur. */
  function measure() {
    tap = parseFloat(getComputedStyle(stage).getPropertyValue('--tap'));
    box = { w: Math.max(1, stage.clientWidth - tap), h: Math.max(1, stage.clientHeight - tap) };
  }

  function select(name) {
    part = name;
    for (const [k, el] of Object.entries(parts)) el.setAttribute('aria-pressed', String(k === name));
  }

  function draw() {
    const W = stage.clientWidth, H = stage.clientHeight;
    const scale = viewScale(view, size, box);
    const left = tap / 2 - view.x * scale, top = tap / 2 - view.y * scale;

    const dots = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dots); canvas.height = Math.round(H * dots);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    const place = { x: left * dots, y: top * dots, w: size.w * scale * dots, h: size.h * scale * dots };
    drawTurned(ctx, photo, { x: 0, y: 0, w: photo.width, h: photo.height }, place, turns);

    const x0 = left + frame.x * scale, x1 = x0 + frame.w * scale;
    const y0 = top + frame.y * scale, y1 = y0 + frame.h * scale;
    shade.setAttribute('d', `M0 0H${W}V${H}H0ZM${x0} ${y0}V${y1}H${x1}V${y0}Z`);
    for (const el of edges) set(el, { x: x0, y: y0, width: x1 - x0, height: y1 - y0 });

    const xs = handlePair(x0, x1, tap, W), ys = handlePair(y0, y1, tap, H);
    const w = Math.max(x1 - x0, tap), h = Math.max(y1 - y0, tap);
    set(body, { x: (xs[0] + xs[1] - w) / 2, y: (ys[0] + ys[1] - h) / 2, width: w, height: h });
    for (const name of ['nw', 'ne', 'sw', 'se']) {
      const right = Number(name.endsWith('e')), low = Number(name.startsWith('s'));
      const cx = xs[right], cy = ys[low];
      set(parts[name].querySelector('line'), { x1: cx, y1: cy, x2: right ? x1 : x0, y2: low ? y1 : y0 });
      set(parts[name].querySelector('.hit'), { x: cx - tap / 2, y: cy - tap / 2, width: tap, height: tap });
      set(parts[name].querySelector('circle'), { cx, cy, r: tap / 4 });
    }
  }

  function move(from, name, dx, dy) {
    base = frame = moveFrame(from, name, dx, dy, size, ratio);
    view = follow(view, frame, size, box);
    draw();
  }

  /** Un appui sur une flèche, à l'écran ou au clavier. */
  function arrow(dx, dy) {
    const step = arrowStep(size, view.zoom);
    move(frame, part, dx * step, dy * step);
    report();
  }

  function zoom(value, from = frame) {
    const before = frame;
    ({ frame, view } = zoomTo(value, from, size, box, ratio));
    if (frame.w !== before.w || frame.h !== before.h) base = frame;
    draw();
  }

  // ---------- Gestes ----------

  const distance = () => {
    const [a, b] = [...pointers.values()];
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  };

  svg.addEventListener('pointerdown', e => {
    if (e.button !== 0 || pointers.size === 2) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    svg.setPointerCapture(e.pointerId); // le geste continue hors de la zone
    if (pointers.size === 2) {
      gesture = { kind: 'zoom', frame, zoom: view.zoom, distance: distance() };
      return;
    }
    const name = e.target.closest('[data-part]')?.dataset.part;
    if (!name) return;
    select(name);
    report();
    gesture = { kind: 'move', name, frame, scale: viewScale(view, size, box), x: e.clientX, y: e.clientY };
  });

  svg.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (gesture?.kind === 'zoom') zoom(gesture.zoom * distance() / gesture.distance, gesture.frame);
    if (gesture?.kind === 'move') move(gesture.frame, gesture.name, (e.clientX - gesture.x) / gesture.scale, (e.clientY - gesture.y) / gesture.scale);
  });

  const release = e => {
    if (!pointers.delete(e.pointerId) || !gesture) return;
    gesture = null; // un doigt resté posé après un zoom ne déplace rien
    report();
  };
  svg.addEventListener('pointerup', release);
  svg.addEventListener('pointercancel', release);

  // Le clavier et les lecteurs d'écran choisissent une partie en l'atteignant ou en l'activant.
  for (const [name, el] of Object.entries(parts)) {
    const choose = () => { if (part !== name) { select(name); report(); } };
    el.addEventListener('focus', choose);
    el.addEventListener('click', choose);
    el.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (!ARROWS[e.key] && e.key !== ' ') return;
      choose();
      if (ARROWS[e.key]) arrow(...ARROWS[e.key]);
      e.preventDefault(); // la page ne défile pas
    });
  }

  return {
    /** Ouvre une photo, cadre plein. À appeler quand la zone est visible. */
    open(preview, { width, height }) {
      photo = preview;
      size = { w: width, h: height };
      turns = 0;
      pointers.clear();
      this.reset();
    },
    /** Rétablit le cadre plein et libre ; la photo reste tournée. */
    reset() {
      gesture = null;
      select('all');
      format = 'free'; ratio = 0;
      base = frame = fullFrame(size);
      measure();
      zoom(1);
      report();
    },
    /**
     * Choisit le format du cadre (CAD-03).
     * @param {string} name `free`, ou une clé de `FORMATS`
     * @param {boolean} [wide] en largeur ; sinon, dans le sens du cadre, ou de la photo si le cadre est carré
     */
    setFormat(name, wide = base.w === base.h ? size.w > size.h : base.w > base.h) {
      const options = name === 'free' ? [0] : ratios(name, size);
      gesture = null;
      format = name;
      ratio = options.find(r => r > 1 === wide) ?? options[0];
      if (ratio) frame = shapeFrame(base, ratio, size);
      else base = frame; // le cadre redevient libre là où il est
      view = follow(view, frame, size, box);
      draw();
      report();
    },
    /** Met le même format en largeur, ou en hauteur. */
    setWide(wide) { this.setFormat(format, wide); },
    /** Tourne la photo d'un quart de tour, 1 vers la droite ou -1 vers la gauche ; le cadre suit (CAD-04). */
    turn(way) {
      gesture = null;
      [frame, base] = [frame, base].map(f => turnFrame(f, size, way));
      size = turnSize(size, way);
      turns = (turns + way + 4) % 4;
      if (ratio) ratio = 1 / ratio;
      const scale = viewScale(view, size, box);
      view = follow({ zoom: view.zoom, x: frame.x + frame.w / 2 - box.w / scale / 2, y: frame.y + frame.h / 2 - box.h / scale / 2 }, frame, size, box);
      draw();
      report();
    },
    /** Redessine quand la zone a changé de taille ; le cadre reste le même. */
    resize() {
      if (!photo) return;
      measure();
      view = follow(view, frame, size, box);
      draw();
      report();
    },
    arrow,
    zoomIn() { zoom(view.zoom * ZOOM_STEP); report(); },
    zoomOut() { zoom(view.zoom / ZOOM_STEP); report(); },
    /** Libère l'aperçu. */
    close() { photo = null; },
    get frame() { return frame; },
    /** La taille de la photo tournée. */
    get size() { return size; },
    get turns() { return turns; }
  };
}
