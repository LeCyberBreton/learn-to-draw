// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file « Mes dessins » à l'écran : ajouter la photo d'un dessin fini, revoir la liste, comparer un dessin à son modèle, l'effacer
 * (SUI-01, SUI-04, SUI-12, SUI-13), en garder une copie dans un fichier et la rouvrir (EXP-01, EXP-04). Ce qui est gardé passe par `gallery.js`.
 */
import { BackupError, backupName, backupOf, restore } from './backup.js';
import { QUALITY, SIDE, THUMB_SIDE, dayOf } from './gallery.js';
import { drawPart, openPhoto, workSize } from './photo.js';
import { bareJpeg } from './project.js';
import { count, dayText, errorText, text } from './texts.js';

const $ = id => document.getElementById(id);

/** Un canvas en JPEG, sans aucune note (DON-10). */
async function jpegOf(canvas) {
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', QUALITY));
  return blob && bareJpeg(new Uint8Array(await blob.arrayBuffer()));
}

/** La photo d'un dessin et sa vignette, réduites. Le fichier choisi n'est pas gardé. */
async function picturesOf(file) {
  const { canvas } = await openPhoto(file, SIDE), { width, height } = canvas, { w, h } = workSize(width, height, THUMB_SIDE);
  const small = drawPart(document.createElement('canvas'), canvas, w, h, { x: 0, y: 0, w: width, h: height });
  const [photo, thumb] = [await jpegOf(canvas), await jpegOf(small)];
  canvas.width = small.width = 0; // libère les images, dont seules les copies servent
  return { photo, thumb };
}

/** La vignette d'une photo déjà réduite, qui vient d'une copie. L'ouvrir vérifie aussi qu'elle s'affiche (EXP-08). */
async function thumbOf(photo) {
  const { canvas } = await openPhoto(new Blob([photo], { type: 'image/jpeg' }), THUMB_SIDE), thumb = await jpegOf(canvas);
  canvas.width = 0;
  return thumb;
}

/** Le temps laissé au navigateur pour enregistrer le fichier avant d'oublier son adresse. */
const SAVE_MS = 60000;

/**
 * Donne un fichier à la personne : le partage du système si l'appareil le propose, sinon un téléchargement (EXP-02).
 * @param {File} file
 * @returns {Promise<'shared' | 'saved' | 'left'>} `left` : elle a renoncé
 */
async function giveFile(file) {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (e) { if (e.name === 'AbortError') return 'left'; } // sinon, refusé : le téléchargement prend le relais
  }
  const url = URL.createObjectURL(file);
  Object.assign($('copy-link'), { href: url, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(url), SAVE_MS);
  return 'saved';
}

/**
 * @param {object} the
 * @param {ReturnType<typeof createGallery>} the.gallery de `gallery.js`
 * @param {() => string} the.age
 * @param {() => string} the.screen l'écran affiché
 * @param {(id: string) => void} the.go affiche un écran
 * @param {() => HTMLCanvasElement | null} the.model le dessin à atteindre de la leçon qui se termine, s'il est peint
 * @param {() => void} the.onOpen une fenêtre vient de s'ouvrir
 * @param {() => void} the.onAdded un dessin vient d'être gardé
 */
