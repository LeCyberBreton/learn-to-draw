// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Traitement d'image classique, sans IA : niveaux de gris, flou, contours (Sobel), posterisation.
 * Fonctions pures sur des tableaux, testables sans navigateur. Une image en gris est un Float32Array (0 à 255).
 */

/**
 * Les niveaux de gris d'une image RGBA (luminance).
 * @param {Uint8ClampedArray} rgba
 * @returns {Float32Array}
 */
export function toGray(rgba) {
  const n = rgba.length >> 2, g = new Float32Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const a = rgba[j + 3] / 255; // un pixel transparent compte comme blanc
    g[i] = (0.299 * rgba[j] + 0.587 * rgba[j + 1] + 0.114 * rgba[j + 2]) * a + 255 * (1 - a);
  }
  return g;
}

/**
 * Un flou rapide : trois passes de flou en boîte, proche d'un flou gaussien.
 * @param {Float32Array} src
 * @param {number} w
 * @param {number} h
 * @param {number} r - rayon en pixels
 * @returns {Float32Array}
 */
export function blur(src, w, h, r) {
  r = Math.max(0, Math.round(r));
  if (!r) return src.slice();
  let a = src.slice(), b = new Float32Array(src.length);
  for (let pass = 0; pass < 3; pass++) {
    boxLine(a, b, w, h, r, 1, w);  // horizontal
    boxLine(b, a, h, w, r, w, 1);  // vertical
  }
  return a;
}

/** Un flou en boîte sur chaque ligne (step : pas entre deux pixels de la ligne, stride : entre deux lignes). */
function boxLine(src, dst, len, lines, r, step, stride) {
  const k = 2 * r + 1;
  for (let l = 0; l < lines; l++) {
    const o = l * stride;
    const at = i => src[o + Math.min(len - 1, Math.max(0, i)) * step];
    let s = 0;
    for (let i = -r; i <= r; i++) s += at(i);
    for (let i = 0; i < len; i++) {
      dst[o + i * step] = s / k;
      s += at(i + r + 1) - at(i - r);
    }
  }
}

/**
 * Le gradient de Sobel : force et direction des contours.
 * @param {Float32Array} g
 * @param {number} w
 * @param {number} h
 * @returns {{mag: Float32Array, gx: Float32Array, gy: Float32Array}}
 */
export function sobel(g, w, h) {
  const mag = new Float32Array(w * h), gx = new Float32Array(w * h), gy = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const tl = g[i - w - 1], t = g[i - w], tr = g[i - w + 1], l = g[i - 1], r = g[i + 1], bl = g[i + w - 1], b = g[i + w], br = g[i + w + 1];
      gx[i] = tr + 2 * r + br - tl - 2 * l - bl;
      gy[i] = bl + 2 * b + br - tl - 2 * t - tr;
      mag[i] = Math.hypot(gx[i], gy[i]);
    }
  }
  return { mag, gx, gy };
}

/**
 * Garde seulement le sommet de chaque contour (suppression des non-maxima, comme Canny) : des traits fins.
 * @returns {Float32Array}
 */
export function thin({ mag, gx, gy }, w, h) {
  const out = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, m = mag[i];
      if (!m) continue;
      const a = Math.atan2(gy[i], gx[i]) * 180 / Math.PI, d = (a + 180) % 180;
      const o = d < 22.5 || d >= 157.5 ? 1 : d < 67.5 ? w + 1 : d < 112.5 ? w : w - 1;
      if (m >= mag[i + o] && m >= mag[i - o]) out[i] = m;
    }
  }
  return out;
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
 * Les contours simplifiés : flou, Sobel, traits affinés, double seuil, petits bouts retirés, puis épaissis pour l'écran.
 * @param {Float32Array} g - niveaux de gris
 * @param {number} w
 * @param {number} h
 * @param {number} detail - de 1 (très simple) à 5 (très détaillé)
 * @returns {Uint8Array} 1 sur un trait, 0 ailleurs
 */
