import { galleryPlayback } from './gallery-playback.js';

const number = (value) => String(value).padStart(2, '0');

export function printDecks(root, motion, reduced, signal) {
  for (const deck of root.querySelectorAll('[data-print-deck]')) {
    const cards = [...deck.querySelectorAll('[data-print]')];
    const track = deck.querySelector('[data-print-track]');
    const play = deck.querySelector('[data-print-play]');
    const controls = [...deck.querySelectorAll('[data-print-step]')];
    const filter = deck.closest('section')?.querySelector('[data-filters]');
    const story = deck.querySelector('[data-print-story-output]');
    const title = deck.querySelector('[data-print-title-output]');
    const category = deck.querySelector('[data-print-label-output]');
    const count = deck.querySelector('[data-print-count]');
    const announce = deck.querySelector('[data-print-announcement]');
    const interval = Math.max(3000, motion.galleryIntervalMs || 5000);
    let hovered = false;
    let playing = Boolean(motion.galleryAutoplay && !reduced);
    let filtered = cards;
    let current = 0;
    let touch;
    let swipeAt = 0;

    const schedule = galleryPlayback(track, {
      interval, coverage: motion.sceneVisibility,
      canPlay: () => playing && !hovered && filtered.length > 1 && !track.contains(document.activeElement),
      advance: () => go(current + 1, false),
    }, signal);

    function render(announceChange = false) {
      const card = filtered[current];
      if (!card) return;
      const total = filtered.length;
      const activeWasCard = cards.includes(document.activeElement);
      for (const item of cards) {
        const i = filtered.indexOf(item);
        let offset = i - current;
        if (offset > total / 2) offset -= total;
        if (offset < -total / 2) offset += total;
        const isVisible = i >= 0 && Math.abs(offset) <= 2;
        if (isVisible) item.dataset.slot = offset;
        else delete item.dataset.slot;
        item.tabIndex = item === card ? 0 : -1;
        item.setAttribute('aria-hidden', String(item !== card));
        item.classList.toggle('is-current', item === card);
        if (i < 0) item.dataset.galleryFiltered = '';
        else delete item.dataset.galleryFiltered;
      }
      if (activeWasCard && document.activeElement !== card) card.focus({ preventScroll: true });
      title.textContent = card.dataset.printTitle;
      category.textContent = card.dataset.printLabel;
      count.textContent = `${number(current + 1)} / ${number(total)}`;
      if (story) story.href = card.dataset.printStory;
      for (const control of controls) control.disabled = total < 2;
      play.disabled = total < 2;
      play.textContent = playing ? 'Pause slideshow' : 'Play slideshow';
      if (announceChange) announce.textContent = `${card.dataset.printTitle}, ${current + 1} of ${total}`;
      schedule();
    }

    function go(index, announceChange = true) {
      current = (index + filtered.length) % filtered.length;
      render(announceChange);
    }

    function activateHash() {
      const hash = location.hash;
      if (!hash.startsWith('#photo-')) return;
      const i = filtered.findIndex((card) => `#${card.id}` === hash);
      if (i === -1) return;
      playing = false;
      go(i);
      track.scrollIntoView({ behavior: 'instant', block: 'center' });
    }

    for (const button of controls) button.addEventListener('click', () => go(current + Number(button.dataset.printStep)), { signal });
    play.addEventListener('click', () => { playing = !playing; render(); }, { signal });
    filter?.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      const kind = button.dataset.filter;
      filtered = cards.filter((card) => kind === 'all' || card.dataset.category === kind);
      filter.querySelectorAll('button').forEach((entry) => entry.setAttribute('aria-pressed', String(entry === button)));
      go(0);
    }, { signal });
    track.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const card = event.target.closest('[data-print]');
      if (!card) return;
      if (performance.now() - swipeAt < 250) {
        event.preventDefault();
        return;
      }
      if (card !== filtered[current]) {
        event.preventDefault();
        go(filtered.indexOf(card));
      }
    }, { signal });
    deck.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || filtered.length < 2) return;
      event.preventDefault();
      go(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }, { signal });
    track.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') { hovered = true; schedule(); } }, { signal });
    track.addEventListener('pointerleave', () => { hovered = false; schedule(); }, { signal });
    track.addEventListener('touchstart', (event) => {
      const { clientX, clientY } = event.changedTouches[0];
      touch = [clientX, clientY];
    }, { passive: true, signal });
    track.addEventListener('touchend', (event) => {
      if (!touch) return;
      const { clientX, clientY } = event.changedTouches[0];
      const x = clientX - touch[0];
      const y = clientY - touch[1];
      touch = null;
      if (Math.abs(x) > 44 && Math.abs(x) > Math.abs(y) * 1.2) {
        swipeAt = performance.now();
        go(current + (x > 0 ? -1 : 1));
      }
    }, { passive: true, signal });
    track.addEventListener('focusin', schedule, { signal });
    track.addEventListener('focusout', () => queueMicrotask(() => { if (!signal.aborted) schedule(); }), { signal });
    window.addEventListener('hashchange', activateHash, { signal });
    deck.querySelector('[data-print-ui]').hidden = false;
    deck.dataset.ready = '';
    render();
    activateHash();
  }
}
