// Génère les icônes PNG à partir de icons/icon.svg : node tools/make_icons.mjs
// SPDX-License-Identifier: AGPL-3.0-only
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const svg = readFileSync(new URL('../site/icons/icon.svg', import.meta.url), 'utf8');
const b = await chromium.launch();
const p = await b.newPage();
for (const [name, size, pad] of [['icon-180', 180, 0], ['icon-192', 192, 0], ['icon-512', 512, 0], ['icon-512-maskable', 512, 0.1]]) {
  await p.setViewportSize({ width: size, height: size });
  // Maskable : fond plein et dessin réduit pour rester dans la zone sûre.
  const inner = pad ? `<div style="background:#AD5A4D;width:${size}px;height:${size}px;display:grid;place-items:center">${svg.replace('<svg ', `<svg width="${size * (1 - 2 * pad)}" `).replace('rx="112"', 'rx="0"')}</div>`
    : svg.replace('<svg ', `<svg width="${size}" height="${size}" `);
  await p.setContent(`<body style="margin:0;background:transparent">${inner}</body>`);
  await p.screenshot({ path: fileURLToPath(new URL(`../site/icons/${name}.png`, import.meta.url)), omitBackground: !pad });
}
await b.close();
