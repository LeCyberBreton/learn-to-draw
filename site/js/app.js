// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'appli : niveau, accueil, réglages, vie privée, choix de la photo, recadrage, analyse, rendu final, étapes guidées. Tout se passe sur l'appareil.
 */
import { AGES, EXPS, TONE_COUNTS, toneStep } from './levels.js';
import { text, stepTexts, scaleTexts, errorText, durationText, paperText, offlineText, ageTexts, expTexts } from './texts.js';
import { cellSize, greyOf, gridRows, laidScale, toGray, toneSpots } from './image.js';
import { openAnalysis } from './runner.js';
import { cropPhoto, cropPreview, maxSide, openPhoto } from './photo.js';
import { fullFrame, isFull, ratios, turnFrame, turnSize } from './crop.js';
import { createCropper } from './cropper.js';
import { example } from './examples.js';
import { sampleCanvas } from './sample.js';
import { setupInstall } from './install.js';
import { canOffer, watchUpdates } from './update.js';
import { offlineStatus } from './offline.js';
import { afterLevel, afterSettings, beforeAnalysis, firstScreen, showsSettingsButton } from './screens.js';

const $ = id => document.getElementById(id);
const PROFILE_KEY = 'dessin-profil';
const SMALL = 640; // largeur du petit rendu final, en pixels : assez pour un écran très fin
const NOTICE_MS = 10000; // au moins 8 secondes (ACC-10)

/** L'état de l'appli. */
const st = {
  age: 'adulte', exp: 'debutant',
  step: 0,
  img: null,        // { file, rgba, gray, w, h, cols, rows, levels, colored, tones, mm, analysis } ; colored : rendu final en couleurs (IMG-11) ; levels : nombre de tons de l'âge ; tones : celui que la personne a choisi pour ce projet (NIV-13) ; mm : pixels par millimètre de papier ; file : la photo d'origine, en mémoire vive seulement (ANA-01) ; analysis : de `openAnalysis`
  photo: null,      // { file, canvas, width, height } : la photo en cours de recadrage ; canvas : son aperçu réduit
  opening: null,    // le fichier en cours d'ouverture
  grid: true, flip: false, orig: false, detail: 3,
  painted: null,    // { key, id, data, spots } : la dernière vue peinte ; spots : où écrire les numéros des tons ; `analysis` garde les vues calculées (ANA-17)
  screen: '',       // l'écran affiché
  from: '',         // l'écran d'où les réglages ont été ouverts
  privacyFrom: '',  // l'écran d'où la vie privée a été ouverte
  offline: null,    // l'état des fichiers gardés, ou null s'il est inconnu
  noticed: false,   // le message hors connexion a déjà été montré
  known: false,     // le niveau a déjà été choisi
  update: false     // une nouvelle version attend l'accord
};

// ---------- Écrans ----------

/** Affiche un seul écran. */
function show(id) {
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  $('b-settings').hidden = !showsSettingsButton(id);
  st.screen = id;
  photoError('');
  setOpening(null); // changer d'écran abandonne la photo en cours d'ouverture
  syncUpdate();
  window.scrollTo(0, 0);
}

/** Affiche un écran à la demande de la personne : le focus va à son titre, que les lecteurs d'écran lisent (ACC-08). */
function go(id) {
  show(id);
  focusTitle();
}

