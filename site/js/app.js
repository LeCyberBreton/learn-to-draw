// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'appli : choix du niveau, choix de la photo, étapes guidées. Tout se passe sur l'appareil.
 */
import { AGES, EXPS } from './levels.js';
import { text, stepTexts, errorText, durationText, paperText, ageTexts, expTexts } from './texts.js';
import { toGray, edges, shapes, posterize, blur, gridRows } from './image.js';
import { example } from './examples.js';
import { sampleCanvas } from './sample.js';
import { setupInstall } from './install.js';
import { canOffer, watchUpdates } from './update.js';

const $ = id => document.getElementById(id);
const PROFILE_KEY = 'dessin-profil';
const MAX_SIDE = 900;

/** L'état de l'appli. */
const st = {
  age: 'adulte', exp: 'debutant',
  step: 0,
  img: null,        // { canvas, rgba, gray, w, h, cols, rows }
  grid: true, flip: false, orig: false, detail: 3,
  cache: {},        // les vues déjà calculées
  screen: '',       // l'écran affiché
  update: false     // une nouvelle version attend l'accord
};

// ---------- Écrans ----------

/** Affiche un seul écran. */
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  $('b-profil').hidden = id === 's-profil';
  st.screen = id;
  photoError('');
  syncUpdate();
  window.scrollTo(0, 0);
}

/** Remplit les textes de la page, au ton de l'âge : `data-t` pour le contenu, `data-t-label` pour les lecteurs d'écran. */
function fillTexts() {
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = text(el.dataset.t, st.age);
  for (const el of document.querySelectorAll('[data-t-label]')) el.setAttribute('aria-label', text(el.dataset.tLabel, st.age));
}

// ---------- Niveau ----------

function loadProfile() {
  try {
    const p = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
    if (p && AGES[p.age] && EXPS[p.exp]) { st.age = p.age; st.exp = p.exp; return true; }
  } catch (e) { /* profil illisible : on le redemande */ }
  return false;
}

function saveProfile() {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify({ age: st.age, exp: st.exp })); } catch (e) { /* stockage plein ou bloqué */ }
}

/** Une liste de choix à une seule réponse. */
function choices(box, texts, key, onChange = () => { }) {
  box.innerHTML = Object.entries(texts).map(([k, v]) =>
    `<button class="choice" role="radio" data-k="${k}"><b>${v.label}</b><small>${v.sub}</small></button>`).join('');
  const sync = () => {
    for (const b of box.children) b.setAttribute('aria-checked', String(b.dataset.k === st[key]));
    document.documentElement.dataset.age = st.age;
  };
  box.addEventListener('click', e => {
    const b = e.target.closest('.choice');
    if (!b) return;
    st[key] = b.dataset.k;
    sync();
    onChange();
  });
  sync();
}

// ---------- Photo ----------

/** Prépare l'image : réduite, recadrée au centre pour que les cases de la grille soient carrées. */
function prepare(source, sw, sh) {
  const cols = AGES[st.age].cols;
  const rows = gridRows(sw, sh, cols);
  // Recadrage au rapport cols / rows
  let cw = sw, ch = sw * rows / cols;
  if (ch > sh) { ch = sh; cw = sh * cols / rows; }
  const k = Math.min(1, MAX_SIDE / Math.max(cw, ch));
  const w = Math.round(cw * k), h = Math.round(ch * k);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, w, h);
  const rgba = ctx.getImageData(0, 0, w, h).data;
  st.img = { canvas, rgba, gray: toGray(rgba), w, h, cols, rows };
  st.cache = {};
}

/** Ouvre une photo choisie par la personne. */
async function openFile(file) {
  if (!file) return;
  photoError('');
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    prepare(bmp, bmp.width, bmp.height);
    bmp.close && bmp.close();
    startLesson();
  } catch (e) {
    photoError(errorText('photo', st.age));
  }
}

/** Affiche une erreur sous les boutons de l'écran photo ; un message vide l'efface. */
function photoError(msg) {
  $('photo-err').textContent = msg;
  $('photo-err').hidden = !msg;
}

