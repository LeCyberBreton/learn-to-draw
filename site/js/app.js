// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'appli : niveau, accueil, réglages, vie privée, crayons, choix de la photo, recadrage, score, résultat, feuille, analyse, rendu final, zones, étapes guidées, pause. Tout se passe sur l'appareil.
 */
import { AGES, COURSES, EXPS, KINDS, PENCILS, TONE_COUNTS, courseOf, guideAge, hasMap, hasOnePencil, lessonOf, offersReading, opensCells, pencilsOf, usesPencils, usesTones } from './levels.js';
import { locale, text, count, either, zoneText, zonePlace, zoneNames, stepTexts, scaleTexts, shadeText, pencilText, complexityText, errorText, durationText, zoneTimeText, zoneDurationText, watchText, paperText, sheetText, offlineText, ageTexts, expTexts, courseTexts, kindTexts, sheetTexts, stepNames } from './texts.js';
import { USUAL, gridFor } from './grid.js';
import { adviceFor } from './complexity.js';
import { VIEWS, paintSteps, toneGreys, tracedRanks } from './paint.js';
import { cellArea, cellFrom, cellName, cellOf, cellViewSteps, closeViews, cropOutline, crossings, inPhoto, inPixels, neighbour, nextCell, passages, wideArea } from './cells.js';
import { createCellViewer } from './cellviewer.js';
import { zoneCount, zoneSteps } from './zones.js';
import { doorsOf, isSamePlan, isStarted, moveCell, nameZone, planOf, sortedCells, zoneAt } from './zoneplan.js';
import { createZoneViewer, drawAround } from './zoneviewer.js';
import { enterZone, finishZone, followWay, joinZones, lookAt, nextZone, spanOf, stepBack, stepOn, zoneMinutes, zoneOn } from './zoneway.js';
import { free } from './image.js';
import { inTurns, openAnalysis } from './runner.js';
import { nextTask } from './pause.js';
import { createViewer, turnKey } from './viewer.js';
import { WHOLE, cellAt, keepIn, maxZoom, onImage } from './zoom.js';
import { cropPhoto, cropPieces, cropPreview, maxSide, openPhoto } from './photo.js';
import { fullFrame, isFull, ratios, turnFrame, turnSize } from './crop.js';
import { createCropper } from './cropper.js';
import { example, warmup } from './examples.js';
import { isCounted, nextExp, offersLess, readCount } from './growth.js';
import { sampleCanvas } from './sample.js';
import { platform, setupInstall } from './install.js';
import { canOffer, watchUpdates } from './update.js';
import { setupReader } from './reader.js';
import { offlineStatus } from './offline.js';
import { afterLevel, afterSettings, beforeAnalysis, beforeCrop, beforeGoal, beforeSheet, depthOf, firstScreen, previous, putFirst, showsSettingsButton } from './screens.js';
import { followBack } from './trail.js';
import { keepAwake } from './awake.js';
import { createSession } from './session.js';
import { COPY_QUALITY, COPY_SIDE, bareJpeg, lessonFrom, placeIn, projectOf } from './project.js';
import { createStore } from './store.js';
import { createGallery } from './gallery.js';
import { setupAlbum } from './album.js';
import { createKeeper, shownFor } from './keeper.js';

const $ = id => document.getElementById(id);
const PROFILE_KEY = 'dessin-profil';
const NOTICE_MS = 10000; // au moins 8 secondes (ACC-10)

/** L'état de l'appli. */
const st = {
  age: 'adulte', exp: 'debutant',
  course: 'long',   // le parcours choisi par un senior, une valeur de `COURSES` (ETA-18)
  kind: 'photo',    // ce que montre l'image à ouvrir, une valeur de `KINDS` (PRJ-19)
  sheet: USUAL,     // la feuille du projet, une clé de `SHEETS` (PRJ-06)
  all: false,       // toutes les explications sont ouvertes (ETA-17)
  read: false,      // chaque nouvelle sous-étape est lue à voix haute (VOI-05)
  one: false,       // la personne n'a qu'un crayon : les consignes parlent de pression et de couches (NIV-14)
  lessons: 0,       // les leçons terminées avec cette expérience, depuis la dernière réponse (ETA-05)
  lesson: [],       // les sous-étapes de la leçon, de `lessonOf()`
  at: 0,            // le rang de la sous-étape en cours
  way: [],          // les zones traversées, la dernière est celle en cours (PRJ-09)
  source: null,     // { canvas, width, height, file, pieces, origin, drawing, analysis, score } : la partie gardée de la photo, avant l'ajustement à la grille, tant que le projet est ouvert ; width, height : ses dimensions d'origine ; score : de `complexityOf()`, dont la grille dépend (CPX-05)
  img: null,        // { file, pieces, origin, rgba, w, h, width, height, score, sheet, cols, rows, cell, levels, colored, drawing, tones, mm, analysis, crossed, begun, age, exp, resumed, copy, proposed, zones, zoned, shaded, tally, counted } ; counted : la leçon est déjà comptée (ETA-20) ; tally : ce que chaque case apporte à la durée d'une zone, de `tallySteps()` (CPX-04) ; proposed : les zones calculées, de `zonesOf()` ; zones : les mêmes, telles que la personne les a changées, de `zoneplan.js` ; zoned : elle les a acceptées (PRJ-07) ; shaded : les ombres d'une zone sont commencées, le nombre de tons ne change plus ; begun : sa leçon a commencé ; age, exp : le niveau d'alors (NIV-12) ; resumed : un projet repris, sans feuille ni cadre à choisir ; copy : sa copie JPEG, déjà réduite ; drawing : un dessin et non une photo (PRJ-19) ; colored : parcours court, au rendu final en couleurs (IMG-11, ETA-18) ; levels : nombre de tons de l'âge ; tones : celui que la personne a choisi pour ce projet (NIV-13) ; sheet, cols, rows, cell : de `gridFor()` ; mm : pixels par millimètre de papier ; file : la photo d'origine, en mémoire vive seulement (ANA-01) ; pieces : la même en morceaux compressés, si elle est grande (`pieces.js`), sinon rien ; origin : { frame, size, turns }, la partie gardée dans cette photo, pour relire une case (ETA-16) ; analysis : de `openAnalysis` ; crossed : { view, id, lines }, les derniers points de passage trouvés (ETA-13)
  photo: null,      // { file, canvas, width, height, cut } : la photo à recadrer, gardée avec son cadre tant que le projet est ouvert (CAD-06, UX-03) ; canvas : son aperçu réduit ; cut : le découpage en morceaux, sans objet pour une petite photo
  opening: null,    // le fichier en cours d'ouverture
  grid: true, flip: false, mirror: false, orig: false, map: true, detail: 3, // mirror : le modèle est retourné gauche-droite, jusqu'à la sous-étape suivante (IMG-07) ; map : la carte d'aide est affichée (ETA-19)
  look: WHOLE,      // ce que le zoom montre, sur l'étape comme sur le rendu final (UX-13)
  cells: null,      // le mode case par case, choisi par la personne pour cette leçon ; `null` : d'office, selon la sous-étape (ETA-12)
  cell: null,       // { c, r } : la case ouverte
  done: {},         // les noms des cases faites, par sous-étape, pendant la leçon seulement (ETA-15)
  near: null,       // { name, area, analysis, shot, busy, painted, painting, failed } : la case agrandie et sa propre analyse, une seule à la fois (ETA-16)
  zoning: { cell: null, picked: false, past: [], said: '' }, // l'écran « Zones » : la case regardée, si elle est choisie, les zones d'avant chaque changement, et ce qui vient de se passer (PRJ-08)
  painted: null,    // { key, id, spots, over } : la dernière vue peinte, dont les pixels sont dans `sheets.step` ; spots : où écrire les numéros des tons ; over : les repères à dessiner dessus ; `analysis` garde les vues calculées (ANA-17)
  painting: '',     // la clé de la vue en train d'être peinte
  screen: '',       // l'écran affiché
  from: '',         // l'écran d'où les réglages ont été ouverts
  privacyFrom: '',  // l'écran d'où la vie privée a été ouverte
  level: null,      // { age, exp, course, detail } : le niveau d'avant l'écran de niveau, pour y renoncer
  pencilsFrom: '',  // l'écran d'où le guide de crayons a été ouvert
  told: false,      // le niveau a changé, mais pas la leçon commencée : un message le dit (NIV-12)
  offline: null,    // l'état des fichiers gardés, ou null s'il est inconnu
  noticed: false,   // le message hors connexion a déjà été montré
  known: false,     // le niveau a déjà été choisi
  update: false     // une nouvelle version attend l'accord
};

// ---------- Écrans ----------

/** La lecture à voix haute, préparée au démarrage. */
let reader;

/** Le retour de l'appareil, suivi dès le démarrage. */
let trail;

/** L'écran allumé pendant la leçon, suivi dès le démarrage. */
let awake;

/** Le chronomètre et les pauses, suivis dès le démarrage. */
let session;

/** Le projet gardé sur l'appareil, suivi dès le démarrage. */
let keeper;

/** Les dessins finis, gardés sur l'appareil, suivis dès le démarrage. */
let album;

/** Affiche un seul écran. */
function show(id) {
  reader.stop();
  reader.sync();
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  st.screen = id;
  syncSettings();
  photoError('');
  setOpening(null); // changer d'écran abandonne la photo en cours d'ouverture
  syncUpdate();
  window.scrollTo(0, 0);
  trail.sync();
  awake.sync();
  session.sync();
}

/** Montre « Réglages » une seule fois : à l'accueil, dans l'en-tête si « Reprendre » prend sa place (SEN-06). */
function syncSettings() {
  const { resume } = shownFor(keeper.now());
  $('b-settings').hidden = !showsSettingsButton(st.screen, resume);
  $('b-home-settings').hidden = resume;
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
  $('photo-adult').hidden = st.age !== 'enfant';
  $('privacy-erase').textContent = text('privacyErase', st.age, { site: location.host });
  fillSleep();
  fillOffline();
  fillKept();
  fillLess();
}

// ---------- Retour ----------

/** La fenêtre ouverte par-dessus l'écran, s'il y en a une. */
const openDialog = () => document.querySelector('dialog[open]');

/** Où en est la personne, pour `previous()` et `depthOf()`. */
const place = () => ({
  screen: st.screen, ...spot(), lesson: st.lesson, known: st.known, cropping: st.photo !== null, scored: Boolean(st.source?.score), hasImage: st.img !== null,
  goal: !$('goal').hidden, resumed: Boolean(st.img?.resumed), begun: Boolean(st.img?.begun), from: st.from, privacyFrom: st.privacyFrom, pencilsFrom: st.pencilsFrom
});