/** Place le focus sur le titre de l'écran affiché, et la page en haut. */
function focusTitle() {
  document.querySelector(`#${st.screen} h2`).focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

/** Remplit les textes de la page, au ton de l'âge : `data-t` pour le contenu, `data-t-label` pour les lecteurs d'écran. */
function fillTexts() {
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = text(el.dataset.t, st.age);
  for (const el of document.querySelectorAll('[data-t-label]')) el.setAttribute('aria-label', text(el.dataset.tLabel, st.age));
  $('level-now').textContent = text('levelNow', st.age, { age: ageTexts[st.age].label, exp: expTexts[st.exp].label });
  $('privacy-erase').textContent = text('privacyErase', st.age, { site: location.host });
  fillOffline();
}

// ---------- Réglages ----------

function openSettings() {
  st.from = st.screen;
  go('s-reglages');
  checkOffline();
}

/** Revient là où la personne était, à la même étape si une leçon est ouverte. */
function closeSettings() {
  const id = afterSettings(st.from, st.img !== null);
  go(id);
  if (id === 's-lecon') renderStep();
  if (id === 's-cadre') cropper.resize(); // l'âge a pu changer la taille des poignées et le ton
}

// ---------- Vie privée ----------

function openPrivacy() {
  st.privacyFrom = st.screen;
  go('s-vieprivee');
}

// ---------- Hors connexion ----------

function fillOffline() {
  $('offline-now').textContent = offlineText(st.offline, st.age);
  $('offline-help').hidden = Boolean(st.offline?.ready);
}

/** Demande l'état des fichiers gardés et l'affiche dans les réglages (OFF-02). */
async function checkOffline() {
  st.offline = await offlineStatus(navigator.serviceWorker);
  fillOffline();
}

/** Rassure une fois par ouverture quand la connexion manque, seulement si tout est gardé (OFF-05). */
async function noticeOffline() {
  if (navigator.onLine || st.noticed) return;
  await checkOffline();
  if (navigator.onLine || st.noticed || !st.offline?.ready) return;
  st.noticed = true;
  $('offline').hidden = false;
  syncUpdate();
  setTimeout(() => { // il reste jusqu'à sa fermeture pour les seniors, ou si le clavier est dessus
    if (st.age !== 'senior' && !$('offline').contains(document.activeElement)) closeNotice();
  }, NOTICE_MS);
}

function closeNotice() {
  $('offline').hidden = true;
  syncUpdate();
}

function setupOffline() {
  $('b-offline').addEventListener('click', () => {
    closeNotice();
    document.querySelector('main').focus({ preventScroll: true }); // le bouton disparaît : le clavier repart de l'écran
  });
  addEventListener('offline', noticeOffline);
  noticeOffline();
  navigator.serviceWorker?.ready.then(checkOffline); // la première installation vient de finir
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

/** Une liste de choix à une seule réponse : des boutons radio du navigateur, avec leurs touches fléchées (ACC-11). */
function choices(box, texts, key, onChange = () => { }) {
  box.innerHTML = Object.entries(texts).map(([k, v]) =>
    `<label class="choice"><input type="radio" name="${key}" value="${k}"${k === st[key] ? ' checked' : ''}><b>${v.label}</b><small>${v.sub}</small></label>`).join('');
  box.addEventListener('change', e => {
    st[key] = e.target.value;
    document.documentElement.dataset.age = st.age;
    onChange();
    e.target.closest('.choice').scrollIntoView({ block: 'nearest' }); // la taille du texte a pu changer : le choix reste visible
  });
}

// ---------- Photo ----------

/**
 * Prépare l'image de la leçon : recadrée au centre pour que les cases de la grille soient carrées.
 * Les lignes se comptent sur les dimensions d'origine : le même nombre sur téléphone et sur tablette.
 */
function prepare(source, { width, height } = source, file = null) {
  const { width: sw, height: sh } = source;
  const { cols, tones: levels, colored } = AGES[st.age];
  const rows = gridRows(width, height, cols);
  // Recadrage au rapport cols / rows
  let cw = sw, ch = sw * rows / cols;
  if (ch > sh) { ch = sh; cw = sh * cols / rows; }
  const w = Math.round(cw), h = Math.round(ch);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(source, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, w, h);
  const rgba = ctx.getImageData(0, 0, w, h).data;
  dropImage();
  const mm = w / (cols * cellSize(cols, rows) * 10);
  st.img = { file, rgba, gray: toGray(rgba), w, h, cols, rows, levels, colored, tones: levels, mm, analysis: openAnalysis({ w, h, rgba, levels, mm, colored }) };
}

/** Oublie l'image de la leçon et arrête son analyse. */
function dropImage() {
  st.img?.analysis.close();
  st.img = null;
  st.painted = null;
  $('goal').hidden = true;
  for (const id of ['goal-cv', 'goal-small', 'goal-big']) $(id).width = 0; // libère le rendu final (PHO-04)
}

/** Ouvre une photo choisie par la personne, puis l'écran de recadrage (CAD-01). */
async function openFile(file) {
  if (!file) return;
  photoError('');
  setOpening(file);
  dropImage(); // la photo précédente est libérée avant d'ouvrir la suivante (ANA-01)
  closePhoto();
  try {
    const photo = await openPhoto(file, maxSide(screen.width, screen.height));
    if (st.opening !== file) return; // une autre photo ou un autre écran a été choisi entre-temps
    st.photo = { file, ...photo };
    go('s-cadre');
    cropper.open(photo.canvas, photo);
  } catch (e) {
    if (st.opening !== file) return;
    setOpening(null);
    photoError(errorText(e.reason ?? 'photo', st.age));
  }
}

/** Retient la photo en cours d'ouverture et l'annonce : une grande photo peut prendre quelques secondes. */
function setOpening(file) {
  st.opening = file;
  for (const el of document.querySelectorAll('.wait')) el.textContent = file ? text('photoOpening', st.age) : '';
}

/** Affiche une erreur sous les boutons de l'écran photo ; un message vide l'efface. */
function photoError(msg) {
  $('photo-err').textContent = msg;
  $('photo-err').hidden = !msg;
}

// ---------- Recadrage ----------

/** Le cadre à l'écran, créé au démarrage. */
let cropper;

/** Dit ce que les flèches déplacent et ce que le cadre garde, pour les lecteurs d'écran aussi. */
function showCrop({ frame, size, part, format, ratio, turns }) {
  $('crop-part').textContent = text('cropPart', st.age, { part: text(part.dataset.tLabel, st.age) });
  const percent = (n, total) => Math.round(100 * n / total);
  const kept = isFull(frame, size) ? text('cropFull', st.age) : text('cropNow', st.age, {
    w: percent(frame.w, size.w), h: percent(frame.h, size.h), x: percent(frame.x, size.w), y: percent(frame.y, size.h)
  });
  const turned = ['', text('cropTurned1', st.age), text('cropTurned2', st.age), text('cropTurned3', st.age)][turns];
  $('crop-now').textContent = [kept, turned].join(' ').trim();
  // Un format qui ne tient pas dans la photo n'est pas proposé (UX-01) ; le sens ne se choisit que s'il y en a deux.
  const options = name => name === 'free' ? [0] : ratios(name, size);
  for (const b of document.querySelectorAll('[data-format]')) {
    b.hidden = !options(b.dataset.format).length;
    b.setAttribute('aria-pressed', String(b.dataset.format === format));
  }
  for (const [id, wide] of [['t-wide', true], ['t-tall', false]]) {
    $(id).hidden = options(format).length < 2;
    $(id).setAttribute('aria-pressed', String(ratio > 1 === wide));
  }
}

/** Libère la photo en cours de recadrage. */
function closePhoto() {
  st.photo = null;
  cropper.close();
}

/** Analyse la partie gardée, puis ouvre la leçon. */
async function keepFrame(frame) {
  if (st.opening) return; // déjà demandé
  const { file, canvas } = st.photo;
  const { size, turns } = cropper;
  const part = turnFrame(frame, size, -turns); // le même cadre, sur la photo d'origine
  const preview = () => cropPreview(canvas, part, turnSize(size, turns), turns);
  let source = canvas;
  if (isFull(frame, size)) {
    if (turns) source = preview();
  } else {
    setOpening(file);
    try {
      source = await cropPhoto(file, maxSide(screen.width, screen.height), part, turns);
    } catch (e) { // fichier devenu illisible ou mémoire pleine : l'aperçu suffit pour continuer
      source = preview();
    }
    if (st.opening !== file) return; // la personne a quitté l'écran entre-temps
  }
  prepare(source, { width: frame.w, height: frame.h }, file);
  analyse();
}

function setupCrop() {
  cropper = createCropper($('crop'), showCrop);
  for (const [id, dx, dy] of [['t-left', -1, 0], ['t-up', 0, -1], ['t-down', 0, 1], ['t-right', 1, 0]]) {
    $(id).addEventListener('click', () => cropper.arrow(dx, dy));
  }
  $('t-in').addEventListener('click', () => cropper.zoomIn());
  $('t-out').addEventListener('click', () => cropper.zoomOut());
  $('t-turn-left').addEventListener('click', () => cropper.turn(-1));
  $('t-turn-right').addEventListener('click', () => cropper.turn(1));
  $('t-reset').addEventListener('click', () => cropper.reset());
  for (const b of document.querySelectorAll('[data-format]')) b.addEventListener('click', () => cropper.setFormat(b.dataset.format));
  $('t-wide').addEventListener('click', () => cropper.setWide(true));
  $('t-tall').addEventListener('click', () => cropper.setWide(false));
  $('b-crop').addEventListener('click', () => keepFrame(cropper.frame));
  $('b-whole').addEventListener('click', () => keepFrame(fullFrame(cropper.size)));
  $('b-crop-back').addEventListener('click', () => { closePhoto(); go('s-photo'); });
}

// ---------- Analyse ----------

/** Analyse l'image préparée, puis ouvre la leçon. La photo en recadrage reste ouverte jusque-là, pour y revenir. */
async function analyse() {
  const { img } = st;
  resetDetail();
  showProgress(0);
  go('s-analyse');
  try {
    await img.analysis.result(st.detail, part => { if (st.img === img) showProgress(part); });
  } catch (e) {
    if (st.img !== img) return; // annulée
    $('fail-text').textContent = errorText('analysis', st.age);
    $('b-fail-crop').hidden = !st.photo; // l'image d'exemple ne se recadre pas (CAD-01)
    go('s-echec');
    return;
  }
  if (st.img !== img) return;
  closePhoto();
  paintGoal(img.analysis.peek('target'));
  go('s-modele');
}

/** Avance la barre ; le texte, lu par les lecteurs d'écran, change seulement tous les quarts (ACC-08). */
function showProgress(part) {
  $('progress').value = part;
  const now = text('analysisNow', st.age, { percent: Math.floor(part * 4) * 25 });
  if ($('progress-now').textContent !== now) $('progress-now').textContent = now;
}

/** Arrête l'analyse et revient à l'écran d'où elle est partie : le recadrage, cadre compris, ou le choix de photo (ANA-03). */
function leaveAnalysis() {
  dropImage();
  go(beforeAnalysis(st.photo !== null));
  if (st.photo) cropper.resize();
}

/** Après un échec, la leçon calcule chaque vue à son étape, dans la page ; celle qui échoue laisse voir la photo (ANA-07). Le rendu final s'affiche s'il est prêt. */
function skipAnalysis() {
  const { img } = st, { w, h, rgba, levels, mm, colored } = img;
  img.analysis.close();
  img.analysis = openAnalysis({ w, h, rgba, levels, mm, colored }, { spawn: null });
  closePhoto();
  startLesson();
  img.analysis.view('target').then(target => { if (st.img === img) paintGoal(target); }, () => { });
}

function setupAnalysis() {
  $('b-cancel').addEventListener('click', leaveAnalysis);
  $('b-fail-crop').addEventListener('click', leaveAnalysis);
  $('b-fail-photo').addEventListener('click', () => { dropImage(); closePhoto(); go('s-photo'); });
  $('b-fail-go').addEventListener('click', skipAnalysis);
}

// ---------- Rendu final ----------

/** Peint une fois le dessin à atteindre (IMG-11) : en grand avant la première étape, et en petit à côté de chacune. */
function paintGoal(target) {
  const { w, h, colored } = st.img, full = $('goal-cv'), small = $('goal-small');
  const image = new ImageData(w, h), d = image.data;
  for (let i = 0; i < w * h; i++) {
    for (let c = 0; c < 3; c++) d[i * 4 + c] = target[colored ? i * 3 + c : i];
    d[i * 4 + 3] = 255;
  }
  full.width = w; full.height = h;
  full.getContext('2d').putImageData(image, 0, 0);
  small.width = Math.min(w, SMALL); small.height = Math.round(h * small.width / w);
  const ctx = small.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(full, 0, 0, small.width, small.height);
  $('goal').hidden = false;
  if (st.screen === 's-lecon') draw(); // il prend de la place à côté de l'étape
}

/** Dessine le rendu final en grand, avec la grille si l'étape la montre, et dans le même sens qu'elle. */
function drawGoal() {
  const cv = $('goal-big'), { w, h } = st.img;
  cv.width = w; cv.height = h; // ses proportions fixent sa largeur à l'écran, lue ensuite par `drawFramed()`
  if (st.grid) drawFramed(cv, (ctx, M) => ctx.drawImage($('goal-cv'), M, M));
  else cv.getContext('2d').drawImage($('goal-cv'), 0, 0);
  cv.classList.toggle('flip', st.flip);
}

function setupGoal() {
  $('b-goal-back').addEventListener('click', () => go('s-photo'));
  $('b-goal-go').addEventListener('click', startLesson);
  $('b-goal-big').addEventListener('click', () => { $('d-goal').showModal(); drawGoal(); });
}

// ---------- Leçon ----------

const steps = () => AGES[st.age].steps;

/** Remet le détail des contours à la valeur de l'expérience (NIV-05). */
function resetDetail() {
  st.detail = EXPS[st.exp].detail;
  $('t-detail').value = String(st.detail);
}

function startLesson() {
  st.step = 0;
  resetDetail();
  show('s-lecon');
  renderStep();
}

/** Affiche l'étape en cours : textes, exemple, image ; le focus va à son titre. */
function renderStep() {
  const id = steps()[st.step];
  const txt = stepTexts(id, st.step, st.age, st.img.tones);
  st.grid = EXPS[st.exp].gridOn.includes(id);
  st.orig = false;
  $('dots').innerHTML = steps().map((s, i) =>
    `<li ${i === st.step ? 'class="now" aria-current="step"' : i < st.step ? 'class="done"' : ''}><span>${i + 1}</span><b>${stepTexts(s, i, st.age).title}</b></li>`).join('');
  $('st-count').textContent = txt.count;
  $('st-name').textContent = txt.title;
  $('st-dur').textContent = durationText(st.age);
  $('st-why').textContent = txt.why;
  $('st-extra').textContent = EXPS[st.exp].extra ? txt.extra : '';
  $('st-extra').hidden = !EXPS[st.exp].extra;
  $('st-paper').textContent = paperText(st.img.cols, st.img.rows, st.age);
  $('st-paper').hidden = !(st.step === 0);
  $('t-detail-w').hidden = id !== 'contours';
  $('scale').hidden = id !== toneStep(st.age);
  $('tones').hidden = id !== 'valeurs'; // les enfants gardent leurs trois tons (NIV-06)
  $('prev-name').textContent = st.step === 0 ? text('otherPhoto', st.age) : text('back', st.age);
  $('next-name').textContent = st.step === steps().length - 1 ? text('finish', st.age) : text('nextStep', st.age);
  showTones();
  focusTitle();
}

/** Affiche ce qui dépend du nombre de tons : consigne, termes expliqués, exemple, échelle de gris, choix et image. */
function showTones() {
  const id = steps()[st.step], { tones } = st.img;
  const { tip, terms } = stepTexts(id, st.step, st.age, tones);
  $('st-tip').textContent = tip;
  $('st-terms').replaceChildren(...terms.map(t => Object.assign(document.createElement('li'), { textContent: t })));
  $('st-terms').hidden = !terms.length;
  $('st-ex').innerHTML = example(id, tones);
  const greys = toneGreys(tones);
  $('scale-list').innerHTML = scaleTexts(st.age, tones).map((name, k) =>
    `<li><svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><rect width="1" height="1" fill="rgb(${greys[k]},${greys[k]},${greys[k]})"/></svg><span>${name}</span></li>`).join('');
  for (const b of document.querySelectorAll('[data-tones]')) b.setAttribute('aria-pressed', String(Number(b.dataset.tones) === tones));
  draw();
}

/** Change le nombre de tons du projet (NIV-13). Si le calcul échoue, l'ancien nombre revient avec son image. */
async function setTones(count) {
  const { img } = st, before = img.tones;
  if (count === before) return;
  img.tones = count;
  showTones();
  try {
    await img.analysis.view('tones', count);
  } catch (e) {
    if (st.img !== img || img.tones !== count) return; // une autre photo ou un autre choix entre-temps
    img.tones = before;
    if (st.screen === 's-lecon') showTones();
  }
}

/** Dessine la vue de l'étape, puis la grille. */
function draw() {
  const { data, spots } = view(st.orig ? 'photo' : steps()[st.step]);
  drawFramed($('cv'), (ctx, M) => ctx.putImageData(data, M, M), spots);
  for (const b of ['t-grid', 't-flip', 't-orig']) $(b).setAttribute('aria-pressed', String({ 't-grid': st.grid, 't-flip': st.flip, 't-orig': st.orig }[b]));
  for (const id of ['cv', 'goal-small']) $(id).classList.toggle('flip', st.flip);
}

/** Dessine une image dans sa marge, puis la grille si elle est affichée et les numéros des tons. */
function drawFramed(cv, paint, spots = []) {
  const { w, h, cols, rows } = st.img;
  // Les lettres et les numéros ont à l'écran la taille du texte (SEN-01) : la marge en dépend.
  const letter = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const shown = cv.clientWidth || cv.width; // la largeur de l'image à l'écran, marge comprise ; 0 dans une fenêtre réduite à rien
  const margin = Math.min(letter * 1.4, shown / 5);
  const M = Math.round(margin * w / (shown - margin));
  cv.width = w + M; cv.height = h + M;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, cv.width, cv.height);
  paint(ctx, M);
  const line = Math.max(w / 350, 1.5 * M / margin); // au moins 1,5 px à l'écran
  if (st.grid) drawGrid(ctx, M, line, w, h, cols, rows);
  drawNumbers(ctx, M, spots);
}

/** Le numéro de son ton sur chaque tache assez grande, à la taille des lettres de la grille (NIV-07). */
function drawNumbers(ctx, M, spots) {
  const size = Math.round(M / 1.4);
  ctx.font = `600 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size / 4;
  ctx.strokeStyle = '#FFFFFF'; // un bord blanc garde le numéro lisible sur tous les gris (ACC-07)
  ctx.fillStyle = '#2A2522';
  for (const { x, y, tone, room } of spots) {
    if (room < size * 0.8) continue;
    ctx.strokeText(String(tone + 1), M + x, M + y);
    ctx.fillText(String(tone + 1), M + x, M + y);
  }
}

/** La grille numérotée : lettres pour les colonnes, numéros pour les lignes. */
function drawGrid(ctx, M, line, w, h, cols, rows) {
  const cell = w / cols;
  ctx.beginPath();
  for (let i = 0; i <= cols; i++) { ctx.moveTo(M + i * cell, M); ctx.lineTo(M + i * cell, M + h); }
  for (let j = 0; j <= rows; j++) { ctx.moveTo(M, M + j * h / rows); ctx.lineTo(M + w, M + j * h / rows); }
  // Un bord blanc sous le trait garde la grille visible sur une image foncée (ACC-07).
  for (const [color, width] of [['#FFFFFF', line * 2], ['#AD5A4D', line]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.fillStyle = '#6B3A31';
  ctx.font = `600 ${Math.round(M / 1.4)}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < cols; i++) ctx.fillText(String.fromCharCode(65 + i), M + (i + 0.5) * cell, M / 2);
  for (let j = 0; j < rows; j++) ctx.fillText(String(j + 1), M / 2, M + (j + 0.5) * h / rows);
}

