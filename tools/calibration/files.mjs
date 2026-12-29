// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Ce que le serveur de la page de calibrage répond (ANA-08). Il ne donne que des fichiers d'une liste fixe, et la page
 * n'a pas le droit d'ouvrir une connexion : une photo choisie ne peut pas en sortir.
 */
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
export const PAGE = '/tools/calibration/index.html';
const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript' };

/** Les seules adresses servies : la page, et les modules du site dont elle reprend le calcul. */
const served = new Set([PAGE, ...['style.css', 'page.js', 'calibration.js'].map(f => `/tools/calibration/${f}`),
  ...readdirSync(new URL('site/js/', root), { recursive: true }).map(f => `/site/js/${f.replaceAll('\\', '/')}`).filter(f => f.endsWith('.js'))]);

const HEADERS = {
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src blob:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store'
};

/**
 * La réponse à une demande.
 * @param {string} method
 * @param {string} address le chemin demandé, tel que reçu
 * @returns {{ status: number, headers: Record<string, string>, body: string | Buffer }}
 */
export function answer(method, address) {
  if (method !== 'GET') return { status: 405, headers: { ...HEADERS, Allow: 'GET' }, body: '' };
  const path = address.split('?')[0];
  if (path === '/') return { status: 302, headers: { ...HEADERS, Location: PAGE }, body: '' };
  if (!served.has(path)) return { status: 404, headers: HEADERS, body: '' };
  const type = `${TYPES[path.split('.').at(-1)]}; charset=utf-8`;
  return { status: 200, headers: { ...HEADERS, 'Content-Type': type }, body: readFileSync(new URL(`.${path}`, root)) };
}