export function edges(g, w, h, detail) {
  const size = Math.max(w, h);
  const t = thin(sobel(blur(g, w, h, size / 500 * (7 - detail)), w, h), w, h);
  const hi = Math.max(4, quantile(t, 1 - (0.08 + detail * 0.07), true)), lo = hi * 0.45;
  // Double seuil : un pixel faible est gardé s'il touche un trait fort.
  const out = new Uint8Array(w * h), stack = [];
  for (let i = 0; i < t.length; i++) if (t[i] >= hi && !out[i]) { out[i] = 1; stack.push(i); }
  while (stack.length) {
    const i = stack.pop();
    for (const o of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) {
      const j = i + o;
      if (j >= 0 && j < t.length && !out[j] && t[j] >= lo) { out[j] = 1; stack.push(j); }
    }
  }
  dropSpecks(out, w, h, Math.round(size / 25 * (6 - detail) / 3));
  return dilate(out, w, h, Math.max(0, Math.round(size / 450)));
}

/** Épaissit les traits de r pixels. */
export function dilate(mask, w, h, r) {
  if (!r) return mask;
  const out = new Uint8Array(mask.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!mask[y * w + x]) continue;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < w && ny < h && dx * dx + dy * dy <= r * r) out[ny * w + nx] = 1;
    }
  }
  return out;
}

/**
 * Retire les taches de moins de min pixels (voisinage 8).
 * @param {Uint8Array} mask
 * @param {number} w
 * @param {number} h
 * @param {number} min
 * @returns {Uint8Array}
 */
export function dropSpecks(mask, w, h, min) {
  const seen = new Uint8Array(mask.length), stack = new Int32Array(mask.length), comp = [];
  for (let s = 0; s < mask.length; s++) {
    if (!mask[s] || seen[s]) continue;
    let top = 0;
    stack[top++] = s; seen[s] = 1; comp.length = 0;
    while (top) {
      const i = stack[--top], x = i % w, y = (i / w) | 0;
      comp.push(i);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (mask[j] && !seen[j]) { seen[j] = 1; stack[top++] = j; }
      }
    }
    if (comp.length < min) for (const i of comp) mask[i] = 0;
  }
  return mask;
}

/**
 * Réduit l'image à quelques tons : les tons les plus représentatifs (k-moyennes sur l'histogramme),
 * pour qu'un sujet de ton moyen ne se fonde pas dans le fond.
 * @param {Float32Array} g
 * @param {number} levels - 2, 3…
 * @returns {Uint8Array} 0 (le plus foncé) à levels - 1 (le plus clair)
 */
export function posterize(g, levels) {
  const hist = new Float64Array(256);
  for (let i = 0; i < g.length; i++) hist[Math.max(0, Math.min(255, Math.round(g[i])))]++;
  let c = [];
  for (let k = 0; k < levels; k++) c.push(quantile(g, (k + 0.5) / levels));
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
  c.sort((a, b) => a - b);
  const thr = c.slice(1).map((v, k) => (c[k] + v) / 2);
  const out = new Uint8Array(g.length);
  for (let i = 0; i < g.length; i++) {
    let l = 0;
    while (l < thr.length && g[i] > thr[l]) l++;
    out[i] = l;
  }
  return out;
}

/**
 * Les grandes formes : un flou fort, puis deux ou trois tons.
 * @param {Float32Array} g
 * @param {number} w
 * @param {number} h
 * @param {number} levels
 * @returns {Uint8Array}
 */
export function shapes(g, w, h, levels) {
  return posterize(blur(g, w, h, Math.max(w, h) / 70), levels);
}

/**
 * Le nombre de lignes de la grille pour un nombre de colonnes, avec des cases carrées.
 * @param {number} w
 * @param {number} h
 * @param {number} cols
 * @returns {number}
 */
export function gridRows(w, h, cols) {
  return Math.max(1, Math.round(cols * h / w));
}