/** La vue de l'analyse qui sert à chaque étape. */
const VIEWS = { formes: 'forms', contours: 'lines', valeurs: 'tones' };

/** Le réglage dont dépend chaque vue : le détail des traits, ou le nombre de tons. */
const setting = name => name === 'tones' ? st.img.tones : st.detail;

/** Les gris de l'échelle, du plus clair au plus foncé : les mêmes dans l'image et dans les pastilles (NIV-07). */
const toneGreys = count => laidScale(count).map(greyOf);

/** Demande une vue qui manque, puis redessine. Si elle échoue, la leçon continue avec ce qui est affiché (ANA-07). */
function fetchView(name) {
  const { img } = st;
  img.analysis.view(name, setting(name)).then(() => { if (st.img === img && st.screen === 's-lecon') draw(); }, () => { });
}

/** Une vue peinte : ses pixels, et où écrire les numéros des tons quand l'échelle l'accompagne. En attendant l'analyse : la même vue avec l'ancien réglage, sinon la photo en gris pâle. */
function view(id) {
  const key = VIEWS[id] ? `${id}${setting(VIEWS[id])}` : id;
  if (st.painted?.key === key) return st.painted;
  const { w, h, gray, rgba, tones: count, analysis } = st.img;
  const found = VIEWS[id] && analysis.peek(VIEWS[id], setting(VIEWS[id]));
  if (VIEWS[id] && !found) {
    fetchView(VIEWS[id]);
    return st.painted?.id === id ? st.painted : view('grille');
  }
  const out = new ImageData(w, h);
  const d = out.data;
  const pixels = new Uint32Array(d.buffer); // un gris opaque s'écrit d'un coup, au lieu de quatre
  const paint = (i, v) => { pixels[i] = 0xFF000000 | v * 0x010101; };
  if (id === 'photo' || id === 'couleurs') d.set(rgba);
  else if (id === 'grille') { // la grille se trace sur la photo, en gris pâle
    for (let i = 0; i < gray.length; i++) paint(i, Math.round(255 - (255 - gray[i]) * 0.45));
  } else if (id === 'formes') {
    const s = found, tones = id === toneStep(st.age) ? toneGreys(count) : [255, 205, 140]; // avec l'échelle, ses gris
    for (let i = 0; i < s.length; i++) {
      const x = i % w;
      const edge = (x + 1 < w && s[i + 1] !== s[i]) || (i + w < s.length && s[i + w] !== s[i]);
      paint(i, edge ? 40 : tones[s[i]]);
    }
  } else if (id === 'contours') {
    for (let i = 0; i < found.length; i++) paint(i, found[i] ? 42 : Math.round(255 - (255 - gray[i]) * 0.12));
  } else if (id === 'valeurs') {
    const tones = toneGreys(count);
    for (let i = 0; i < found.length; i++) paint(i, tones[found[i]]);
  }
  st.painted = { key, id, data: out, spots: id === toneStep(st.age) ? toneSpots(found, w, h) : [] };
  return st.painted;
}

