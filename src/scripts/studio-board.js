import { galleryPlayback } from './gallery-playback.js';
import { collectPhotoReferences, photoReferenceLines, summarizePhotoReferences } from './photo-brief.js';

const catalog = () => import('./studio-catalog.js');
const photoPattern = /^[a-z0-9-]+:[a-z0-9-]+$/;
const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
};
const action = (text, name, id) => {
  const button = element('button', text);
  button.type = 'button';
  button.dataset[name] = id;
  return button;
};

export function createBoard(options) {
  let memory = [];
  let storageAvailable = true;
  const clean = (records) => Array.isArray(records) ? records.filter((record) => record && photoPattern.test(record.id) && typeof record.name === 'string' && typeof record.note === 'string') : [];
  function all() {
    if (!storageAvailable) return memory;
    try { memory = clean(JSON.parse(localStorage.getItem(options.storageKey) || '[]')); }
    catch { storageAvailable = false; }
    return memory;
  }
  function write(records) {
    memory = records;
    if (storageAvailable) {
      try { localStorage.setItem(options.storageKey, JSON.stringify(records)); }
      catch { storageAvailable = false; }
    }
    document.dispatchEvent(new Event('studio-board-change'));
    return storageAvailable;
  }
  function add(id) {
    const saved = all();
    if (saved.some((record) => record.id === id)) return { entry: true, persisted: storageAvailable };
    if (saved.length >= options.maximumPhotos) return { entry: false, persisted: storageAvailable };
    return { entry: true, persisted: write([{ id, name: '', note: '' }, ...saved]) };
  }
  return {
    all, add, has: (id) => all().some((record) => record.id === id),
    remove: (id) => write(all().filter((record) => record.id !== id)),
    edit: (id, name, note) => write(all().map((record) => record.id === id ? { id, name, note } : record)),
  };
}