/** Le retour de l'appareil fait comme « Retour » à l'écran, ou ferme d'abord la fenêtre ouverte (UX-03). */
function goBack() {
  const dialog = openDialog();
  if (dialog) { dialog.close(); return; }
  const leave = {
    's-profil': cancelLevel, 's-reglages': closeSettings, 's-vieprivee': closePrivacy, 's-crayons': closePencils,
    's-photo': leavePhoto, 's-cadre': leaveCrop, 's-analyse': leaveAnalysis, 's-echec': leaveAnalysis, 's-resultat': leaveResult,
    's-feuille': leaveSheet, 's-modele': leaveGoal, 's-zones': leaveZones, 's-lecon': leaveStep, 's-pause': endRest, 's-fin': openLesson,
    's-dessins': goHome, 's-dessin': album.openList
  }[st.screen];
  if (previous(place())) leave();
}

function setupBack() {
  trail = followBack(window, () => depthOf(place()) + (openDialog() ? 1 : 0), goBack);
  // Certains navigateurs ferment eux-mêmes la fenêtre avec le retour.
  for (const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('close', trail.sync);
}

// ---------- Écran allumé ----------

/** Le chemin des réglages de l'appareil, pour allonger la mise en veille (PRJ-16). */
function fillSleep() {
  $('sleep-text').textContent = {
    ios: text('sleepIos', st.age), android: text('sleepAndroid', st.age), desktop: text('sleepDesktop', st.age)
  }[platform(navigator.userAgent)];
}

/** L'écran reste allumé pendant la leçon ; si le navigateur ne le permet pas, un conseil le remplace. */
function setupAwake() {
  awake = keepAwake(document, navigator.wakeLock, () => st.screen === 's-lecon', refused => { $('sleep-help').hidden = !refused; });
}

// ---------- Chronomètre et pauses ----------

/** Vrai si le message de pause est à l'écran. */
const restOffered = () => st.screen === 's-lecon' && !$('rest').hidden;

/** Montre le message de pause et le temps du chronomètre, sans jamais prendre le focus. */
function showSession({ offer, time }) {
  if ($('rest').hidden === offer) $('rest').hidden = !offer;
  $('t-watch').setAttribute('aria-pressed', String(time !== null));
  $('watch').hidden = time === null;
  if (time !== null) $('watch').textContent = watchText(time, st.age);
}

/** « Continuer » : la leçon ne bouge pas, et le clavier repart de son titre, car le bouton disparaît. */
function skipRest() {
  session.skip();
  $('st-title').focus({ preventScroll: true });
  noticeOffline(); // il attendait peut-être
}

/** Ouvre l'écran de pause ; tout reste en mémoire, et la pause n'enregistre rien d'elle-même (MIN-04). */
function startRest() {
  session.rest();
  go('s-pause');
}

/** Rend la leçon telle qu'elle était : `renderStep()` remettrait la grille et la carte d'office. */
function endRest() {
  go('s-lecon');
  draw(); // l'écran a pu changer de taille
}

/** Ferme la leçon d'un projet gardé, sans remonter les sous-étapes une à une : sa place reste la même (UX-02). */
function leaveLesson() {
  dropImage();
  closePhoto();
  goHome();
}

function setupSession() {
  session = createSession(document, {
    shown: () => st.screen === 's-lecon',
    free: () => !reader.isReading() && !openDialog() && $('offline').hidden, // un seul message à la fois
    first: () => AGES[st.age].rest,
    onChange: showSession
  });
  for (const b of document.querySelectorAll('[data-rest]')) b.addEventListener('click', startRest);
  $('b-rest-skip').addEventListener('click', skipRest);
  $('b-rest-end').addEventListener('click', endRest);
  $('b-rest-home').addEventListener('click', leaveLesson);
  $('t-watch').addEventListener('click', session.toggle);
}

// ---------- Projet gardé ----------

/** La réponse du navigateur à la demande de garder les données (DON-04) ; `null` : inconnue. */
let safe = null;

/** Dit dans la leçon et sur l'écran de pause où en est l'enregistrement. */
function keepText({ busy, mine, problem }) {
  const { age } = st;
  if (busy) return text('keepBusy', age);
  if (problem === 'full') return text('keepFull', age);
  if (problem === 'newer') return text('projectNewer', age);
  if (problem === 'late') return text('keepLate', age);
  if (problem === 'gone') return text('keepGone', age);
  if (problem === 'moved') return text('keepMoved', age);
  if (problem === 'blocked') return text('keepBlocked', age);
  return mine ? text('keepDone', age) : '';
}

/** Dit dans la vie privée ce qui est gardé. */
function storedText({ stored, problem }) {
  const { age } = st;
  if (problem === 'erase') return text('eraseFailed', age);
  if (stored === 'broken') return text('projectBroken', age);
  if (stored === 'newer') return text('projectNewer', age);
  return stored === 'kept' ? text('projectOne', age) : text('projectNone', age);
}

/** Dit à l'accueil où en est le projet gardé, sans montrer sa photo (UX-02), ou pourquoi il ne s'ouvre pas (DON-02). */
function homeText(now) {
  const { age } = st, { project } = now, { resume, unreadable } = shownFor(now);
  if (now.problem === 'open') return text('reopenFailed', age);
  if (unreadable || now.problem === 'erase') return storedText(now);
  if (!resume) return '';
  const { lesson, at } = placeIn(project);
  const { count: place, title } = stepTexts(lesson, at, guideAge(age, project.age, project.colored), project.tones);
  const { zones, way } = project, i = zones?.length ? zoneOn({ at, way, zones }, lesson) : -1;
  // Sans le nom de la zone : il peut être un prénom, et l'accueil se voit par tous.
  return i < 0 ? text('reopenAt', age, { place, title }) : text('reopenZone', age, { zone: zonePlace(i, zones.map(() => ({ name: '' })), age), place, title });
}

/** Montre l'état du projet gardé partout où il se voit. */
function fillKept() {
  if (!keeper) return;
  const now = keeper.now(), shown = shownFor(now);
  const write = (el, s) => { if (el.textContent !== s) el.textContent = s; }; // lu seulement quand il change
  for (const b of document.querySelectorAll('[data-keep]')) { b.hidden = !shown.button; b.setAttribute('aria-disabled', String(now.busy)); }
  for (const el of document.querySelectorAll('[data-keep-now]')) write(el, keepText(now));
  $('rest-keep').hidden = shown.mine;
  $('b-rest-home').hidden = !shown.mine;
  for (const el of document.querySelectorAll('[data-stored]')) el.hidden = !shown.stored;
  write($('project-state'), storedText(now));
  $('end-project').hidden = !shown.mine;
  $('b-reopen').hidden = !shown.resume;
  $('b-home-erase').hidden = !shown.unreadable;
  $('b-project').classList.toggle('ghost', shown.resume);
  write($('home-project'), homeText(now));
  syncSettings();
  $('project-safe').textContent = safe ? text('projectSafe', st.age) : text('projectUnsafe', st.age);
}

/** Relit ce qui est gardé, et si le navigateur a promis de le garder. */
async function checkKept() {
  safe = await navigator.storage?.persisted?.().catch(() => null) ?? null;
  await keeper.look();
}

/** Les images à garder : celle de la leçon, telle quelle, pour retrouver les mêmes traits, et une copie plus grande pour les cases (DON-06). */
async function pictureOf({ file, pieces, origin, copy = null, rgba, cols, rows }) {
  if (!copy && file && origin) { // un projet repris a déjà sa copie
    try {
      const part = inPhoto({ x: 0, y: 0, w: 1, h: 1 }, origin, cols / rows);
      // Les morceaux d'abord : décoder la photo entière pendant la leçon prendrait 96 Mo de plus (PERF-06).
      const small = pieces && await cropPieces(pieces, COPY_SIDE, part, origin.turns).catch(() => null);
      const canvas = small ?? await cropPhoto(file, COPY_SIDE, part, origin.turns);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', COPY_QUALITY));
      canvas.width = 0; // libère l'image, dont seule la copie sert
      copy = bareJpeg(new Uint8Array(await blob.arrayBuffer()));
    } catch (e) { /* fichier illisible ou mémoire pleine : les cases viendront de l'image de la leçon */ }
  }
  return { rgba, copy };
}

/** Le projet que la fenêtre propose de remplacer. */
let over = null;

/** « Reprendre plus tard » : dit ce qui sera gardé, et demande avant de remplacer un autre projet (SUI-02). */
async function askKeep() {
  const { screen } = st;
  if (keeper.now().busy) return;
  await keeper.look();
  if (st.screen !== screen || openDialog()) return; // la personne est partie entre-temps
  over = keeper.now().other;
  $('keep-over').hidden = over === null;
  $('keep-zones').hidden = !st.img.zoned;
  $('d-keep').showModal(); trail.sync();
}

/** Garde le projet, puis demande au navigateur de ne pas l'effacer (DON-04). */
async function keepProject() {
  const { screen } = st, state = await keeper.keep(over);
  if (state === 'other') { if (st.screen === screen) askKeep(); return; } // gardé entre-temps par un autre onglet
  if (state !== 'kept') return;
  if (st.screen === screen && !openDialog() && document.activeElement === document.body) focusHere(); // le bouton a disparu
  askSafe();
}

/** Demande au navigateur de ne pas effacer de lui-même ce que la personne vient de garder (DON-04). */
async function askSafe() {
  safe = await navigator.storage?.persist?.().catch(() => null) ?? null;
  fillKept();
}

/** Le clavier repart du titre de l'écran, sans faire défiler la page. */
function focusHere() {
  document.querySelector(`#${st.screen} h2`).focus({ preventScroll: true });
}

/** Ouvre l'accueil, avec ce qui est gardé à cet instant. */
function goHome() {
  go('s-accueil');
  keeper.look();
}

/** « Reprendre » : rouvre la leçon gardée au même endroit (PRJ-15). Les mêmes pixels redonnent les mêmes traits (ANA-04). */
async function reopen() {
  const kept = await keeper.open();
  if (st.screen !== 's-accueil') return; // la personne est partie, ou un second appui l'a déjà ouvert
  if (!kept) { if ($('b-reopen').hidden) focusHere(); return; } // l'accueil dit pourquoi
  dropImage();
  closePhoto();
  const { img, ...place } = lessonFrom(kept.project, kept.images);
  img.analysis = analysisOf(img);
  Object.assign(st, place, { img });
  $('t-detail').value = String(st.detail);
  $('end-state').textContent = '';
  tellLevel();
  session.begin();
  keeper.resume(kept.project);
  analyse();
}

async function eraseProject() {
  const erased = await keeper.erase();
  $('end-state').textContent = erased ? text('projectNone', st.age) : text('eraseFailed', st.age);
  if (erased) focusHere(); // le bouton a disparu
}

function setupKept() {
  keeper = createKeeper({
    store: createStore(), picture: pictureOf, onChange: fillKept,
    lesson: () => st.img?.begun ? { owner: st.img, project: projectOf(st) } : null
  });
  for (const b of document.querySelectorAll('[data-keep]')) b.addEventListener('click', askKeep);
  for (const b of document.querySelectorAll('[data-erase]')) b.addEventListener('click', () => { $('d-erase').showModal(); trail.sync(); });
  $('b-reopen').addEventListener('click', reopen);
  $('b-keep-yes').addEventListener('click', keepProject);
  $('b-erase-yes').addEventListener('click', eraseProject);
  document.addEventListener('visibilitychange', () => { if (document.hidden) keeper.flush(); });
}

// ---------- Mes dessins ----------

function setupDrawings() {
  album = setupAlbum({
    gallery: createGallery(), age: () => st.age, screen: () => st.screen, go,
    model: () => sheets.goal.width ? sheets.goal : null, // vide si le rendu final n'a pas pu être peint
    onOpen: () => trail.sync(),
    onAdded: askSafe
  });
  $('b-drawings-back').addEventListener('click', goHome);
}

// ---------- Réglages ----------

/** Affiche les choix gardés : le parcours, pour les seniors seulement (ETA-18), les explications et la lecture (VOI-05). */
function fillSettings() {
  for (const id of ['course', 'set-course']) $(id).hidden = st.age !== 'senior';
  for (const b of document.querySelectorAll('[data-course]')) b.setAttribute('aria-pressed', String(b.dataset.course === st.course));
  for (const input of document.querySelectorAll('[name="course"]')) input.checked = input.value === st.course;
  $('t-all').setAttribute('aria-pressed', String(st.all));
  $('read').hidden = !offersReading(st.age);
  for (const b of document.querySelectorAll('[data-auto]')) b.setAttribute('aria-pressed', String(st.read));
}

/** Retient s'il faut dire que la leçon commencée garde sa grille, ses gris et ses étapes malgré un autre niveau (NIV-12). */
function tellLevel() {
  const { img, age, exp, course } = st;
  st.told = Boolean(img?.begun) && (img.age !== age || img.exp !== exp || img.colored !== courseOf(age, course).short);
}

/** Garde le niveau. Une leçon commencée ne change pas (NIV-12) ; avant, l'image est à refaire si la grille, les tons ou le parcours changent. */
function keepLevel() {
  saveProfile();
  fillTexts();
  tellLevel();
  if (st.img?.begun) return;
  const { short, tones } = courseOf(st.age, st.course), { img } = st, grid = img && gridFor(img, AGES[st.age], img.score?.level, img.sheet);
  if (img && (img.cols !== grid.cols || img.rows !== grid.rows || img.levels !== tones || img.colored !== short)) dropImage();
}

function setupSettings() {
  $('course-list').innerHTML = COURSES.map(c => `<button class="chip" data-course="${c}" aria-pressed="false">${courseTexts[c].label}</button>`).join('');
  for (const b of document.querySelectorAll('[data-course]')) b.addEventListener('click', () => { st.course = b.dataset.course; keepLevel(); });
  $('t-all').addEventListener('click', () => { st.all = !st.all; saveProfile(); fillSettings(); });
  for (const b of document.querySelectorAll('[data-auto]')) b.addEventListener('click', () => {
    st.read = !st.read;
    if (st.known) saveProfile(); // au premier lancement, tout est gardé avec « Continuer »
    fillSettings();
  });
}

function openSettings() {
  st.from = st.screen;
  go('s-reglages');
  checkOffline();
  checkKept();
}

/** Revient là où la personne était, à la même étape si une leçon est ouverte. */
function closeSettings() {
  const id = afterSettings(st.from, st.img !== null);
  go(id);
  if (id === 's-photo') closePhoto(); // l'image est à choisir de nouveau
  if (id === 's-lecon') renderStep();
  if (id === 's-resultat') fillResult(); // l'âge a pu changer le ton
  if (id === 's-feuille') fillSheet(); // et la grille
  if (id === 's-zones') { st.zoning.said = ''; showZones(); } // les textes et la taille de l'écran ont pu changer
  if (id === 's-modele') draw(); // l'âge a pu changer la largeur de l'écran
  if (id === 's-cadre') cropper.resize(); // l'âge a pu changer la taille des poignées et le ton
}

// ---------- Vie privée ----------

function openPrivacy() {
  st.privacyFrom = st.screen;
  go('s-vieprivee');
  checkKept();
}

function closePrivacy() {
  go(st.privacyFrom);
}

// ---------- Mes crayons ----------

/** Une pastille d'un gris de l'échelle. */
const swatch = grey => `<svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><rect width="1" height="1" fill="rgb(${grey},${grey},${grey})"/></svg>`;

/** Remplit le guide : que faire pour chaque gris de la leçon, ou de l'âge, puis l'usage de chaque crayon (NIV-08, NIV-14). */
function fillPencils() {
  const { age } = st, one = st.one || hasOnePencil(age), advised = pencilsOf(age, one);
  const tones = st.img?.tones ?? courseOf(age, st.course).tones, greys = toneGreys(tones);
  $('t-one').hidden = hasOnePencil(age);
  $('t-one').setAttribute('aria-pressed', String(st.one));
  $('pencil-tones').innerHTML = scaleTexts(age, tones).map((name, k) =>
    `<li>${swatch(greys[k])}<span><b>${name}</b> ${shadeText(age, tones, k, one)}</span></li>`).join('');
  $('pencil-list').innerHTML = PENCILS.map(p =>
    `<li><b class="grade">${p}</b><span>${advised.includes(p) ? `<b class="advised">${text('pencilAdvised', age)}</b> ` : ''}${pencilText(p, age)}</span></li>`).join('');
}

function openPencils() {
  st.pencilsFrom = st.screen;
  fillPencils();
  go('s-crayons');
}

/** Revient aux réglages, ou à la même sous-étape, dont les consignes suivent le choix du crayon. */
function closePencils() {
  go(st.pencilsFrom);
  if (st.screen === 's-lecon') showTones();
}

function setupPencils() {
  for (const b of document.querySelectorAll('[data-pencils]')) b.addEventListener('click', openPencils);
  $('t-one').addEventListener('click', () => { st.one = !st.one; saveProfile(); fillPencils(); });
  $('b-pencils-back').addEventListener('click', closePencils);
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
  if (navigator.onLine || st.noticed || restOffered()) return;
  await checkOffline();
  if (navigator.onLine || st.noticed || restOffered() || !st.offline?.ready) return;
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
      st.read = p.read === true;
      st.one = p.one === true;
      st.lessons = readCount(p.lessons);
      return true;
    }
  } catch (e) { /* profil illisible : on le redemande */ }
  return false;
}