// ---------- Mise à jour ----------

/** Montre le bandeau si une nouvelle version attend, jamais pendant la leçon, et un seul message à la fois (SEN-06). */
function syncUpdate() {
  $('update').hidden = !(st.update && canOffer(st.screen) && $('offline').hidden);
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
  st.known = loadProfile();
  document.documentElement.dataset.age = st.age;
  choices($('c-age'), ageTexts, 'age', fillTexts); // le ton change dès que l'âge est choisi (NIV-04)
  choices($('c-exp'), expTexts, 'exp', resetDetail);
  fillTexts();

  $('b-go').addEventListener('click', () => {
    saveProfile();
    fillTexts();
    const { cols, tones } = AGES[st.age];
    if (st.img && (st.img.cols !== cols || st.img.levels !== tones)) dropImage(); // la grille et les tons changent avec l'âge : recharger la photo
    const next = afterLevel(st.known);
    st.known = true;
    go(next);
  });
  $('b-project').addEventListener('click', () => go('s-photo'));
  for (const b of ['b-settings', 'b-home-settings']) $(b).addEventListener('click', openSettings);
  $('b-level').addEventListener('click', () => go('s-profil'));
  $('b-settings-back').addEventListener('click', closeSettings);
  for (const b of ['b-privacy', 'b-level-privacy']) $(b).addEventListener('click', openPrivacy);
  $('b-privacy-back').addEventListener('click', () => go(st.privacyFrom));
  $('b-home').addEventListener('click', () => go('s-accueil'));
  $('f-photo').addEventListener('change', e => { openFile(e.target.files[0]); e.target.value = ''; });
  $('b-sample').addEventListener('click', () => { prepare(sampleCanvas()); analyse(); });

  setupCrop();
  setupAnalysis();
  setupGoal();

  $('t-grid').addEventListener('click', () => { st.grid = !st.grid; draw(); });
  $('t-flip').addEventListener('click', () => { st.flip = !st.flip; draw(); });
  $('t-orig').addEventListener('click', () => { st.orig = !st.orig; draw(); });
  $('t-detail').addEventListener('input', e => { st.detail = Number(e.target.value); draw(); });

  $('tones-list').innerHTML = TONE_COUNTS.map(n => `<button class="chip" data-tones="${n}" aria-pressed="false">${n}</button>`).join('');
  for (const b of document.querySelectorAll('[data-tones]')) b.addEventListener('click', () => setTones(Number(b.dataset.tones)));

  $('b-prev').addEventListener('click', () => { if (st.step === 0) go('s-photo'); else { st.step--; renderStep(); } });
  $('b-next').addEventListener('click', () => {
    if (st.step < steps().length - 1) { st.step++; renderStep(); } else go('s-fin');
  });
  $('b-again').addEventListener('click', () => startLesson());
  $('b-new').addEventListener('click', () => go('s-photo'));
  // Tourner l'appareil ou zoomer change la taille de l'image : ses lettres ou son cadre sont redessinés.
  addEventListener('resize', () => { if (st.screen === 's-lecon') draw(); if ($('d-goal').open) drawGoal(); if (st.screen === 's-cadre') cropper.resize(); });

  show(firstScreen(st.known));
  setupInstall(() => st.age);
  setupUpdate();
  setupOffline();
}

boot();
