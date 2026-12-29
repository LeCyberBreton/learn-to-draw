// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'appli : niveau, accueil, réglages, vie privée, choix de la photo, recadrage, analyse, rendu final, étapes guidées. Tout se passe sur l'appareil.
 */
import { AGES, COURSES, EXPS, KINDS, TONE_COUNTS, courseOf, lessonOf, usesTones } from './levels.js';
import { text, count, stepTexts, scaleTexts, errorText, durationText, paperText, offlineText, ageTexts, expTexts, courseTexts, kindTexts, stepNames } from './texts.js';
import { cellSize, greyOf, gridRows, laidScale, toGray, toneSpots } from './image.js';
import { HELP, helpMap, preciseGreys, widen } from './layers.js';
import { LINE } from './outlines.js';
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
  course: 'long',   // le parcours choisi par un senior, une valeur de `COURSES` (ETA-18)
  kind: 'photo',    // ce que montre l'image à ouvrir, une valeur de `KINDS` (PRJ-19)
  all: false,       // toutes les explications sont ouvertes (ETA-17)
  lesson: [],       // les sous-étapes de la leçon, de `lessonOf()`
  at: 0,            // le rang de la sous-étape en cours
  img: null,        // { file, rgba, gray, w, h, cols, rows, levels, colored, drawing, tones, mm, analysis } ; drawing : un dessin et non une photo (PRJ-19) ; colored : parcours court, au rendu final en couleurs (IMG-11, ETA-18) ; levels : nombre de tons de l'âge ; tones : celui que la personne a choisi pour ce projet (NIV-13) ; mm : pixels par millimètre de papier ; file : la photo d'origine, en mémoire vive seulement (ANA-01) ; analysis : de `openAnalysis`
  photo: null,      // { file, canvas, width, height } : la photo en cours de recadrage ; canvas : son aperçu réduit
  opening: null,    // le fichier en cours d'ouverture
  grid: true, flip: false, orig: false, map: true, detail: 3, // map : la carte d'aide est affichée (ETA-19)
  painted: null,    // { key, id, data, spots, over } : la dernière vue peinte ; spots : où écrire les numéros des tons ; over : les repères à dessiner dessus ; `analysis` garde les vues calculées (ANA-17)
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
  fillSettings();
  $('privacy-erase').textContent = text('privacyErase', st.age, { site: location.host });
  fillOffline();
}

// ---------- Réglages ----------

/** Affiche les choix gardés : le parcours, pour les seniors seulement (ETA-18), et les explications. */
function fillSettings() {
  for (const id of ['course', 'set-course']) $(id).hidden = st.age !== 'senior';
  for (const b of document.querySelectorAll('[data-course]')) b.setAttribute('aria-pressed', String(b.dataset.course === st.course));
  for (const input of document.querySelectorAll('[name="course"]')) input.checked = input.value === st.course;
  $('t-all').setAttribute('aria-pressed', String(st.all));
}

/** Garde le niveau. Si la grille, les tons ou le parcours changent, la photo est à recharger. */
function keepLevel() {
  saveProfile();
  fillTexts();
  const { cols } = AGES[st.age], { short, tones } = courseOf(st.age, st.course), { img } = st;
  if (img && (img.cols !== cols || img.levels !== tones || img.colored !== short)) dropImage();
}

function setupSettings() {
  $('course-list').innerHTML = COURSES.map(c => `<button class="chip" data-course="${c}" aria-pressed="false">${courseTexts[c].label}</button>`).join('');
  for (const b of document.querySelectorAll('[data-course]')) b.addEventListener('click', () => { st.course = b.dataset.course; keepLevel(); });
  $('t-all').addEventListener('click', () => { st.all = !st.all; saveProfile(); fillSettings(); });
}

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
    if (p && AGES[p.age] && EXPS[p.exp]) {
      st.age = p.age; st.exp = p.exp;
      if (COURSES.includes(p.course)) st.course = p.course;
      st.all = p.all === true;
      return true;
    }
  } catch (e) { /* profil illisible : on le redemande */ }
  return false;
}

function saveProfile() {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify({ age: st.age, exp: st.exp, course: st.course, all: st.all })); } catch (e) { /* stockage plein ou bloqué */ }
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

/** Ouvre l'écran photo pour un nouveau projet : l'image est une photo d'office (PRJ-19). */
function newProject() {
  [st.kind] = KINDS;
  document.querySelector(`[name="kind"][value="${st.kind}"]`).checked = true;
  go('s-photo');
}