function saveProfile() {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify({ age: st.age, exp: st.exp, course: st.course, all: st.all, read: st.read, one: st.one, lessons: st.lessons })); } catch (e) { /* stockage plein ou bloqué */ }
}

/** Coche un choix dans sa liste, sans autre effet. */
function check(key) {
  document.querySelector(`[name="${key}"][value="${st[key]}"]`).checked = true;
}

/** Ouvre le choix du niveau depuis les réglages. */
function openLevel() {
  const { age, exp, course, detail } = st;
  st.level = { age, exp, course, detail };
  go('s-profil');
}

/** Revient aux réglages sans changer de niveau : un retour par erreur ne doit pas fermer la leçon (UX-03). */
function cancelLevel() {
  Object.assign(st, st.level);
  $('t-detail').value = String(st.detail);
  document.documentElement.dataset.age = st.age;
  for (const key of ['age', 'exp']) check(key);
  fillTexts();
  go('s-reglages');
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

/** Ouvre l'écran photo pour un nouveau projet : d'office, l'image est une photo (PRJ-19) et la feuille, une A4 (PRJ-06). */
function newProject() {
  [st.kind] = KINDS;
  st.sheet = USUAL;
  for (const key of ['kind', 'sheet']) check(key);
  otherPhoto();
}

function leavePhoto() {
  goHome();
}

/** Les pixels du milieu d'une image opaque, au rapport `ratio` (largeur sur hauteur), lus sans la dessiner de nouveau (PERF-05). */
function middle(source, ratio) {
  const { width: sw, height: sh } = source, w = Math.round(Math.min(sw, sh * ratio)), h = Math.round(Math.min(sh, sw / ratio));
  return { w, h, rgba: source.getContext('2d', { willReadFrequently: true }).getImageData((sw - w) >> 1, (sh - h) >> 1, w, h).data };
}

/** Ouvre l'analyse de l'image de la leçon ; son score est déjà connu. */
const analysisOf = ({ w, h, rgba, levels, mm, colored, drawing, cols, rows, score }, options) =>
  openAnalysis({ w, h, rgba, levels, mm, colored, drawing, cols, rows, score }, options);

/**
 * Prépare l'image de la leçon pour la feuille choisie : ajustée au centre pour que les cases de la grille soient carrées (PHO-03).
 * Rien n'est encore calculé : changer de feuille ne coûte que ce découpage.
 */
function prepare() {
  const { canvas, width, height, file, pieces, origin, drawing, score } = st.source, { tones: levels, short: colored } = courseOf(st.age, st.course);
  const grid = gridFor(st.source, AGES[st.age], score?.level, st.sheet), { cols, rows, cell } = grid;
  const { w, h, rgba } = middle(canvas, cols / rows);
  dropImage();
  st.img = { file, pieces, origin, rgba, w, h, width, height, score, ...grid, levels, colored, drawing, tones: levels, mm: w / (cols * cell * 10) };
  st.img.analysis = analysisOf(st.img);
  fill(sheets.step, rgba); // l'écran de la feuille la montre avec sa grille ; la leçon y peint ensuite ses étapes
}

/** Oublie l'image de la leçon et arrête son analyse. */
function dropImage() {
  keeper.flush(); // la place d'un projet gardé, avant de l'oublier
  closeCell();
  st.img?.analysis.close();
  st.img = null;
  st.painted = null;
  st.painting = '';
  st.look = WHOLE;
  $('goal').hidden = true;
  for (const cv of [...Object.values(sheets), ...['cv', 'sheet-cv', 'goal-cv', 'goal-small', 'goal-big', 'zones-cv'].map($)]) cv.width = 0; // libère les images (PHO-04)
}

/** Ouvre une photo choisie par la personne, puis l'écran de recadrage (CAD-01). */
async function openFile(file) {
  if (!file) return;
  photoError('');
  setOpening(file);
  dropImage(); // la photo précédente est libérée avant d'ouvrir la suivante (ANA-01)
  closePhoto();
  let cut = null;
  try {
    const photo = await openPhoto(file, maxSide(screen.width, screen.height), undefined, found => { cut = found; });
    if (st.opening !== file) { cut?.stop(); return; } // une autre photo ou un autre écran a été choisi entre-temps
    st.photo = { file, ...photo, cut };
    go('s-cadre');
    cropper.open(photo.canvas, photo);
  } catch (e) {
    cut?.stop();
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

/** Oublie la partie gardée, et arrête le calcul de son score. */
function dropSource() {
  st.source?.analysis?.close();
  st.source = null;
}

/** Libère la photo à recadrer et sa partie gardée, et oublie le cadre. */
function closePhoto() {
  for (const old of [st.photo, st.source]) if (old) old.canvas.width = 0; // libérées tout de suite, comme dans `dropImage()`
  dropSource();
  st.photo?.cut?.stop();
  st.photo = null;
  cropper.close();
}

/** Analyse la partie gardée, puis ouvre le résultat. */
async function keepFrame(frame) {
  if (st.opening) return; // déjà demandé
  const { file, canvas, cut } = st.photo;
  const { size, turns } = cropper;
  dropImage(); // après un retour au recadrage, l'ancienne analyse laisse sa mémoire à la nouvelle
  dropSource();
  const part = turnFrame(frame, size, -turns); // le même cadre, sur la photo d'origine
  const preview = () => cropPreview(canvas, part, turnSize(size, turns), turns);
  let source = canvas;
  setOpening(file);
  const pieces = await cut?.ready; // jusque-là, la photo entière est décodée : l'analyse attend cette mémoire (PERF-06)
  if (st.opening !== file) return; // la personne a quitté l'écran entre-temps
  if (isFull(frame, size)) {
    if (turns) source = preview();
  } else {
    try {
      source = await cropPhoto(file, maxSide(screen.width, screen.height), part, turns);
    } catch (e) { // fichier devenu illisible ou mémoire pleine : l'aperçu suffit pour continuer
      source = preview();
    }
    if (st.opening !== file) return;
  }
  rateImage({ canvas: source, width: frame.w, height: frame.h, file, pieces, origin: { frame, size, turns }, drawing: st.kind === 'dessin' });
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
  $('b-crop-back').addEventListener('click', leaveCrop);
}

function leaveCrop() {
  const next = beforeCrop(st.source !== null);
  if (next === 's-photo') closePhoto();
  go(next);
}

// ---------- Analyse ----------

/** Calcule le score de la partie gardée, puis ouvre le résultat. La photo à recadrer reste ouverte, pour y revenir (CAD-06). */
async function rateImage(source) {
  st.source = source;
  showProgress(0);
  go('s-analyse');
  await nextTask();
  if (st.source !== source) return; // annulée entre-temps
  try {
    source.analysis = openAnalysis(middle(source.canvas, source.canvas.width / source.canvas.height));
    source.score = await source.analysis.view('score', undefined, part => { if (st.source === source) showProgress(part); });
  } catch (e) {
    if (st.source === source) failAnalysis(); // sinon, annulée
    return;
  }
  if (st.source !== source) return;
  source.analysis.close();
  fillResult();
  go('s-resultat');
}

/** Analyse l'image préparée pour la feuille, puis ouvre le rendu final ; un projet repris rouvre sa leçon. */
async function analyse() {
  const { img } = st;
  if (!img.begun) resetDetail();
  showProgress(0);
  go('s-analyse');
  try {
    await img.analysis.result(st.detail, part => { if (st.img === img) showProgress(part); });
  } catch (e) {
    if (st.img === img) failAnalysis(); // sinon, annulée
    return;
  }
  if (st.img !== img) return;
  await paintGoal();
  const lost = await proposeZones(img);
  await nextTask();
  if (st.img !== img) return; // annulée entre-temps
  if (img.resumed) { openLesson(); if (lost) openZones(text('zonesLost', st.age)); return; }
  go('s-modele');
  draw();
}

/** Dit que le calcul a échoué, et propose une suite (ANA-07). */
function failAnalysis() {
  $('fail-text').textContent = errorText('analysis', st.age);
  $('b-fail-crop').hidden = !st.photo; // l'image d'exemple ne se recadre pas (CAD-01)
  go('s-echec');
}

/** Avance la barre ; le texte, lu par les lecteurs d'écran, change seulement tous les quarts (ACC-08). */
function showProgress(part) {
  $('progress').value = part;
  const now = text('analysisNow', st.age, { percent: Math.floor(part * 4) * 25 });
  if ($('progress-now').textContent !== now) $('progress-now').textContent = now;
}

/** Arrête l'analyse et revient à l'écran d'où elle est partie : l'accueil pour un projet repris, la feuille, le recadrage, cadre compris, ou le choix de photo (ANA-03). */
function leaveAnalysis() {
  const next = beforeAnalysis(st.photo !== null, st.img !== null, st.img?.resumed);
  dropImage();
  go(next);
  if (next === 's-accueil') keeper.look();
  if (next === 's-feuille') { fillSheet(); return; }
  dropSource();
  if (next === 's-cadre') cropper.resize();
}

/** Change le cadre et oublie le résultat : après un échec, ou avec le retour de l'appareil. */
function cropAgain() {
  dropImage();
  dropSource();
  go('s-cadre');
  cropper.resize();
}

/**
 * Après un échec, la leçon calcule chaque vue à son étape, dans la page ; celle qui échoue laisse voir la photo (ANA-07). Le rendu
 * final s'affiche s'il est prêt. Si le score a échoué, la grille est celle de l'âge, sur la feuille d'office.
 */
function skipAnalysis() {
  if (!st.img) prepare();
  const { img } = st;
  img.analysis.close();
  img.analysis = analysisOf(img, { spawn: null });
  if (img.begun) openLesson(); else startLesson(); // un projet repris garde sa place
  img.analysis.view('target').then(() => { if (st.img === img) return paintGoal(); }).catch(() => { });
}

/** Abandonne cette image, et libère sa mémoire, pour en choisir une autre. */
function otherPhoto() {
  dropImage();
  closePhoto();
  go('s-photo');
}

function setupAnalysis() {
  $('b-cancel').addEventListener('click', leaveAnalysis);
  $('b-fail-crop').addEventListener('click', cropAgain);
  $('b-fail-photo').addEventListener('click', otherPhoto);
  $('b-fail-go').addEventListener('click', skipAnalysis);
}

// ---------- Résultat ----------

/** Dit si l'image est chargée, donne le conseil et met en premier l'action conseillée (CPX-03). Le score reste caché (CPX-07). */
function fillResult() {
  const { age, sheet, source } = st, { level } = source.score, { name, about, advice, finer } = complexityText(level, age, sheet);
  const cellFor = rank => gridFor(source, AGES[age], rank, sheet).cell;
  const canCrop = st.photo !== null, { part, anyway, simpler } = adviceFor(level, canCrop);
  $('result-level').textContent = text('resultLevel', age, { name });
  $('result-about').textContent = about;
  $('result-advice').textContent = advice;
  $('result-advice').hidden = !advice || (simpler && !canCrop); // le conseil est de recadrer
  $('result-finer').textContent = finer;
  $('result-finer').hidden = !finer || cellFor(level) >= cellFor('simple'); // des cases déjà trop petites ne s'affinent pas (NIV-10)
  $('result-go').textContent = anyway ? text('resultAnyway', age) : text('resultGo', age);
  $('result-crop').textContent = simpler ? text('resultPart', age) : text('resultCrop', age);
  $('result-photo').textContent = simpler && age === 'enfant' ? text('resultSimpler', age) : text('otherPhoto', age);
  $('b-result-crop').hidden = !canCrop;
  $('b-result-crop').classList.toggle('ghost', !part);
  $('b-result-go').classList.toggle('ghost', part);
  $('result-next').prepend($(part ? 'b-result-crop' : 'b-result-go'));
}

/** Le retour de l'appareil ramène au recadrage, avec le même cadre, ou au choix de photo pour l'image d'exemple. */
function leaveResult() {
  if (st.photo) cropAgain(); else otherPhoto();
}

function setupResult() {
  $('b-result-go').addEventListener('click', () => { go('s-feuille'); fillSheet(); });
  $('b-result-crop').addEventListener('click', () => { go('s-cadre'); cropper.resize(); }); // le cadre est resté le même (CAD-06)
  $('b-result-photo').addEventListener('click', otherPhoto);
}

// ---------- Feuille ----------

/** Montre l'image avec sa grille, et dit ce qu'il y aura à tracer (PRJ-06). */
function fillSheet() {
  if (!st.img) prepare();
  st.painting = '';
  if (st.painted) { // la leçon a peint ses étapes par-dessus la photo
    st.painted = null;
    fill(sheets.step, st.img.rgba);
  }
  $('sheet-now').textContent = sheetText(st.img, st.age);
  drawSoon();
}

function leaveSheet() {
  const next = beforeSheet(Boolean(st.source.score), st.photo !== null);
  if (next === 's-cadre') { cropAgain(); return; }
  if (next === 's-photo') { otherPhoto(); return; }
  fillResult();
  go(next);
}

function setupSheet() {
  choices($('c-sheet'), sheetTexts, 'sheet', () => { prepare(); fillSheet(); });
  $('b-sheet-back').addEventListener('click', leaveSheet);
  $('b-sheet-go').addEventListener('click', () => {
    if (!st.img.analysis.peek('target')) { analyse(); return; }
    go('s-modele'); // déjà analysée pour cette feuille (ANA-17)
    draw();
  });
}

// ---------- Rendu final ----------

/** Peint une fois le dessin à atteindre (IMG-11) : en grand avant la première étape, et en petit à côté de chacune. */
async function paintGoal() {
  const { img } = st, target = img.analysis.peek('target');
  const found = await inTurns(paintSteps({ id: 'modele' }, img, { target }), () => st.img === img);
  if (!found) return;
  fill(sheets.goal, found.data);
  free(found.data);
  $('goal').hidden = false;
  if (['s-lecon', 's-modele'].includes(st.screen)) draw(); // il prend de la place à côté de l'étape
}

function leaveGoal() {
  const next = beforeGoal(st.img.resumed);
  if (next === 's-accueil') { dropImage(); goHome(); return; } // la place est déjà gardée
  go(next);
  fillSheet();
}

function setupGoal() {
  $('warmup-ex').innerHTML = warmup();
  $('b-goal-back').addEventListener('click', leaveGoal);
  $('b-goal-go').addEventListener('click', () => { if (st.img.zones && !st.img.begun) openZones(); else startLesson(); });
  $('b-goal-big').addEventListener('click', () => { $('d-goal').showModal(); draw(); trail.sync(); });
}

// ---------- Zones ----------

/** Les icônes de l'état d'une zone, avec leur mot (ACC-12). */
const STATE_ICONS = { todo: 'i-todo', now: 'i-pencil', done: 'i-check' };

/** Le mot de l'état d'une zone. */
const stateText = state => ({ todo: text('zoneTodo', st.age), now: text('zoneNow', st.age), done: text('zoneDone', st.age) })[state];

/**
 * Calcule les zones à proposer, si l'image est assez chargée (PRJ-07). Une leçon commencée sans zones n'en a pas besoin.
 * @returns {Promise<boolean>} vrai si des zones gardées, illisibles, viennent d'être remplacées
 */
async function proposeZones(img) {
  const lost = img.zones?.length === 0;
  if (lost) Object.assign(img, { zones: null, zoned: false }); // la leçon continue sur toute l'image, jusqu'à un nouveau choix
  const most = img.colored ? 0 : AGES[img.age ?? st.age].zones, count = zoneCount(img, img.score?.level, most);
  if (!count || (img.begun && !img.zones && !lost)) return false;
  img.tally = await img.analysis.view('tally').catch(() => null); // sans elle, aucune durée n'est annoncée
  if (st.img !== img) return false;
  try {
    img.proposed = await inTurns(zoneSteps(img, img, count), () => st.img === img);
  } catch (e) { return false; } // mémoire pleine : la leçon habituelle
  if (!img.proposed || img.zones) return false;
  img.zones = planOf(img.proposed);
  return lost;
}

/** Ouvre l'écran « Zones », avant la leçon ou depuis elle. « Annuler » ne remonte pas à une visite d'avant. */
function openZones(said = '') {
  st.zoning = { cell: null, picked: false, past: [], said };
  fill(sheets.zones, st.img.rgba);
  go('s-zones');
  showZones();
}

/** Le nom d'une zone, comme « Zone 2 (Visage) ». */
const zoneName = i => zoneText(i, st.img.zones[i], st.age);

/** Le temps à annoncer pour une zone, au rythme de l'âge actuel (MIN-01) ; 0 : rien à annoncer. */
const minutesOf = ({ cells }) => zoneMinutes(cells, lessonOf(st.img.colored, st.img.tones, st.img.drawing), AGES[st.age].min, st.img);

/** Ce que l'écran dit de la case choisie, ou de ce qui vient de changer (ACC-09). */
function zoneNow() {
  const { age, img: { zones }, zoning: { cell, picked, said } } = st;
  if (said) return said;
  if (!picked) return text('zonePick', age);
  const at = { cell: cellName(cell), zone: zoneName(zoneAt(zones, cell)) }, doors = doorsOf(zones, cell, st.img);
  if (zones[zoneAt(zones, cell)].state !== 'todo') return text('zoneStarted', age, at);
  return doors.length ? text('zoneCell', age, { ...at, others: either(doors.map(zoneName)) }) : text('zoneNowhere', age, at);
}

/** Un élément et son contenu ; un nom écrit par la personne y reste un simple texte. */
const make = (tag, props, ...inside) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...inside);
  return el;
};
const icon = id => make('span', { innerHTML: `<svg class="ico" aria-hidden="true"><use href="#${id}"/></svg>` }).firstChild;
const badge = i => { const el = make('span', { className: 'num', textContent: String(i + 1) }); el.setAttribute('aria-hidden', 'true'); return el; };

/** Met à jour tout l'écran : l'image, la case choisie, les zones voisines et la liste. */
function showZones() {
  const { age, img, zoning: { cell, picked, past } } = st, { zones, proposed } = img;
  const now = zoneNow();
  if ($('zone-now').textContent !== now) $('zone-now').textContent = now; // lu seulement quand il change
  $('zone-moves').replaceChildren(...(picked ? doorsOf(zones, cell, img) : []).map(i => {
    const b = make('button', { className: 'chip' }, badge(i), make('span', { textContent: zoneName(i) }));
    b.addEventListener('click', () => { putIn(i); $('zones-box').focus({ preventScroll: true }); }); // le bouton disparaît
    return b;
  }));
  for (const b of document.querySelectorAll('[data-pick]')) b.setAttribute('aria-disabled', String(!besideZone(...stepOf(b))));
  $('b-zone-undo').setAttribute('aria-disabled', String(!past.length));
  $('b-zone-restore').setAttribute('aria-disabled', String(!canRestore(zones, proposed)));
  $('zone-list').replaceChildren(...zones.map((zone, i) => {
    const name = make('button', { className: 'chip', textContent: text('zoneRename', age) });
    name.setAttribute('aria-label', text('zoneRenameOne', age, { zone: zoneName(i) }));
    name.addEventListener('click', () => askName(i));
    const minutes = minutesOf(zone);
    const li = make('li', {}, badge(i), make('div', {}, make('b', { textContent: zoneName(i) }), make('p', { textContent: sortedCells(zone).join(', ') }),
      ...(minutes ? [make('p', { textContent: zoneTimeText(minutes, age) })] : []),
      make('p', { className: 'state' }, icon(STATE_ICONS[zone.state]), stateText(zone.state))), name, ...(canDraw() && i !== zoneRank() ? [drawButton(i)] : []));
    li.dataset.state = zone.state;
    return li;
  }));
  draw();
}

/** Vrai si la personne peut ouvrir une zone d'ici : toute l'image est placée (PRJ-10). */
const canDraw = () => Boolean(st.img.begun && spot().zones) && st.at >= spanOf(st.lesson).first;

/** Le bouton qui ouvre une zone, ou qui revient sur une zone faite (PRJ-09). */
function drawButton(i) {
  const { age, img: { zones } } = st, seen = zones[i].state === 'done', zone = zoneName(i);
  const b = make('button', { className: 'chip', textContent: seen ? text('zoneSee', age) : text('zoneDraw', age) });
  b.setAttribute('aria-label', seen ? text('zoneSeeOne', age, { zone }) : text('zoneDrawOne', age, { zone }));
  b.addEventListener('click', () => { sheets.zones.width = 0; moveTo(enterZone(spot(), st.lesson, i)); openLesson(); });
  return b;
}

/** Vrai si « Revenir aux zones proposées » changerait quelque chose, sans toucher à une zone commencée. */
const canRestore = (zones, proposed) => Boolean(proposed) && !isStarted(zones) && !isSamePlan(zones, planOf(proposed));

const stepOf = button => button.dataset.pick.split(' ').map(Number);

/** La case à côté de la dernière regardée ; la première fois, celle où se trouve le numéro 1. */
function besideZone(dx, dy) {
  const { img: { zones, cols, rows }, zoning: { cell } } = st;
  if (cell) return neighbour(cell, dx, dy, cols, rows);
  return cellFrom(zones[0].cells[0]);
}

/** Choisit une case, ou aucune. */
function pickCell(cell, picked = true) {
  if (!cell) return; // le bord de la grille
  Object.assign(st.zoning, { cell, picked, said: '' });
  showZones();
}

/** Remplace les zones ; celles qui sont commencées gardent leurs cases, mais leur numéro peut changer. */
function setZones(zones) {
  st.way = followWay(st.way, st.img.zones, zones);
  st.img.zones = zones;
}

/** Change les zones : elles sont gardées avec le projet, et « Annuler » rend celles d'avant. */
function changeZones(zones, said) {
  st.zoning.past.push(st.img.zones);
  setZones(zones);
  st.zoning.said = said;
  keeper.track();
  showZones();
}

/** Met la case choisie dans une autre zone. Elle n'est plus choisie : le prochain appui sur l'image en choisit une autre. */
function putIn(to, stay = false) {
  const { age, img: { zones }, zoning } = st, cell = cellName(zoning.cell), after = moveCell(zones, zoning.cell, to);
  zoning.picked = stay;
  const zone = zoneText(zoneAt(after, zoning.cell), zones[to], age);
  changeZones(after, after.length < zones.length ? text('zoneGone', age, { cell, zone }) : text('zoneMoved', age, { cell, zone }));
}

/** Un appui sur l'image : choisit une case, puis la zone voisine où la mettre. */
function tapZone(cell) {
  const { img, zoning } = st, to = zoneAt(img.zones, cell);
  if (zoning.picked && cellName(cell) === cellName(zoning.cell)) { pickCell(cell, false); return; }
  if (zoning.picked && doorsOf(img.zones, zoning.cell, img).includes(to)) { putIn(to); return; }
  pickCell(cell);
}

/** Le rang de la zone que la fenêtre nomme. */
let named = 0;

function askName(i) {
  named = i;
  $('zone-name-title').textContent = text('zoneNameTitle', st.age, { zone: zoneText(i, { name: '' }, st.age) });
  $('zone-name').value = st.img.zones[i].name;
  $('d-zone').showModal(); trail.sync();
}

/** Donne le nom choisi ou écrit ; le clavier revient au bouton « Nommer », refait avec la liste. */
function giveName(name) {
  $('d-zone').close();
  const zones = nameZone(st.img.zones, named, name);
  if (zones[named].name !== st.img.zones[named].name) changeZones(zones, text('zoneRenamed', st.age, { zone: zoneText(named, zones[named], st.age) }));
  $('zone-list').children[named].querySelector('button').focus();
}

/** Revient à la leçon telle qu'elle était, ou au rendu final si elle n'a pas commencé. */
function leaveZones() {
  sheets.zones.width = 0;
  go(st.img.begun ? 's-lecon' : 's-modele');
  draw();
}

/**
 * « Garder ces zones » ou « Sans zones » : la leçon commence, ou reprend à la même sous-étape. Acceptées en route, les zones
 * comptent ce qui est déjà dessiné sur toute l'image ; refusées, leur état reste en mémoire.
 */
function chooseZones(zoned) {
  const { img } = st, same = Boolean(img.zoned) === zoned;
  img.zoned = zoned;
  if (img.begun && same) { leaveZones(); return; }
  sheets.zones.width = 0;
  if (!img.begun) { startLesson(); return; }
  if (zoned) moveTo(joinZones({ at: st.at, zones: img.zones }, st.lesson)); else { st.way = []; frameZone(); }
  openLesson();
}

function setupZones() {
  viewers.push(createZoneViewer($('zones-cv'), () => {
    const { img, zoning: { cell, picked } } = st;
    if (st.screen !== 's-zones' || !img) return null; // ailleurs, l'image est déjà libérée
    return { source: sheets.zones, cols: img.cols, rows: img.rows, zones: img.zones, cell: picked ? cell : null };
  }, {
    box: $('zones-box'), onTap: tapZone, onArrow: (dx, dy) => pickCell(besideZone(dx, dy)),
    onNumber: n => { if (st.zoning.picked && doorsOf(st.img.zones, st.zoning.cell, st.img).includes(n - 1)) putIn(n - 1, true); }
  }));
  for (const b of document.querySelectorAll('[data-pick]')) b.addEventListener('click', () => pickCell(besideZone(...stepOf(b))));
  $('b-zone-undo').addEventListener('click', () => {
    if (!st.zoning.past.length) return;
    setZones(st.zoning.past.pop());
    Object.assign(st.zoning, { picked: false, said: text('zoneUndone', st.age) });
    keeper.track();
    showZones();
  });
  $('b-zone-restore').addEventListener('click', () => {
    const { zones, proposed } = st.img;
    if (!canRestore(zones, proposed)) return;
    st.zoning.picked = false;
    changeZones(planOf(proposed), text('zoneRestored', st.age));
  });
  $('zone-names').replaceChildren(...zoneNames.map(name => {
    const b = make('button', { type: 'button', className: 'chip', textContent: name });
    b.addEventListener('click', () => giveName(name));
    return b;
  }));
  $('zone-form').addEventListener('submit', e => { e.preventDefault(); giveName($('zone-name').value); });
  $('b-zone-cancel').addEventListener('click', () => $('d-zone').close());
  $('b-zones').addEventListener('click', () => openZones());
  $('b-zones-back').addEventListener('click', leaveZones);
  $('b-zones-keep').addEventListener('click', () => chooseZones(true));
  $('b-zones-none').addEventListener('click', () => chooseZones(false));
}

// ---------- Leçon ----------

/** La sous-étape en cours. */
const now = () => st.lesson[st.at];

/** L'endroit de la leçon, pour `zoneway.js`. */
const spot = () => ({ at: st.at, way: st.way, zones: st.img?.zoned && st.img.zones?.length ? st.img.zones : null });

/** Le rang de la zone en cours ; -1 : la sous-étape porte sur toute l'image. */
const zoneRank = () => zoneOn(spot(), st.lesson);
/** La zone en cours, ou rien. */
const zoneNowOn = () => st.img?.zones?.[zoneRank()];

/** Ce que l'image montre d'office : la zone en cours, ou tout (ZON-10). */
function homeLook() {
  const zone = zoneNowOn(), { cols, rows } = st.img;
  return zone ? lookAt(zone, cols, rows, mostZoom()) : WHOLE;
}

/** Cadre la zone en cours, et oublie la case ouverte dans une autre. */
function frameZone() {
  closeCell();
  st.cell = null;
  setLook(homeLook());
}

/** Change d'endroit dans la leçon ; `renderStep()` l'affiche ensuite. */
function moveTo({ at, way, zones }) {
  const before = zoneRank();
  Object.assign(st, { at, way });
  if (zones) st.img.zones = zones;
  if (zoneRank() !== before) frameZone();
}

/** Remet le détail des contours à la valeur de l'expérience (NIV-05). */
function resetDetail() {
  st.detail = EXPS[st.exp].detail;
  $('t-detail').value = String(st.detail);
}

/**
 * À côté de l'image, la consigne passe avant les outils ; sur un téléphone, les outils restent sous l'image (UX-09). La page
 * elle-même change d'ordre, et pas seulement l'écran : le clavier suit ce que l'on voit (ACC-11).
 */
function arrangeLesson(wide) {
  const tools = $('lesson-tools'), say = $('lesson-say');
  if (wide) putFirst(say, tools, document.activeElement); else putFirst(tools, say, document.activeElement);
}

/** Commence la leçon, ou la rouvre si la personne n'a fait que revenir au rendu final (UX-03). */
function startLesson() {
  if (st.screen === 's-modele' && st.img.begun) { openLesson(); return; }
  if (!st.img.begun) Object.assign(st.img, { begun: true, age: st.age, exp: st.exp });
  $('warmup').open = false; // replié pour la leçon suivante
  st.lesson = lessonOf(st.img.colored, st.img.tones, st.img.drawing);
  st.at = 0;
  st.way = [];
  st.img.shaded = false;
  closeCell();
  st.cells = st.cell = null;
  st.done = {};
  if (st.img.zones) st.img.zones = st.img.zones.map(zone => ({ ...zone, state: 'todo', step: '' }));
  setLook(WHOLE);
  resetDetail();
  session.begin();
  keeper.look();
  $('end-state').textContent = '';
  album.clear();
  openLesson();
}

/** Montre la leçon à la sous-étape gardée ; le retour de l'appareil le fait aussi depuis la fin. */
function openLesson() {
  if (st.look === WHOLE) setLook(homeLook()); // une zone reprise se cadre de nouveau
  show('s-lecon');
  renderStep();
}

/** La sous-étape d'avant ; à la première, le rendu final, ou la feuille s'il n'est pas prêt. La photo reste ouverte. */
function leaveStep() {
  st.told = false;
  if (st.at > 0) { moveTo(stepBack(spot(), st.lesson)); renderStep(); return; }
  if ($('goal').hidden) { leaveGoal(); return; }
  go('s-modele');
  draw();
}

/** Affiche la sous-étape en cours : textes, exemple, image ; le focus va à son titre. */
function renderStep() {
  const { id, n, step, tone } = now(), last = st.at === st.lesson.length - 1, { age, img } = st, { zones } = spot(), i = zoneRank();
  if (i >= 0 && (tone > 0 || step === 'affiner')) img.shaded = true;
  st.grid = n <= EXPS[st.exp].gridTo;
  st.orig = st.mirror = false;
  st.map = true;
  $('dots').innerHTML = [...new Set(st.lesson.map(s => s.step))].map((s, i) =>
    `<li ${s === step ? 'class="now" aria-current="step"' : i + 1 < n ? 'class="done"' : ''}><span>${i + 1}</span><b>${stepNames[s]}</b></li>`).join('');
  $('st-zone').hidden = $('st-only').hidden = i < 0;
  $('st-zone').textContent = i < 0 ? '' : zonePlace(i, zones, age);
  $('st-together').hidden = !zones || st.at !== spanOf(st.lesson).last + 1;
  $('st-level').hidden = !st.told;
  $('st-paper').textContent = paperText(st.img, lessonAge());
  $('st-paper').hidden = st.at > 0;
  $('t-detail-w').hidden = !['contours', 'traits', 'encrage', 'petits', 'dessin'].includes(id);
  $('t-map').hidden = !hasMap(now());
  $('b-zones').hidden = !st.img.zones?.length;
  $('warm').hidden = id !== 'fondre';
  $('warm').open = false;
  $('scale').hidden = !usesTones(now());
  $('b-pencils').hidden = !usesPencils(now());
  $('tones').hidden = step !== 'ombres' || Boolean(img.shaded); // le parcours court garde ses trois tons (NIV-06)
  $('tones-kept').hidden = step !== 'ombres' || !img.shaded;
  $('prev-name').textContent = st.at === 0 ? text('otherPhoto', st.age) : text('back', st.age);
  const ends = i >= 0 && st.at === spanOf(st.lesson).last, another = ends && nextZone(finishZone(spot(), st.lesson).zones, i) >= 0;
  $('next-name').textContent = last ? text('finish', age) : another ? text('zoneNext', age) : ends ? text('zoneAll', age) : text('nextStep', age);
  for (const more of document.querySelectorAll('.more')) more.open = st.all;
  showTones();
  focusTitle();
  trail.sync();
  keeper.track();
  if (st.read) reader.start(); // dans le même geste : certains navigateurs l'exigent
}

/** L'âge auquel parlent les consignes de cette leçon (NIV-12). */
const lessonAge = () => guideAge(st.age, st.img.age, st.img.colored);

/** Affiche la durée de la zone en cours, ou celle de la sous-étape quand elle porte sur toute l'image (MIN-01). */
function showDuration() {
  const { age } = st, zone = zoneNowOn(), minutes = zone ? minutesOf(zone) : 0;
  $('st-dur').textContent = minutes ? zoneDurationText(minutes, age) : durationText(age);
  $('st-dur').hidden = Boolean(zone) && !minutes && AGES[age].min !== null; // une zone non mesurée : la durée d'une sous-étape serait fausse
}

/** Affiche ce qui dépend du nombre de tons : position, durée, textes, exemple, échelle de gris, choix et image. */
function showTones() {
  reader.stop(); // les textes changent
  const { tones } = st.img, age = lessonAge(), { title, count: place, act, why, stuck, check, terms } = stepTexts(st.lesson, st.at, age, tones, st.one);
  const items = list => list.map(t => Object.assign(document.createElement('li'), { textContent: t }));
  // Avec des zones, on s'arrête à la fin de l'une d'elles, puis à l'étape 5 (ETA-11).
  $('b-stop').hidden = !now().canStop || st.at === st.lesson.length - 1 || (zoneRank() >= 0 && st.at !== spanOf(st.lesson).last);
  $('st-count').textContent = place;
  showDuration();
  $('st-name').textContent = title;
  $('st-act').textContent = act;
  $('st-pencil').hidden = !now().tone; // seules les ombres se posent gris par gris
  $('st-pencil').textContent = now().tone ? shadeText(st.age, tones, now().tone, st.one) : '';
  $('st-why').textContent = why;
  $('st-check').textContent = check;
  $('st-stuck').replaceChildren(...items(stuck));
  $('tips-more').textContent = count('tips', stuck.length - 1);
  showTips(st.all);
  $('st-terms').replaceChildren(...items(terms));
  $('st-terms').hidden = !terms.length;
  $('st-ex').innerHTML = example(now(), tones);
  const greys = toneGreys(tones);
  $('scale-list').innerHTML = scaleTexts(age, tones).map((name, k) =>
    `<li>${swatch(greys[k])}<span>${name}</span></li>`).join('');
  for (const b of document.querySelectorAll('[data-tones]')) b.setAttribute('aria-pressed', String(Number(b.dataset.tones) === tones));
  drawSoon();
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
  trail.sync(); // le rang a pu changer
  keeper.track();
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

/** Met à jour les images affichées : celle de l'étape est peinte si elle change, puis chacune prend sa place à l'écran. */
function draw() {
  if (st.screen === 's-lecon') {
    keeper.track(); // le détail ou la case ont pu changer
    showCells();
    paintView();
    paintCell();
    for (const [b, on] of [['t-grid', st.grid], ['t-flip', st.flip], ['t-mirror', st.mirror], ['t-orig', st.orig], ['t-map', st.map]]) $(b).setAttribute('aria-pressed', String(on));
    $('legend').hidden = !hasMap(now()) || !st.map || st.orig;
    for (const li of $('legend').children) li.hidden = !li.dataset.on.split(' ').includes(now().id);
  }
  for (const id of ['cv', 'cell-cv', 'goal-small', 'goal-big']) $(id).classList.toggle('flip', st.flip);
  const note = st.mirror ? text('mirrorNote', st.age) : '';
  for (const el of document.querySelectorAll('.mirror')) if (el.textContent !== note) el.textContent = note; // lu seulement quand il change
  showLook();
  for (const viewer of viewers) viewer.fit();
  redraw();
}

/** `draw()` dans une autre tâche, une seule fois : les textes et la mise en page passent d'abord (PERF-05). */
let soon = 0;
function drawSoon() {
  soon ||= setTimeout(() => {
    soon = 0;
    if (st.img && ['s-feuille', 's-lecon'].includes(st.screen)) draw(); // la personne a pu quitter l'écran
  });
}

/** Le réglage dont dépend chaque vue : le détail des traits, ou le nombre de tons. */
const setting = name => name === 'layers' ? st.img.tones : name === 'lines' ? st.detail : undefined;

/** Demande une vue qui manque, puis redessine. Si elle échoue, la leçon continue avec ce qui est affiché (ANA-07). */
function fetchView(name) {
  const { img } = st;
  img.analysis.view(name, setting(name)).then(() => { if (st.img === img && st.screen === 's-lecon') draw(); }, () => { });
}

/**
 * La vue à peindre pour une sous-étape. En attendant l'analyse : la même vue avec l'ancien réglage (`null` : rien à
 * peindre), sinon la photo en gris pâle.
 */
function wanted(sub) {
  const { analysis } = st.img, needs = VIEWS[sub.id] ?? [];
  const missing = needs.filter(name => !analysis.peek(name, setting(name)));
  if (missing.length) {
    missing.forEach(fetchView);
    return st.painted?.id === sub.id ? null : wanted({ id: 'grille' });
  }
  return { sub, key: [sub.id, st.map, ...needs.map(setting)].join(), found: Object.fromEntries(needs.map(name => [name, analysis.peek(name, setting(name))])) };
}

/** Peint la vue de l'étape par tranches ; l'ancienne reste affichée jusque-là (PERF-05). */
async function paintView() {
  const { img, map } = st, job = wanted(st.orig ? { id: 'photo' } : now());
  if (!job || job.key === st.painting) return;
  st.painting = '';
  if (job.key === st.painted?.key) return;
  st.painting = job.key;
  const current = () => st.img === img && st.painting === job.key; // une autre photo ou une autre vue entre-temps
  await nextTask(); // l'écran se met à jour d'abord
  if (!current()) return;
  try {
    const done = await inTurns(paintSteps(job.sub, img, job.found, map), current);
    if (!done || !current()) return;
    fill(sheets.step, done.data);
    free(done.data);
    st.painted = { key: job.key, id: job.sub.id, spots: done.spots, over: done.over };
    paintCell(); // elle attendait peut-être une vue de la page
    redraw();
  } catch (e) { /* mémoire pleine : l'image d'avant reste affichée (ANA-07) */ }
  if (current()) st.painting = '';
}

// ---------- Case par case ----------

/** Le grand côté de la case agrandie avec ses alentours, en pixels : au plus, et au moins pour des traits nets. */
const CELL_SIDE = 1200, CELL_LEAST = 800;
/** Passer vite sur plusieurs cases ne relit pas la photo à chacune. */
const CELL_WAIT_MS = 200;

/** Vrai si la leçon montre une seule case (ETA-12). */
const inCells = () => st.cells ?? opensCells(now());

/** Les cases faites à cette sous-étape. */
const doneCells = () => st.done[now().id] ??= new Set();

/** Oublie la case agrandie et arrête son analyse. */
function closeCell() {
  st.near?.analysis?.close();
  if (st.near?.shot) free(st.near.shot.rgba); // la case suivante a besoin de cette mémoire (PERF-06)
  st.near = null;
  sheets.cell.width = 0;
}

/** Montre la case ou la page entière, avec les commandes qui vont avec. */
function showCells() {
  const on = inCells();
  $('t-cells').setAttribute('aria-pressed', String(on));
  $('t-grid').hidden = on; // le bord de la case est toujours là
  if (on !== $('cell-view').hidden && (!on || st.near)) { if (on) fillCell(); return; } // sans case : la leçon vient d'être reprise
  $('page-view').hidden = on;
  $('cell-view').hidden = !on;
  if (!on) { closeCell(); setLook(homeLook()); return; }
  goToCell(firstCell());
}

/** La case à ouvrir : celle que l'on regarde, sinon la dernière ouverte, sinon la première ; avec une zone, l'une des siennes. */
function firstCell() {
  const { look, cell, img: { cols, rows } } = st, home = homeLook(), zone = zoneNowOn();
  const framed = look.zoom === home.zoom && look.x === home.x && look.y === home.y;
  const seen = [look.zoom > 1 && !framed ? cellOf(look, cols, rows) : null, cell].find(c => c && (!zone || zone.cells.includes(cellName(c))));
  // `nextCell()` part de la dernière case : la première vient donc en premier.
  return seen ?? (zone ? nextCell({ c: cols - 1, r: rows - 1 }, cols, rows, doneCells(), zone.cells) ?? cellFrom(zone.cells[0]) : { c: 0, r: 0 });
}

/** Ouvre une case ; le rendu final, à côté, montre le même endroit (UX-13). */
function goToCell(cell) {
  const { cols, rows } = st.img;
  st.cell = cell;
  keeper.track();
  setLook(keepIn({ zoom: mostZoom(), x: (cell.c + 0.5) / cols, y: (cell.r + 0.5) / rows }, mostZoom()));
  openCell();
  fillCell(); // l'image suit le regard, avec les autres
}

/** Écrit le nom de la case, l'avancement (ETA-15) et les aides de la case. */
function fillCell() {
  const { cell, near, img: { cols, rows } } = st, done = doneCells(), name = cellName(cell), among = zoneNowOn()?.cells ?? null;
  const values = { cell: name, done: count('cells', among ? among.filter(c => done.has(c)).length : done.size), total: among?.length ?? cols * rows };
  const write = (id, s) => { if ($(id).textContent !== s) $(id).textContent = s; }; // lu seulement quand il change
  write('cell-now', among && !among.includes(name) ? text('cellOut', st.age, values) : text('cellNow', st.age, values));
  write('cell-state', near.failed ? text('cellPlain', st.age) : near.painted ? '' : text('cellWait', st.age));
  $('t-done').setAttribute('aria-pressed', String(done.has(name)));
  $('b-cell-next').setAttribute('aria-disabled', String(!nextCell(cell, cols, rows, done, among)));
  for (const b of document.querySelectorAll('[data-move]')) b.setAttribute('aria-disabled', String(!nextOnScreen(b)));
  $('cell-busy').hidden = !near.busy;
  $('cell-passes').hidden = !cellPasses().length;
}

/** La case où mène une flèche de l'écran ; à l'envers ou dans le miroir, elle va dans l'autre sens. */
function nextOnScreen(button) {
  const [dx, dy] = button.dataset.move.split(' ').map(Number);
  return neighbour(st.cell, ...onImage(dx, dy, st), st.img.cols, st.img.rows);
}

/** Les points de passage de la case (ETA-13), cherchés sur la page : la case voisine a les mêmes. */
function cellPasses() {
  const { img, cell, detail } = st, { cols, rows, analysis } = img, sub = now();
  if (st.orig) return [];
  const isLine = tracedRanks(sub, img.drawing), view = isLine ? analysis.peek('lines', detail) : sub.id === 'tour' ? analysis.peek('forms') : null;
  if (!view) return [];
  if (img.crossed?.view !== view || img.crossed.id !== sub.id) img.crossed = { view, id: sub.id, lines: crossings(view, isLine, img) }; // les mêmes pour toutes les cases
  return passages(img.crossed.lines, cell, cols, rows);
}

/** La case et ses alentours, relus sur la photo d'origine ; à défaut, tirés de l'image de travail. */
async function readCell({ file, pieces, origin, rgba, w, h, cols, rows }, area) {
  if (file && origin) {
    const part = inPhoto(area, origin, cols / rows), { turns } = origin;
    try { if (pieces) return await cropPieces(pieces, CELL_SIDE, part, turns, undefined, CELL_LEAST); } catch (e) { /* la photo entière, alors */ }
    try { return await cropPhoto(file, CELL_SIDE, part, turns, undefined, CELL_LEAST); } catch (e) { /* fichier illisible ou mémoire pleine */ }
  }
  const page = document.createElement('canvas');
  page.width = w; page.height = h;
  page.getContext('2d').putImageData(new ImageData(rgba, w, h), 0, 0);
  return cropPreview(page, { x: area.x * w, y: area.y * h, w: area.w * w, h: area.h * h }, { w, h }, 0, undefined, CELL_LEAST);
}

/** Relit et analyse la case ouverte. En attendant, ou si cela échoue, elle montre la page agrandie (ANA-07). */
async function openCell() {
  const { img, cell } = st, { cols, rows } = img, name = cellName(cell);
  if (st.near?.name === name) return;
  closeCell();
  const area = wideArea(cell, cols, rows), near = st.near = { name, area, analysis: null, shot: null, busy: false, painted: null, painting: '', failed: false };
  try {
    await new Promise(resolve => setTimeout(resolve, CELL_WAIT_MS));
    if (st.near !== near) return;
    const [outline, scale] = await Promise.all([img.analysis.view('outline'), img.analysis.view('scale')]);
    if (st.near !== near) return;
    const canvas = await readCell(img, area), { width: w, height: h } = canvas;
    if (st.near !== near) return;
    const { data: rgba } = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h);
    canvas.width = 0; // libère l'image, dont seuls les pixels servent
    const { levels, colored, drawing } = img, mm = w / (area.w * cols * img.cell * 10), inside = inPixels(cellArea(cell, cols, rows), area, w, h);
    near.shot = { w, h, rgba, mm, colored, drawing, pen: Math.max(w, h) / 277, cell: inside };
    const ratio = Math.max(w / area.w, h / area.h) / Math.max(w, h);
    near.analysis = openAnalysis({ w, h, rgba, mm, levels, colored, drawing, page: { ratio, cell: inside, scale, outline: cropOutline(outline, area) } });
    // Le rendu d'abord : l'analyse ne le garde pas après une autre réponse (ANA-16).
    [, near.busy] = await Promise.all([near.analysis.view('target'), near.analysis.view('busy')]);
  } catch (e) { failCell(near); return; }
  if (st.near === near && st.screen === 's-lecon') { fillCell(); redraw(); paintCell(); }
}

/** La case ne peut pas être affinée : la page agrandie reste affichée, et la leçon continue. */
function failCell(near) {
  if (st.near !== near) return;
  near.failed = true;
  near.painted = null;
  if (st.screen === 's-lecon') { fillCell(); redraw(); }
}

/** Peint la case de la sous-étape, avec les vues de la page et celles de la case (`cellViewSteps()`). */
async function paintCell() {
  const { near, img, map } = st;
  if (!near?.shot || near.failed || !inCells()) return;
  const sub = st.orig ? { id: 'photo' } : now(), needs = VIEWS[sub.id] ?? [], close = closeViews(sub, needs);
  const key = [sub.id, map, ...needs.map(setting)].join();
  if (key === near.painting) return;
  near.painting = '';
  if (key === near.painted?.key) return;
  const take = (analysis, names) => Object.fromEntries(names.map(name => [name, analysis.peek(name, setting(name))]));
  const found = take(near.analysis, close), page = take(img.analysis, needs);
  for (const name of close.filter(name => !found[name])) {
    near.analysis.view(name, setting(name)).then(() => { if (st.near === near && st.screen === 's-lecon') paintCell(); }, () => failCell(near));
  }
  if (close.some(name => !found[name]) || needs.some(name => !page[name])) return; // `paintView()` demande celles de la page
  near.painting = key;
  const { w, h } = near.shot, current = () => st.near === near && near.painting === key, shot = { ...near.shot, tones: img.tones };
  try {
    const views = await inTurns(cellViewSteps(sub, page, found, img, near.area, w, h), current);
    const done = views && current() && await inTurns(paintSteps(sub, shot, views, map), current);
    if (!done || !current()) return;
    fill(sheets.cell, done.data, near.shot);
    free(done.data);
    near.painted = { key, id: sub.id, spots: done.spots, over: done.over };
    near.painting = '';
    fillCell();
    redraw();
  } catch (e) { failCell(near); }
}

/** Ce que montre la case : sa propre image si elle est peinte pour cette sous-étape, sinon la page agrandie. */
function cellScene() {
  const { near, img, cell, flip, mirror, painted } = st;
  if (!near || !img) return null;
  const { cols, rows } = img, own = near.painted?.id === (st.orig ? 'photo' : now().id);
  const { spots, over } = (own ? near.painted : painted) ?? {}, area = own ? near.area : { x: 0, y: 0, w: 1, h: 1 };
  return { source: own ? sheets.cell : sheets.step, area, cell, cols, rows, flip, mirror, busy: near.busy, passes: cellPasses(), spots: own ? spots : [], over };
}

/** L'image de la case, créée au démarrage. */
let cellViewer;

function setupCells() {
  const turnTo = cell => { if (cell) goToCell(cell); };
  cellViewer = createCellViewer($('cell-cv'), cellScene, { box: $('cell-box'), onMove: (dx, dy) => turnTo(neighbour(st.cell, dx, dy, st.img.cols, st.img.rows)) });
  viewers.push(cellViewer);
  $('t-cells').addEventListener('click', () => { st.cells = !inCells(); draw(); });
  for (const b of document.querySelectorAll('[data-move]')) b.addEventListener('click', () => turnTo(nextOnScreen(b)));
  $('b-cell-next').addEventListener('click', () => turnTo(nextCell(st.cell, st.img.cols, st.img.rows, doneCells(), zoneNowOn()?.cells)));
  $('t-done').addEventListener('click', () => {
    const done = doneCells(), name = cellName(st.cell);
    if (!done.delete(name)) done.add(name);
    keeper.track();
    fillCell();
  });
}

// ---------- Moins d'aides ----------

/** Montre la proposition de l'écran de fin, s'il y en a une. */
function fillLess() {
  $('end-less').hidden = !offersLess(st.exp, st.lessons);
}

/** Compte la leçon qui se termine (ETA-20). */
function countLesson() {
  if (!isCounted(st.img)) return;
  st.img.counted = true;
  st.lessons++;
  saveProfile();
  fillLess();
}

/** Passe à l'expérience choisie, ou garde la même : la question revient après d'autres leçons (ETA-05). */
function answerLess(exp) {
  const changed = exp !== st.exp;
  st.exp = exp;
  st.lessons = 0;
  check('exp');
  keepLevel();
  $('end-state').textContent = changed ? text('lessDone', st.age) : text('lessKept', st.age);
  focusHere(); // les boutons ont disparu
}

// ---------- Zoom ----------

/** Les images peintes, à la taille de l'image de travail : l'étape et le rendu final. Le zoom ne fait que les recopier (PERF-04). */
const sheets = { step: document.createElement('canvas'), goal: document.createElement('canvas'), cell: document.createElement('canvas'), zones: document.createElement('canvas') };
/** Les images à l'écran, qui montrent toutes le même endroit (UX-13). */
const viewers = [];

/** Pose des pixels sur une image. */
function fill(sheet, data, { w, h } = st.img) {
  if (sheet.width !== w || sheet.height !== h) { sheet.width = w; sheet.height = h; }
  sheet.getContext('2d').putImageData(new ImageData(data, w, h), 0, 0);
}

/** Le plus grand zoom de l'image en cours. */
const mostZoom = () => maxZoom(st.img.cols, st.img.rows);

/** Dit la case au centre, et montre les flèches seulement si l'image est agrandie. */
function showLook() {
  const { look, img: { cols, rows } } = st, cell = text('zoomCell', st.age, { cell: cellAt(look, cols, rows) });
  for (const el of document.querySelectorAll('.cell')) if (el.textContent !== cell) el.textContent = cell; // lu seulement quand il change
  for (const el of document.querySelectorAll('.pan')) el.hidden = look.zoom === 1; // rien à déplacer quand l'image est entière
  for (const el of document.querySelectorAll('.lens')) el.toggleAttribute('data-zoomed', look.zoom > 1);
}

/** Les numéros des tons ; dans une zone, les siens seulement, et le reste est estompé (ZON-10). */
function zoneMarks(spots = []) {
  const zone = zoneNowOn(), { cols, rows, w, h } = st.img;
  if (!zone) return { spots };
  return {
    spots: spots.filter(({ x, y }) => zone.cells.includes(cellName(cellOf({ x: x / w, y: y / h }, cols, rows)))),
    mark: (ctx, place) => drawAround(ctx, place, { source: sheets.step, cols, rows }, zone)
  };
}

let frame = 0;
/** Redessine à la prochaine image de l'écran, une seule fois : plusieurs changements de suite ne coûtent qu'un dessin (PERF-05). */
function redraw() {
  frame ||= requestAnimationFrame(() => {
    frame = 0;
    for (const viewer of viewers) viewer.draw();
  });
}

/** Montre un autre endroit : le dessin suit. */
function setLook(look) {
  st.look = look;
  showLook();
  redraw();
}

function setupZoom() {
  for (const place of document.querySelectorAll('.zoom')) place.prepend($('zoom-tools').content.cloneNode(true));
  const scene = (source, more) => () => st.img && { source, cols: st.img.cols, rows: st.img.rows, look: st.look, home: homeLook(), most: mostZoom(), ...more() };
  const views = {
    'sheet-cv': scene(sheets.step, () => ({ margin: true, grid: true, look: WHOLE })), // sans zoom : celui de la leçon attend le retour
    cv: scene(sheets.step, () => ({ margin: true, grid: st.grid, flip: st.flip, mirror: st.mirror, over: st.painted?.over, ...zoneMarks(st.painted?.spots) })),
    'goal-cv': scene(sheets.goal, () => ({})),
    'goal-small': scene(sheets.goal, () => ({ flip: st.flip, mirror: st.mirror })),
    'goal-big': scene(sheets.goal, () => ({ margin: st.grid, grid: st.grid, flip: st.flip, mirror: st.mirror }))
  };
  for (const [id, view] of Object.entries(views)) {
    const box = $(id).closest('.lens');
    viewers.push(createViewer($(id), view, box && { box, onLook: setLook }));
    if (!box) continue; // le petit rendu final suit l'étape
    for (const b of box.parentElement.querySelectorAll('[data-key]')) b.addEventListener('click', () => setLook(turnKey(b.dataset.key, view())));
  }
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
  choices($('c-exp'), expTexts, 'exp', () => { if (!st.img?.begun) resetDetail(); }); // une leçon commencée garde ses traits (NIV-12)
  choices($('c-kind'), kindTexts, 'kind');
  choices($('c-course'), courseTexts, 'course', fillSettings);
  reader = setupReader(locale);
  setupKept();
  setupDrawings();
  setupSettings();
  setupPencils();
  setupZoom();
  setupCells();
  fillTexts();

  $('b-go').addEventListener('click', () => {
    if (!st.known && !offersReading(st.age)) st.read = false; // choisi pour un autre âge, puis caché
    if (st.level && st.level.exp !== st.exp) st.lessons = 0; // le compte vaut pour une expérience (ETA-05)
    keepLevel();
    const next = afterLevel(st.known);
    st.known = true;
    go(next);
  });
  $('b-project').addEventListener('click', newProject);
  for (const b of ['b-settings', 'b-home-settings']) $(b).addEventListener('click', openSettings);
  $('b-level').addEventListener('click', openLevel);
  $('b-settings-back').addEventListener('click', closeSettings);
  for (const b of ['b-privacy', 'b-level-privacy']) $(b).addEventListener('click', openPrivacy);
  $('b-privacy-back').addEventListener('click', closePrivacy);
  $('b-home').addEventListener('click', leavePhoto);
  $('f-photo').addEventListener('change', e => { openFile(e.target.files[0]); e.target.value = ''; });
  $('b-sample').addEventListener('click', () => {
    const canvas = sampleCanvas(), { width, height } = canvas;
    dropImage();
    rateImage({ canvas, width, height, file: null, origin: null, drawing: false });
  });

  setupCrop();
  setupAnalysis();
  setupResult();
  setupSheet();
  setupGoal();
  setupZones();

  const wide = matchMedia('(min-width: 600px)'); // la même largeur que dans la CSS
  wide.addEventListener('change', () => arrangeLesson(wide.matches));
  arrangeLesson(wide.matches);

  $('t-grid').addEventListener('click', () => { st.grid = !st.grid; draw(); });
  $('t-flip').addEventListener('click', () => { st.flip = !st.flip; draw(); });
  $('t-mirror').addEventListener('click', () => { st.mirror = !st.mirror; draw(); });
  $('t-orig').addEventListener('click', () => { st.orig = !st.orig; draw(); });
  $('t-map').addEventListener('click', () => { st.map = !st.map; draw(); });
  $('b-tips').addEventListener('click', () => { showTips(true); $('st-stuck').focus(); });
  $('t-detail').addEventListener('input', e => { st.detail = Number(e.target.value); draw(); });

  $('tones-list').innerHTML = TONE_COUNTS.map(n => `<button class="chip" data-tones="${n}" aria-pressed="false">${n}</button>`).join('');
  for (const b of document.querySelectorAll('[data-tones]')) b.addEventListener('click', () => setTones(Number(b.dataset.tones)));

  $('b-prev').addEventListener('click', () => { if (st.at === 0) otherPhoto(); else leaveStep(); });
  $('b-next').addEventListener('click', () => {
    st.told = false;
    const next = stepOn(spot(), st.lesson);
    if (next) { moveTo(next); renderStep(); return; }
    countLesson();
    go('s-fin');
  });
  $('b-stop').addEventListener('click', () => {
    moveTo(finishZone(spot(), st.lesson)); // la zone en cours est finie
    keeper.track();
    countLesson();
    go('s-fin');
  });
  $('b-again').addEventListener('click', () => startLesson());
  $('b-less').addEventListener('click', () => answerLess(nextExp(st.exp)));
  $('b-same').addEventListener('click', () => answerLess(st.exp));
  $('b-new').addEventListener('click', newProject);
  // Tourner l'appareil ou zoomer change la taille de l'image : ses lettres ou son cadre sont redessinés.
  addEventListener('resize', () => { if (['s-feuille', 's-lecon', 's-modele', 's-zones'].includes(st.screen)) draw(); if (st.screen === 's-cadre') cropper.resize(); });

  setupBack();
  setupAwake();
  setupSession();
  show(firstScreen(st.known));
  keeper.look(); // l'accueil propose « Reprendre » (UX-02, UX-08)
  setupInstall(() => st.age, trail.sync);
  setupUpdate();
  setupOffline();
}

boot();
