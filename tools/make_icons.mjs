// Génère les icônes PNG à partir de icons/icon.svg : node tools/make_icons.mjs
// SPDX-License-Identifier: AGPL-3.0-only
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

/** Un PNG à palette de 64 couleurs : ces aplats ne perdent rien de visible, et le site reste léger (NF-02). */
function encode(rgba, size) {
  const counts = new Map(), at = i => rgba[i * 4] * 2 ** 24 + rgba[i * 4 + 1] * 2 ** 16 + rgba[i * 4 + 2] * 2 ** 8 + rgba[i * 4 + 3];
  for (let i = 0; i < size * size; i++) counts.set(at(i), (counts.get(at(i)) ?? 0) + 1);
  const parts = v => [Math.floor(v / 2 ** 24), Math.floor(v / 2 ** 16) % 256, Math.floor(v / 2 ** 8) % 256, v % 256];
  const palette = [...counts].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 64).map(([v]) => parts(v));
  const nearest = new Map([...counts.keys()].map(v => {
    const gaps = palette.map(p => parts(v).reduce((sum, c, k) => sum + (c - p[k]) ** 2, 0));
    return [v, gaps.indexOf(Math.min(...gaps))];
  }));
  const rows = Buffer.alloc((size + 1) * size); // chaque ligne commence par son filtre, 0
  for (let i = 0; i < size * size; i++) rows[Math.floor(i / size) * (size + 1) + 1 + i % size] = nearest.get(at(i));
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size); head.writeUInt32BE(size, 4); head.set([8, 3, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('PLTE', Buffer.from(palette.flatMap(p => p.slice(0, 3)))),
    chunk('tRNS', Buffer.from(palette.map(p => p[3]))), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const svg = readFileSync(new URL('../site/icons/icon.svg', import.meta.url), 'utf8');
const b = await chromium.launch();
const p = await b.newPage();
for (const [name, size, pad] of [['icon-180', 180, 0], ['icon-192', 192, 0], ['icon-512', 512, 0], ['icon-512-maskable', 512, 0.1]]) {
  await p.setViewportSize({ width: size, height: size });
  // Maskable : fond plein et dessin réduit pour rester dans la zone sûre.
  const inner = pad ? `<div style="background:#AD5A4D;width:${size}px;height:${size}px;display:grid;place-items:center">${svg.replace('<svg ', `<svg width="${size * (1 - 2 * pad)}" `).replace('rx="112"', 'rx="0"')}</div>`
    : svg.replace('<svg ', `<svg width="${size}" height="${size}" `);
  await p.setContent(`<body style="margin:0;background:transparent">${inner}</body>`);
  const shot = (await p.screenshot({ omitBackground: !pad })).toString('base64');
  const rgba = await p.evaluate(async ([src, size]) => {
    const image = new Image(), canvas = new OffscreenCanvas(size, size), ctx = canvas.getContext('2d');
    image.src = `data:image/png;base64,${src}`;
    await image.decode();
    ctx.drawImage(image, 0, 0);
    return [...ctx.getImageData(0, 0, size, size).data];
  }, [shot, size]);
  writeFileSync(new URL(`../site/icons/${name}.png`, import.meta.url), encode(rgba, size));
}
await b.close();