// ---------- Leçon ----------

const steps = () => AGES[st.age].steps;

function startLesson() {
  st.step = 0;
  st.detail = EXPS[st.exp].detail;
  $('t-detail').value = String(st.detail);
  show('s-lecon');
  renderStep();
}

/** Affiche l'étape en cours : textes, exemple, image. */
function renderStep() {
  const id = steps()[st.step];
  const txt = stepTexts(id, st.step, st.age);
  st.grid = EXPS[st.exp].gridOn.includes(id);
  st.orig = false;
  $('dots').innerHTML = steps().map((s, i) =>
    `<li class="${i < st.step ? 'done' : i === st.step ? 'now' : ''}"><span>${i + 1}</span><b>${stepTexts(s, i, st.age).title}</b></li>`).join('');
  $('st-title').textContent = txt.heading;
  $('st-dur').textContent = durationText(st.age);
  $('st-tip').textContent = txt.tip;
  $('st-terms').replaceChildren(...txt.terms.map(t => Object.assign(document.createElement('li'), { textContent: t })));
  $('st-terms').hidden = !txt.terms.length;
  $('st-why').textContent = txt.why;
  $('st-extra').textContent = EXPS[st.exp].extra ? txt.extra : '';
  $('st-extra').hidden = !EXPS[st.exp].extra;
  $('st-ex').innerHTML = example(id);
  $('st-paper').textContent = paperText(st.img.cols, st.img.rows, st.age);
  $('st-paper').hidden = !(st.step === 0);
  $('t-detail-w').hidden = id !== 'contours';
  $('b-prev').textContent = st.step === 0 ? text('otherPhoto', st.age) : text('back', st.age);
  $('b-next').textContent = st.step === steps().length - 1 ? text('finish', st.age) : text('nextStep', st.age);
  draw();
}

/** Dessine la vue de l'étape, puis la grille. */
function draw() {
  const { w, h, cols, rows } = st.img;
  const id = st.orig ? 'photo' : steps()[st.step];
  const cv = $('cv');
  const M = Math.round(Math.max(w, h) / 22); // marge des lettres et numéros
  cv.width = w + M; cv.height = h + M;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.putImageData(view(id), M, M);
  for (const b of ['t-grid', 't-flip', 't-orig']) $(b).setAttribute('aria-pressed', String({ 't-grid': st.grid, 't-flip': st.flip, 't-orig': st.orig }[b]));
  cv.classList.toggle('flip', st.flip);
  if (st.grid) drawGrid(ctx, M, w, h, cols, rows);
}