export function setupAlbum({ gallery, age, screen, go, model, onOpen, onAdded }) {
  let shown = null, busy = false;
  /** Les adresses des images affichées, rendues dès qu'elles ne servent plus. */
  const urls = { list: [], one: [] };

  const release = name => { for (const url of urls[name].splice(0)) URL.revokeObjectURL(url); };

  /** Une image de la page, faite d'octets gardés. */
  function picture(name, bytes, alt) {
    const url = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
    urls[name].push(url);
    return Object.assign(document.createElement('img'), { src: url, alt });
  }

  const tell = message => { for (const el of document.querySelectorAll('[data-album-now]')) el.textContent = message; };

  /** Une ligne de la liste : la vignette, le rang du dessin et sa date. */
  function row(card, rank) {
    const item = document.createElement('li'), button = document.createElement('button'), name = document.createElement('b'), day = document.createElement('span');
    button.className = 'drawing';
    name.textContent = text('drawingRank', age(), { n: rank });
    day.textContent = dayText(card.day);
    button.append(picture('list', card.thumb, ''), name, day);
    button.addEventListener('click', () => openOne(card));
    item.append(button);
    return item;
  }

  /** Relit la liste. */
  async function fillList() {
    const { state, cards } = await gallery.list();
    release('list');
    $('drawing-list').replaceChildren(...cards.map((card, i) => row(card, cards.length - i)));
    $('copy-save').hidden = !cards.length; // rien à copier
    $('drawings-none').hidden = cards.length > 0 || state !== 'done';
    if (state !== 'done') tell(text('albumBlocked', age()));
  }

  function openList() {
    shown = null;
    tell('');
    $('copy-now').textContent = '';
    go('s-dessins');
    release('one');
    $('drawing-views').replaceChildren();
    return fillList();
  }

  /** La fiche d'un dessin, à côté de son modèle s'il en a un (SUI-12). */
  async function openOne(card) {
    const images = await gallery.load(card.n);
    if (screen() !== 's-dessins') return; // la personne est partie entre-temps
    if (!images) { tell(text('albumUnreadable', age())); return; }
    shown = card;
    const view = (bytes, caption) => {
      const figure = document.createElement('figure'), name = document.createElement('figcaption');
      figure.className = 'view';
      name.textContent = caption;
      figure.append(picture('one', bytes, caption), name);
      return figure;
    };
    release('one');
    $('drawing-views').replaceChildren(view(images.photo, text('drawingMine', age())), ...images.model ? [view(images.model, text('drawingModel', age()))] : []);
    $('drawing-day').textContent = dayText(card.day);
    go('s-dessin');
  }

  /** Garde la photo d'un dessin ; à la fin d'une leçon, avec son modèle. */
  async function add(file, withModel) {
    if (!file || busy) return;
    busy = true;
    tell(text('photoOpening', age()));
    try {
      const canvas = withModel ? model() : null, kept = canvas && await jpegOf(canvas).catch(() => null);
      const { photo, thumb } = await picturesOf(file);
      const state = photo && thumb ? await gallery.add({ day: dayOf(new Date()), photo, thumb, model: kept }) : 'blocked';
      tell(state === 'done' ? text('albumDone', age()) : state === 'full' ? text('albumFull', age()) : text('albumBlocked', age()));
      if (state !== 'done') return;
      if (screen() === 's-dessins') fillList();
      onAdded();
    } catch (e) {
      tell(errorText(e.reason ?? 'photo', age()));
    } finally {
      busy = false;
    }
  }

  const say = message => { $('copy-now').textContent = message; };

  /** Met tous les dessins dans un fichier, et le donne à la personne. Rien n'est envoyé (EXP-06). */
  async function saveCopy() {
    if (busy) return;
    busy = true;
    say(text('copyBusy', age()));
    try {
      const { cards } = await gallery.list(), { blob, count: kept, missed } = await backupOf(cards, gallery.load, text('copyReadme', age()));
      if (!kept) { say(text('copyFailed', age())); return; }
      const given = await giveFile(new File([blob], backupName(dayOf(new Date())), { type: blob.type }));
      const done = given === 'shared' ? text('copyShared', age(), { drawings: count('drawings', kept) }) : text('copySaved', age(), { drawings: count('drawings', kept) });
      say(given === 'left' ? '' : missed ? `${done} ${count('missed', missed)}` : done);
    } catch (e) {
      say(text('copyFailed', age())); // mémoire ou place insuffisante
    } finally {
      busy = false;
    }
  }

  /** Ajoute les dessins d'une copie à ceux de l'appareil (EXP-04). */
  async function openCopy(file) {
    if (!file || busy) return;
    busy = true;
    say(text('copyChecking', age()));
    try {
      const { state, added, already } = await restore(file, gallery, thumbOf);
      if (added) onAdded();
      if (added && screen() === 's-dessins') await fillList();
      const drawings = count('drawings', added);
      say(state === 'blocked' ? text('albumBlocked', age()) : state === 'full' ? (added ? text('copyFull', age(), { drawings }) : text('albumFull', age()))
        : !added ? text('copyAlready', age()) : already ? `${text('copyAdded', age(), { drawings })} ${count('already', already)}` : text('copyAdded', age(), { drawings }));
    } catch (e) {
      say(e instanceof BackupError && e.reason === 'newer' ? text('copyNewer', age()) : text('copyBad', age()));
    } finally {
      busy = false;
    }
  }

  async function erase() {
    const { n } = shown, state = await gallery.remove(n);
    await openList();
    tell(state === 'done' ? text('drawingErased', age()) : text('eraseFailed', age()));
  }

  for (const [id, withModel] of [['f-drawing', false], ['f-finished', true]]) {
    $(id).addEventListener('change', e => { add(e.target.files[0], withModel); e.target.value = ''; }); // le même fichier peut être choisi de nouveau
  }
  $('b-drawings').addEventListener('click', openList);
  $('b-drawing-erase').addEventListener('click', () => {
    $('drawing-erase-text').textContent = text('drawingEraseText', age(), { day: dayText(shown.day) });
    $('d-drawing').showModal();
    onOpen();
  });
  $('f-copy').addEventListener('change', e => { openCopy(e.target.files[0]); e.target.value = ''; });
  $('b-copy').addEventListener('click', saveCopy);
  $('b-drawing-yes').addEventListener('click', erase);
  $('b-drawing-back').addEventListener('click', openList);

  return {
    openList,
    /** Oublie le dernier message, quand une autre leçon commence. */
    clear: () => tell('')
  };
}