/**
 * Prépare l'image de la leçon : recadrée au centre pour que les cases de la grille soient carrées.
 * Les lignes se comptent sur les dimensions d'origine : le même nombre sur téléphone et sur tablette.
 */
function prepare(source, { width, height } = source, file = null, drawing = false) {
  const { width: sw, height: sh } = source;
  const { cols } = AGES[st.age], { tones: levels, short: colored } = courseOf(st.age, st.course);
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
  st.img = { file, rgba, gray: toGray(rgba), w, h, cols, rows, levels, colored, drawing, tones: levels, mm, analysis: openAnalysis({ w, h, rgba, levels, mm, colored, drawing, cols, rows }) };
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
  prepare(source, { width: frame.w, height: frame.h }, file, st.kind === 'dessin');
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
  const { img } = st, { w, h, rgba, levels, mm, colored, drawing, cols, rows } = img;
  img.analysis.close();
  img.analysis = openAnalysis({ w, h, rgba, levels, mm, colored, drawing, cols, rows }, { spawn: null });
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

/** La sous-étape en cours. */
const now = () => st.lesson[st.at];

/** Remet le détail des contours à la valeur de l'expérience (NIV-05). */
function resetDetail() {
  st.detail = EXPS[st.exp].detail;
  $('t-detail').value = String(st.detail);
}

function startLesson() {
  st.lesson = lessonOf(st.img.colored, st.img.tones, st.img.drawing);
  st.at = 0;
  resetDetail();
  show('s-lecon');
  renderStep();
}

/** Affiche la sous-étape en cours : textes, exemple, image ; le focus va à son titre. */
function renderStep() {
  const { id, n, step } = now(), last = st.at === st.lesson.length - 1;
  st.grid = n <= EXPS[st.exp].gridTo;
  st.orig = false;
  st.map = true;
  $('dots').innerHTML = [...new Set(st.lesson.map(s => s.step))].map((s, i) =>
    `<li ${s === step ? 'class="now" aria-current="step"' : i + 1 < n ? 'class="done"' : ''}><span>${i + 1}</span><b>${stepNames[s]}</b></li>`).join('');
  $('st-dur').textContent = durationText(st.age);
  $('st-paper').textContent = paperText(st.img.cols, st.img.rows, st.age);
  $('st-paper').hidden = st.at > 0;
  $('t-detail-w').hidden = !['contours', 'traits', 'encrage', 'petits', 'dessin'].includes(id);
  $('t-map').hidden = id !== 'modeler';
  $('warm').hidden = id !== 'fondre';
  $('warm').open = false;
  $('scale').hidden = !usesTones(now());
  $('tones').hidden = step !== 'ombres'; // le parcours court garde ses trois tons (NIV-06)
  $('prev-name').textContent = st.at === 0 ? text('otherPhoto', st.age) : text('back', st.age);
  $('next-name').textContent = last ? text('finish', st.age) : text('nextStep', st.age);
  for (const more of document.querySelectorAll('.more')) more.open = st.all;
  showTones();
  focusTitle();
}

/** Affiche ce qui dépend du nombre de tons : position, textes, exemple, échelle de gris, choix et image. */
function showTones() {
  const { tones } = st.img, { title, count: place, act, why, stuck, check, terms } = stepTexts(st.lesson, st.at, st.age, tones);
  const items = list => list.map(t => Object.assign(document.createElement('li'), { textContent: t }));
  $('b-stop').hidden = !now().canStop || st.at === st.lesson.length - 1;
  $('st-count').textContent = place;
  $('st-name').textContent = title;
  $('st-act').textContent = act;
  $('st-why').textContent = why;
  $('st-check').textContent = check;
  $('st-stuck').replaceChildren(...items(stuck));
  $('tips-more').textContent = count('tips', stuck.length - 1);
  showTips(st.all);
  $('st-terms').replaceChildren(...items(terms));
  $('st-terms').hidden = !terms.length;
  $('st-ex').innerHTML = example(now(), tones);
  const greys = toneGreys(tones);
  $('scale-list').innerHTML = scaleTexts(st.age, tones).map((name, k) =>
    `<li><svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><rect width="1" height="1" fill="rgb(${greys[k]},${greys[k]},${greys[k]})"/></svg><span>${name}</span></li>`).join('');
  for (const b of document.querySelectorAll('[data-tones]')) b.setAttribute('aria-pressed', String(Number(b.dataset.tones) === tones));
  draw();
}

/** Montre le premier conseil, ou tous (ERR-03). */
function showTips(all) {
  const tips = [...$('st-stuck').children];
  tips.forEach((tip, k) => { tip.hidden = k > 0 && !all; });
  $('b-tips').hidden = all || tips.length < 2;
}

/** Passe à un autre nombre de tons : il change les sous-étapes des ombres ; la personne garde sa place, ou la plus proche. */
function countTones(count) {
  const { step, sub } = now();
  st.img.tones = count;
  st.lesson = lessonOf(st.img.colored, count, st.img.drawing);
  st.at = st.lesson.findIndex(s => s.step === step && s.sub === Math.min(sub, s.of));
  if (st.screen === 's-lecon') showTones();
}

/** Change le nombre de tons du projet (NIV-13). Si le calcul échoue, l'ancien nombre revient avec son image. */
async function setTones(count) {
  const { img } = st, before = img.tones;
  if (count === before) return;
  countTones(count);
  try {
    await img.analysis.view('layers', count);
  } catch (e) {
    if (st.img !== img || img.tones !== count) return; // une autre photo ou un autre choix entre-temps
    countTones(before);
  }
}

/** Dessine la vue de l'étape, puis la grille. */
function draw() {
  const { data, spots, over } = view(st.orig ? 'photo' : now().id);
  drawFramed($('cv'), (ctx, M) => ctx.putImageData(data, M, M), spots, over);
  for (const [b, on] of [['t-grid', st.grid], ['t-flip', st.flip], ['t-orig', st.orig], ['t-map', st.map]]) $(b).setAttribute('aria-pressed', String(on));
  $('legend').hidden = now().id !== 'modeler' || !st.map || st.orig;
  for (const id of ['cv', 'goal-small']) $(id).classList.toggle('flip', st.flip);
}

/** Dessine une image dans sa marge, puis la grille si elle est affichée, les repères et les numéros des tons. */
function drawFramed(cv, paint, spots = [], over = null) {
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
  if (over) drawGuides(ctx, M, line, over);
  drawNumbers(ctx, M, spots);
}

/**
 * Les repères de construction (ANA-22), d'une couleur à part : lignes de l'enveloppe et ses points, ou carte des ombres en pointillé.
 * @param {{ points: Float32Array, ends: Uint32Array, dots?: Float32Array, dashed?: boolean, numbered?: boolean }} over
 */
function drawGuides(ctx, M, line, { points, ends, dots = [], dashed, numbered }) {
  ctx.beginPath();
  for (let k = 0, i = 0; k < ends.length; i = ends[k++]) {
    for (let p = i; p < ends[k]; p++) ctx[p === i ? 'moveTo' : 'lineTo'](M + points[2 * p], M + points[2 * p + 1]);
  }
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.strokeStyle = GUIDE;
  ctx.lineWidth = line * (dashed ? 1.2 : 1.8);
  if (dashed) ctx.setLineDash([line * 3, line * 3]);
  ctx.stroke();
  ctx.setLineDash([]);
  const letter = Math.round(M / 1.4), r = line * 3;
  ctx.font = `600 ${letter}px system-ui, sans-serif`;
  ctx.lineWidth = letter / 4;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let k = 0; k < dots.length; k += 2) {
    const x = M + dots[k], y = M + dots[k + 1];
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.strokeStyle = '#FFFFFF'; ctx.fillStyle = GUIDE;
    ctx.stroke(); ctx.fill();
    if (!numbered) continue;
    // Le numéro reste dans l'image, en haut à droite du point ou de l'autre côté.
    const u = x + (x + 2 * letter > ctx.canvas.width ? -1 : 1) * (r + letter * 0.6), v = y + (y - 1.5 * letter < M ? 1 : -1) * (r + letter * 0.4);
    ctx.strokeText(String(k / 2 + 1), u, v);
    ctx.fillText(String(k / 2 + 1), u, v);
  }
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

/** Les couleurs qui s'ajoutent au dessin : repères, traits nouveaux et traits déjà posés (ANA-22, ETA-09). */
const GUIDE = '#1F5FBF', NEW = [142, 36, 170], OLD = [120, 112, 106];
/** Celles de la carte d'aide, comme dans sa légende. */
const DARKEN = [31, 95, 191], LIGHTEN = [184, 92, 0];

/** Les vues de l'analyse qui servent à chaque sous-étape. */
const VIEWS = {
  reperes: ['guides'], contours: ['lines', 'guides'], traits: ['lines'], encrage: ['lines'], carte: ['lines', 'layers'],
  clair: ['layers', 'lines'], moyen: ['layers', 'lines'], fonce: ['layers', 'lines'], noir: ['layers', 'lines'], affiner: ['layers', 'lines'], petits: ['layers', 'lines'],
  textures: ['layers', 'lines'], fondre: ['layers'], modeler: ['layers'], preciser: ['layers', 'target'], accents: ['target'], nuances: ['target'],
  points: ['guides'], tour: ['forms'], dessin: ['lines', 'forms'], claires: ['target', 'layers', 'lines'], foncees: ['target']
};

/** Le réglage dont dépend chaque vue : le détail des traits, ou le nombre de tons. */
const setting = name => name === 'layers' ? st.img.tones : name === 'lines' ? st.detail : undefined;

/** Les gris de l'échelle, du plus clair au plus foncé : les mêmes dans l'image et dans les pastilles (NIV-07). */
const toneGreys = count => laidScale(count).map(greyOf);

/** Demande une vue qui manque, puis redessine. Si elle échoue, la leçon continue avec ce qui est affiché (ANA-07). */
function fetchView(name) {
  const { img } = st;
  img.analysis.view(name, setting(name)).then(() => { if (st.img === img && st.screen === 's-lecon') draw(); }, () => { });
}

/**
 * Une vue peinte : ses pixels, où écrire les numéros des tons quand l'échelle l'accompagne, et les repères à dessiner dessus.
 * En attendant l'analyse : la même vue avec l'ancien réglage, sinon la photo en gris pâle.
 */
function view(id) {
  const { w, h, gray, rgba, mm, tones: count, analysis } = st.img, needs = VIEWS[id] ?? [];
  const key = [id, st.map, ...needs.map(setting)].join();
  if (st.painted?.key === key) return st.painted;
  const missing = needs.filter(name => !analysis.peek(name, setting(name)));
  if (missing.length) {
    missing.forEach(fetchView);
    return st.painted?.id === id ? st.painted : view('grille');
  }
  const found = Object.fromEntries(needs.map(name => [name, analysis.peek(name, setting(name))]));
  const { layers, guides, forms, target } = found;
  // Les petits traits d'un dessin attendent l'étape 4 (ANA-19) ; le parcours court s'en passe.
  const lines = ['petits', 'textures'].includes(id) ? found.lines : found.lines?.map(rank => rank === LINE.small ? 0 : rank);
  const out = new ImageData(w, h), d = out.data;
  const pixels = new Uint32Array(d.buffer); // un gris opaque s'écrit d'un coup, au lieu de quatre
  const paint = (i, v) => { pixels[i] = 0xFF000000 | v * 0x010101; };
  const color = (i, [r, g, b]) => { pixels[i] = 0xFF000000 | b << 16 | g << 8 | r; };
  const pale = part => { for (let i = 0; i < gray.length; i++) paint(i, Math.round(255 - (255 - gray[i]) * part)); };
  /** Les traits : ceux que `isNew` choisit ressortent, plus épais ; les autres sont déjà posés (ETA-09). */
  const drawLines = (isNew, later = () => false) => {
    for (let i = 0; i < lines.length; i++) if (lines[i] && !later(lines[i])) color(i, OLD);
    const added = widen(lines.map((rank, i) => rank && isNew(rank, i) ? 1 : 0), w, h, Math.max(1, Math.round(mm * 0.3)));
    for (let i = 0; i < added.length; i++) if (added[i]) color(i, NEW);
  };
  let spots = [], over = null;

  if (id === 'photo') d.set(rgba);
  else if (['grille', 'cases'].includes(id)) pale(0.45); // la grille se trace sur la photo, en gris pâle
  else if (['reperes', 'points'].includes(id)) {
    pale(0.12);
    over = { ...guides, numbered: id === 'points' };
  } else if (id === 'contours') {
    pale(0.12);
    // Ensuite viennent les bords droits d'une photo, ou l'encrage d'un dessin et ses limites sans encre.
    const later = rank => st.img.drawing ? [LINE.surface, LINE.ink].includes(rank) : rank === LINE.straight;
    drawLines(rank => !later(rank), later);
    over = { ...guides, dots: [], dashed: true };
  } else if (id === 'traits') {
    pale(0.12);
    drawLines(rank => rank === LINE.straight);
  } else if (id === 'encrage') { // l'encre repasse aussi sur le bord des grandes masses
    pale(0.12);
    drawLines(rank => rank !== LINE.mass);
  } else if (id === 'dessin') { // le tour des formes est déjà posé : un trait qui le suit de près n'est pas nouveau
    pale(0.12);
    const laid = widen(edges(forms, w, h), w, h, Math.round(mm * 3));
    drawLines((_, i) => !laid[i]);
  } else if (id === 'carte') {
    pale(0.12);
    drawLines(() => false);
    over = { points: layers.points, ends: layers.ends, dashed: true };
  } else if (id === 'tour') {
    const tones = toneGreys(count), edge = edges(forms, w, h);
    for (let i = 0; i < forms.length; i++) paint(i, edge[i] ? 40 : tones[forms[i]]);
    spots = toneSpots(forms, w, h);
  } else if (usesTones(now())) { // les gris déjà posés, jusqu'à celui de cette sous-étape
    const { tone } = now(), greys = toneGreys(count), laid = tone ? layers.coarse.map(t => Math.min(t, tone)) : layers.tones;
    for (let i = 0; i < laid.length; i++) paint(i, Math.min(greys[laid[i]], lines[i] ? OLD[0] : 255));
    if (id === 'petits') drawLines(rank => rank === LINE.small);
    spots = toneSpots(laid, w, h);
  } else if (id === 'textures') {
    for (let i = 0; i < lines.length; i++) paint(i, Math.min(layers.texture[i], lines[i] ? OLD[0] : 255));
  } else if (id === 'modeler' && st.map) {
    const help = helpMap(layers.blend, layers.model, w, h, mm), step = Math.max(6, Math.round(mm * 3));
    for (let i = 0; i < help.length; i++) {
      const x = i % w, y = (i - x) / w, u = x % step - step / 2, v = y % step - step / 2;
      if (help[i] === HELP.darken && (x + y) % step < step / 3) color(i, DARKEN);
      else if (help[i] === HELP.lighten && u * u + v * v < step * step / 12) color(i, LIGHTEN);
      else paint(i, Math.round(255 - (255 - layers.blend[i]) * 0.5));
    }
  } else if (target && st.img.colored) {
    for (let i = 0; i < w * h; i++) {
      if (layers?.dark[i]) { if (lines[i]) color(i, OLD); else paint(i, 255); } // 'claires' : les parties foncées attendent
      else color(i, [target[i * 3], target[i * 3 + 1], target[i * 3 + 2]]);
    }
  } else {
    const greys = { fondre: () => layers.blend, modeler: () => layers.model, preciser: () => preciseGreys(layers.model, target), accents: () => target, nuances: () => target }[id]();
    for (let i = 0; i < greys.length; i++) paint(i, greys[i]);
  }
  st.painted = { key, id, data: out, spots, over };
  return st.painted;
}

/** Les limites entre les zones d'une vue : 1 sur le pixel qui précède la limite. */
const edges = (zones, w, h) => zones.map((zone, i) =>
  (i % w + 1 < w && zones[i + 1] !== zone) || (i + w < zones.length && zones[i + w] !== zone) ? 1 : 0);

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
  choices($('c-kind'), kindTexts, 'kind');
  choices($('c-course'), courseTexts, 'course', fillSettings);
  setupSettings();
  fillTexts();

  $('b-go').addEventListener('click', () => {
    keepLevel();
    const next = afterLevel(st.known);
    st.known = true;
    go(next);
  });
  $('b-project').addEventListener('click', newProject);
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
  $('t-map').addEventListener('click', () => { st.map = !st.map; draw(); });
  $('b-tips').addEventListener('click', () => { showTips(true); $('st-stuck').focus(); });
  $('t-detail').addEventListener('input', e => { st.detail = Number(e.target.value); draw(); });

  $('tones-list').innerHTML = TONE_COUNTS.map(n => `<button class="chip" data-tones="${n}" aria-pressed="false">${n}</button>`).join('');
  for (const b of document.querySelectorAll('[data-tones]')) b.addEventListener('click', () => setTones(Number(b.dataset.tones)));

  $('b-prev').addEventListener('click', () => { if (st.at === 0) go('s-photo'); else { st.at--; renderStep(); } });
  $('b-next').addEventListener('click', () => {
    if (st.at < st.lesson.length - 1) { st.at++; renderStep(); } else go('s-fin');
  });
  $('b-stop').addEventListener('click', () => go('s-fin'));
  $('b-again').addEventListener('click', () => startLesson());
  $('b-new').addEventListener('click', newProject);
  // Tourner l'appareil ou zoomer change la taille de l'image : ses lettres ou son cadre sont redessinés.
  addEventListener('resize', () => { if (st.screen === 's-lecon') draw(); if ($('d-goal').open) drawGoal(); if (st.screen === 's-cadre') cropper.resize(); });

  show(firstScreen(st.known));
  setupInstall(() => st.age);
  setupUpdate();
  setupOffline();
}

boot();