export function boardUi(board, settings) {
  const editor = document.querySelector('#board-editor');
  const toast = document.querySelector('[data-save-toast]');
  const viewer = document.querySelector('#lightbox-dialog');
  const panel = viewer.querySelector('[data-viewer-tools]');
  const save = viewer.querySelector('[data-viewer-save]');
  const ask = viewer.querySelector('[data-viewer-ask]');
  const source = viewer.querySelector('[data-viewer-source]');
  let shown;
  let editing;
  let returnFocus;
  let toastId;
  let toastTimer;
  const defaultHost = toast?.parentElement;

  function hideToast() {
    clearTimeout(toastTimer);
    if (!toast) return;
    toast.hidden = true;
    defaultHost.append(toast);
  }

  function notify(message, id = '') {
    if (!toast) return;
    clearTimeout(toastTimer);
    (viewer.open ? viewer : defaultHost).append(toast);
    toastId = id;
    toast.querySelector('[data-toast-message]').textContent = message;
    toast.querySelector('[data-toast-edit]').hidden = !id;
    toast.querySelector('a').href = id ? `/events-board/?photo=${encodeURIComponent(id)}` : '/events-board/';
    toast.hidden = false;
    toastTimer = setTimeout(() => {
      if (!toast.contains(document.activeElement)) hideToast();
    }, id ? 11000 : 5500);
  }

  function showViewer(trigger) {
    shown = trigger?.dataset.photoId ? {
      id: trigger.dataset.photoId,
      route: trigger.dataset.printStory || trigger.dataset.photoRoute,
    } : null;
    if (!panel) return;
    panel.hidden = !shown;
    if (!shown) return;
    const hash = shown.id.split(':')[1];
    source.href = `${shown.route}#photo-${hash}`;
    sync();
  }

  function sync() {
    if (!save || !shown) return;
    const saved = board.has(shown.id);
    save.setAttribute('aria-pressed', String(saved));
    save.querySelector('span').textContent = saved ? 'Saved to Events Board' : 'Save photo';
  }
  document.addEventListener('studio-board-change', sync);

  async function edit(id, trigger) {
    const existing = board.all().find((record) => record.id === id);
    if (!editor || !existing) return;
    editing = id;
    returnFocus = trigger;
    const form = editor.querySelector('form');
    form.elements.name.value = existing.name;
    form.elements.note.value = existing.note;
    editor.querySelector('[data-editor-status]').textContent = '';
    if (!editor.open) editor.showModal();
    const { findPhoto } = await catalog();
    if (editing === id && editor.open) form.elements.name.placeholder = findPhoto(id)?.title || 'Give this save a name';
  }
  editor?.querySelector('[data-editor-close]').addEventListener('click', () => editor.close());
  editor?.addEventListener('close', () => {
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    else if (viewer.open) save?.focus({ preventScroll: true });
    else if (editing) document.querySelector(`[data-board-edit="${CSS.escape(editing)}"]`)?.focus({ preventScroll: true });
  });
  editor?.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!board.has(editing)) {
      editor.querySelector('[data-editor-status]').textContent = 'This photo is no longer saved.';
      return;
    }
    const persisted = board.edit(editing, form.elements.name.value.trim(), form.elements.note.value.trim());
    editor.close();
    notify(persisted ? 'Photo details updated.' : 'Photo details updated for this visit.', editing);
  });

  save?.addEventListener('click', () => {
    if (!shown) return;
    if (board.has(shown.id)) {
      void edit(shown.id, save);
      return;
    }
    const { entry, persisted } = board.add(shown.id);
    notify(!entry ? 'Your Events Board is full. Remove a photo to make room.' : persisted ? 'Saved to your Events Board.' : 'Saved for this visit. Browser storage is unavailable.', entry ? shown.id : '');
    sync();
  });
  ask?.addEventListener('click', () => {
    if (shown) document.dispatchEvent(new CustomEvent('studio-ask', { detail: { photoId: shown.id, trigger: ask } }));
  });
  toast?.querySelector('[data-toast-edit]').addEventListener('click', (event) => void edit(toastId, event.currentTarget));
  toast?.querySelector('[data-toast-close]').addEventListener('click', hideToast);
  viewer.addEventListener('close', hideToast);
  window.addEventListener('storage', (event) => {
    if (event.key === settings.eventsBoard.storageKey || event.key === null) document.dispatchEvent(new Event('studio-board-change'));
  });

  function init(root, signal, reduced) {
    const section = root.querySelector('[data-events-board]');
    if (!section) return;
    const list = section.querySelector('[data-board-list]');
    const empty = section.querySelector('[data-board-empty]');
    const status = section.querySelector('[data-board-status]');
    const announced = section.querySelector('[data-board-announcement]');
    const actions = section.querySelector('[data-board-actions]');
    const orbit = settings.features.boardOrbit;
    const orbitUi = section.querySelector('[data-board-orbit-ui]');
    const detail = section.querySelector('[data-board-selected]');
    const indexList = section.querySelector('[data-board-index]');
    const play = section.querySelector('[data-board-play]');
    const stepButtons = [...section.querySelectorAll('[data-board-step]')];
    const cards = new Map();
    const selection = new URLSearchParams(location.search).get('photo');
    let selected = selection;
    let entries = [];
    let playing = Boolean(orbit && settings.motion.boardAutoplay && !reduced);
    let hovered = false;
    let revision = 0;

    const schedule = orbit ? galleryPlayback(list, {
      interval: Math.max(3000, settings.motion.boardIntervalMs),
      coverage: settings.motion.sceneVisibility,
      canPlay: () => playing && !hovered && entries.length > 1 && !list.contains(document.activeElement) && !detail.contains(document.activeElement),
      advance: () => advance(1),
    }, signal) : () => {};

    function photoDetails(reference) {
      const { entry, item } = reference;
      const category = element('p', item.collection.type, 'eyebrow');
      const heading = element('h2', entry.name || item.title);
      const collection = element('a', item.collection.title, 'text-link');
      collection.href = item.link;
      const tools = element('div', '', 'board-card__actions');
      tools.append(action('Edit name or note', 'boardEdit', item.id));
      if (settings.features.studioAssistant) tools.append(action('Ask about this photo', 'boardAsk', item.id));
      tools.append(action('Remove', 'boardRemove', item.id));
      return [category, heading, collection, ...(entry.note ? [element('p', entry.note, 'board-card__note')] : []), tools];
    }

    function createCard({ item }) {
      const card = element('article', '', 'board-card');
      const open = element('a', '', 'board-card__image');
      open.href = item.image;
      open.dataset.lightbox = '';
      open.dataset.photoId = item.id;
      open.dataset.photoRoute = item.collection.route;
      open.dataset.caption = item.title;
      const image = element('img');
      image.src = item.thumbnail;
      if (item.medium !== item.thumbnail) {
        const srcset = new Map([[item.thumbnail, 480], [item.medium, Math.min(item.width, 960)], [item.image, item.width]]);
        image.srcset = [...srcset].map(([path, width]) => `${path} ${width}w`).join(', ');
        image.sizes = orbit ? '(max-width: 600px) 170px, 320px' : '(max-width: 520px) 92vw, 32vw';
      }
      image.alt = item.title;
      image.loading = 'lazy';
      image.decoding = 'async';
      image.width = item.width;
      image.height = item.height;
      open.append(image);
      const caption = element('span', '', 'board-print__caption');
      const content = element('div', '', 'board-card__detail');
      if (orbit) open.append(caption);
      card.append(open);
      if (!orbit) card.append(content);
      return { card, open, caption, content };
    }

    function positionPrints() {
      if (!orbit || !entries.length) return;
      const current = entries.findIndex(({ item }) => item.id === selected);
      const center = Math.max(0, current);
      const available = Math.min(entries.length - 1, list.clientWidth < 560 ? 6 : 8);
      const ring = new Map();
      for (let i = 1; i <= available; i++) ring.set(entries[(center + i) % entries.length].item.id, i - 1);
      const width = list.clientWidth;
      const height = list.clientHeight;
      for (const [id, { card, open }] of cards) {
        const focus = id === selected;
        const index = ring.get(id);
        const onRing = Number.isInteger(index);
        const angle = onRing ? -Math.PI / 2 + index * Math.PI * 2 / available : 0;
        const short = width < 560;
        card.style.setProperty('--board-x', `${onRing ? Math.cos(angle) * width * (short ? .325 : .329) : 0}px`);
        card.style.setProperty('--board-y', `${onRing ? Math.sin(angle) * height * (short ? .313 : .34) : 0}px`);
        card.style.setProperty('--board-turn', `${onRing ? Math.cos(angle) * 12 + (index % 2 ? 4 : -4) : 0}deg`);
        card.dataset.boardPrint = focus ? 'center' : 'side';
        card.hidden = !focus && !onRing;
        open.setAttribute('aria-label', focus ? `Open full photograph: ${open.dataset.printName}` : `Bring ${open.dataset.printName} to the center`);
      }
    }

    function select(id, announceChange = false) {
      const reference = entries.find(({ item }) => item.id === id);
      if (!reference) return;
      selected = id;
      positionPrints();
      detail?.replaceChildren(...photoDetails(reference));
      if (orbitUi) orbitUi.querySelector('[data-board-position]').textContent = `${entries.indexOf(reference) + 1} / ${entries.length}`;
      if (announceChange) announced.textContent = `${reference.entry.name || reference.item.title} centered.`;
      schedule();
    }

    function advance(delta, manual = false) {
      if (entries.length < 2) return;
      const current = entries.findIndex(({ item }) => item.id === selected);
      const index = (Math.max(0, current) + delta + entries.length) % entries.length;
      select(entries[index].item.id, manual);
    }

    async function render() {
      const id = ++revision;
      const { findPhoto } = await catalog();
      if (signal.aborted || id !== revision) return;
      entries = collectPhotoReferences(board.all(), findPhoto);
      const valid = new Set(entries.map(({ item }) => item.id));
      for (const [key, node] of cards) {
        if (valid.has(key)) continue;
        node.card.remove();
        cards.delete(key);
      }
      for (const reference of entries) {
        const { entry, item } = reference;
        if (!cards.has(item.id)) {
          const node = createCard(reference);
          cards.set(item.id, node);
          list.append(node.card);
        }
        const node = cards.get(item.id);
        const label = entry.name || item.title;
        node.open.dataset.printName = label;
        node.caption.textContent = label;
        if (!orbit) {
          node.content.replaceChildren(...photoDetails(reference));
          if (node.card !== list.lastElementChild) list.append(node.card);
        }
      }
      const count = entries.length;
      empty.hidden = count > 0;
      actions.hidden = !count;
      list.hidden = !count;
      if (orbitUi) {
        orbitUi.hidden = !count;
        indexList.hidden = count < 2;
        for (const button of stepButtons) button.disabled = count < 2;
        play.hidden = count < 2;
        play.textContent = playing ? 'Pause rotation' : 'Play rotation';
        const names = entries.map(({ entry, item }) => {
          const li = element('li');
          li.append(action(entry.name || item.title, 'boardSelect', item.id));
          return li;
        });
        indexList.querySelector('ul').replaceChildren(...names);
        if (count) select(valid.has(selected) ? selected : entries[0].item.id);
      }
      status.textContent = count ? `${count} saved ${count === 1 ? 'photo' : 'photos'}.` : 'You have no saved photos yet.';
      schedule();
    }

    if (orbit) {
      const resize = new ResizeObserver(positionPrints);
      resize.observe(list);
      signal.addEventListener('abort', () => resize.disconnect(), { once: true });
      for (const container of [list, detail]) {
        container.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') { hovered = true; schedule(); } }, { signal });
        container.addEventListener('pointerleave', () => { hovered = false; schedule(); }, { signal });
        container.addEventListener('focusin', schedule, { signal });
        container.addEventListener('focusout', () => queueMicrotask(() => { if (!signal.aborted) schedule(); }), { signal });
      }
      for (const button of stepButtons) button.addEventListener('click', () => advance(Number(button.dataset.boardStep), true), { signal });
      play.addEventListener('click', () => {
        playing = !playing;
        play.textContent = playing ? 'Pause rotation' : 'Play rotation';
        schedule();
      }, { signal });
      list.addEventListener('keydown', (event) => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || entries.length < 2) return;
        event.preventDefault();
        advance(event.key === 'ArrowLeft' ? -1 : 1, true);
        cards.get(selected)?.open.focus({ preventScroll: true });
      }, { signal });
      list.addEventListener('click', (event) => {
        const card = event.target.closest('[data-photo-id]');
        if (!card || card.dataset.photoId === selected || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        select(card.dataset.photoId, true);
      }, { signal });
    }

    section.addEventListener('click', (event) => {
      const button = event.target.closest('[data-board-edit], [data-board-remove], [data-board-ask], [data-board-select], [data-board-copy]');
      if (!button) return;
      if (button.dataset.boardSelect) {
        select(button.dataset.boardSelect, true);
        cards.get(selected)?.open.focus({ preventScroll: true });
        list.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' });
      }
      if (button.dataset.boardEdit) void edit(button.dataset.boardEdit, button);
      if (button.dataset.boardRemove) {
        board.remove(button.dataset.boardRemove);
        notify('Removed from your Events Board.');
        status.tabIndex = -1;
        status.focus({ preventScroll: true });
      }
      if (button.dataset.boardAsk) {
        document.dispatchEvent(new CustomEvent('studio-ask', { detail: { photoId: button.dataset.boardAsk, trigger: button } }));
      }
      if (button.hasAttribute('data-board-copy')) {
        const brief = [summarizePhotoReferences(entries), ...photoReferenceLines(entries, location.origin)].join('\n\n');
        void navigator.clipboard?.writeText(brief).then(
          () => notify('Inspiration and photo links copied.'),
          () => notify('Copy is unavailable in this browser.'),
        );
        if (!navigator.clipboard) notify('Copy is unavailable in this browser.');
      }
    }, { signal });
    document.addEventListener('studio-board-change', render, { signal });
    void render();
  }
  return { init, showViewer };
}