/** La grille numérotée : lettres pour les colonnes, numéros pour les lignes. */
function drawGrid(ctx, M, w, h, cols, rows) {
  const cell = w / cols;
  ctx.strokeStyle = 'rgba(173, 90, 77, .85)';
  ctx.lineWidth = Math.max(1.5, w / 350);
  ctx.beginPath();
  for (let i = 0; i <= cols; i++) { ctx.moveTo(M + i * cell, M); ctx.lineTo(M + i * cell, M + h); }
  for (let j = 0; j <= rows; j++) { ctx.moveTo(M, M + j * h / rows); ctx.lineTo(M + w, M + j * h / rows); }
  ctx.stroke();
  ctx.fillStyle = '#6B3A31';
  ctx.font = `600 ${Math.round(M * 0.6)}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < cols; i++) ctx.fillText(String.fromCharCode(65 + i), M + (i + 0.5) * cell, M / 2);
  for (let j = 0; j < rows; j++) ctx.fillText(String(j + 1), M / 2, M + (j + 0.5) * h / rows);
}

/** Les pixels d'une vue, calculés une fois. */
function view(id) {
  const key = id === 'contours' ? `contours${st.detail}` : id;
  if (st.cache[key]) return st.cache[key];
  const { w, h, gray, rgba } = st.img;
  const out = new ImageData(w, h);
  const d = out.data;
  const paint = (i, v) => { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; };
  if (id === 'photo' || id === 'couleurs') d.set(rgba);
  else if (id === 'grille') { // la grille se trace sur la photo, en gris pâle
    for (let i = 0; i < gray.length; i++) paint(i, Math.round(255 - (255 - gray[i]) * 0.45));
  } else if (id === 'formes') {
    const s = shapes(gray, w, h, 3);
    const tones = [140, 205, 255];
    for (let i = 0; i < s.length; i++) {
      const x = i % w;
      const edge = (x + 1 < w && s[i + 1] !== s[i]) || (i + w < s.length && s[i + w] !== s[i]);
      paint(i, edge ? 40 : tones[s[i]]);
    }
  } else if (id === 'contours') {
    const e = edges(gray, w, h, st.detail);
    for (let i = 0; i < e.length; i++) paint(i, e[i] ? 42 : Math.round(255 - (255 - gray[i]) * 0.12));
  } else if (id === 'valeurs') {
    const p = posterize(blur(gray, w, h, Math.max(w, h) / 250), 3);
    const tones = [110, 181, 255];
    for (let i = 0; i < p.length; i++) paint(i, tones[p[i]]);
  }
  return (st.cache[key] = out);
}

// ---------- Mise à jour ----------

/** Montre le bandeau si une nouvelle version attend, jamais pendant la leçon. */
function syncUpdate() {
  $('update').hidden = !(st.update && canOffer(st.screen));
}

/** Prévient d'une nouvelle version ; elle ne s'installe qu'avec « Recharger » (OFF-04). */
async function setupUpdate() {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  try {
    let later = false;
    const updates = await watchUpdates(navigator.serviceWorker,
      () => { st.update = !later; syncUpdate(); }, () => location.reload());
    $('b-update').addEventListener('click', updates.accept);
    $('b-later').addEventListener('click', () => {
      later = true;
      st.update = false;
      syncUpdate();
      document.querySelector('main').focus(); // le bouton disparaît : le clavier repart de l'écran
    });
    // Une appli installée peut rester ouverte des jours : on vérifie à chaque retour.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) updates.check(); });
  } catch (e) { /* sans service worker, l'appli marche quand même en ligne */ }
}

// ---------- Démarrage ----------

function boot() {
  const known = loadProfile();
  document.documentElement.dataset.age = st.age;
  choices($('c-age'), ageTexts, 'age', fillTexts); // le ton change dès que l'âge est choisi (NIV-04)
  choices($('c-exp'), expTexts, 'exp');
  fillTexts();

  $('b-go').addEventListener('click', () => {
    saveProfile();
    fillTexts();
    if (st.img && st.img.cols !== AGES[st.age].cols) st.img = null; // la grille change avec l'âge : recharger la photo
    if (st.img) startLesson(); else show('s-photo');
  });
  $('b-profil').addEventListener('click', () => show('s-profil'));
  $('f-photo').addEventListener('change', e => { openFile(e.target.files[0]); e.target.value = ''; });
  $('b-sample').addEventListener('click', () => { const c = sampleCanvas(); prepare(c, c.width, c.height); startLesson(); });

  $('t-grid').addEventListener('click', () => { st.grid = !st.grid; draw(); });
  $('t-flip').addEventListener('click', () => { st.flip = !st.flip; draw(); });
  $('t-orig').addEventListener('click', () => { st.orig = !st.orig; draw(); });
  $('t-detail').addEventListener('input', e => { st.detail = Number(e.target.value); draw(); });

  $('b-prev').addEventListener('click', () => { if (st.step === 0) show('s-photo'); else { st.step--; renderStep(); window.scrollTo(0, 0); } });
  $('b-next').addEventListener('click', () => {
    if (st.step < steps().length - 1) { st.step++; renderStep(); window.scrollTo(0, 0); } else show('s-fin');
  });
  $('b-again').addEventListener('click', () => startLesson());
  $('b-new').addEventListener('click', () => show('s-photo'));

  show(known ? 's-photo' : 's-profil');
  setupInstall(() => st.age);
  setupUpdate();
}

boot();
