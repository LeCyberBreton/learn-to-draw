// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'image d'exemple, dessinée par le code (une poire et une tasse sur une table) : rien à télécharger.
 */

/** @returns {HTMLCanvasElement} */
export function sampleCanvas() {
  const c = document.createElement('canvas');
  c.width = 800; c.height = 600;
  const x = c.getContext('2d');
  const lin = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const rad = (cx, cy, r, stops) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };

  // Mur et table
  x.fillStyle = lin(0, 0, 0, 380, [[0, '#E9E1D8'], [1, '#CFC4B8']]);
  x.fillRect(0, 0, 800, 380);
  x.fillStyle = lin(0, 380, 0, 600, [[0, '#A87A55'], [1, '#7A5232']]);
  x.fillRect(0, 380, 800, 220);

  // Ombres portées
  x.fillStyle = 'rgba(40,25,10,.35)';
  x.beginPath(); x.ellipse(330, 470, 130, 22, 0, 0, Math.PI * 2); x.fill();
  x.beginPath(); x.ellipse(590, 455, 120, 20, 0, 0, Math.PI * 2); x.fill();

  // Poire : deux cercles fondus
  x.fillStyle = rad(270, 330, 190, [[0, '#E8E37A'], [0.55, '#B9B23C'], [1, '#5E5A12']]);
  x.beginPath();
  x.arc(300, 375, 95, 0, Math.PI * 2);
  x.arc(305, 250, 58, 0, Math.PI * 2);
  x.fill();
  x.beginPath(); x.moveTo(245, 290); x.quadraticCurveTo(250, 330, 215, 360); x.lineTo(395, 360); x.quadraticCurveTo(360, 330, 362, 285); x.closePath(); x.fill();
  // Queue et feuille
  x.strokeStyle = '#4A3018'; x.lineWidth = 9; x.lineCap = 'round';
  x.beginPath(); x.moveTo(305, 195); x.quadraticCurveTo(312, 165, 330, 150); x.stroke();
  x.fillStyle = '#4E7A2E';
  x.beginPath(); x.ellipse(360, 165, 34, 13, -0.5, 0, Math.PI * 2); x.fill();

  // Tasse
  x.fillStyle = lin(500, 0, 680, 0, [[0, '#F7F4F0'], [0.6, '#D9D2CA'], [1, '#8F877F']]);
  x.beginPath(); x.moveTo(500, 300); x.lineTo(680, 300); x.lineTo(665, 445); x.quadraticCurveTo(590, 470, 515, 445); x.closePath(); x.fill();
  x.strokeStyle = '#A59C93'; x.lineWidth = 18;
  x.beginPath(); x.arc(690, 365, 38, -1.2, 1.3); x.stroke();
  x.fillStyle = '#5B3A22';
  x.beginPath(); x.ellipse(590, 300, 90, 17, 0, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#EFEBE6'; x.lineWidth = 6;
  x.beginPath(); x.ellipse(590, 300, 90, 17, 0, 0, Math.PI * 2); x.stroke();
  return c;
}
