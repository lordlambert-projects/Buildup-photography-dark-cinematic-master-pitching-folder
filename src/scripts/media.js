import { gsap } from 'gsap';

export function mediaDialogs(settings, isReduced, sound, viewer) {
  const cinema = document.querySelector('#cinema-dialog');
  const lightbox = document.querySelector('#lightbox-dialog');
  const film = cinema.querySelector('video');
  const title = cinema.querySelector('h2');
  const galleryImage = lightbox.querySelector('img');
  const caption = lightbox.querySelector('[data-lightbox-caption]');
  const count = lightbox.querySelector('[data-lightbox-count]');
  let origin;
  let images = [];
  let cursor = 0;
  let expansion;
  let imageExpansion;
  let restore;
  const safelyFocus = () => { if (origin?.isConnected) origin.focus({ preventScroll: true }); };
  for (const dialog of [cinema, lightbox]) {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      if (dialog === cinema) {
        expansion?.kill(); gsap.set(cinema, { clearProps: 'all' });
        film.pause(); film.removeAttribute('src'); film.querySelector('track')?.remove(); film.load();
        restore?.(); restore = null;
      } else {
        imageExpansion?.kill();
        gsap.set(lightbox, { clearProps: 'transform,opacity' });
      }
      safelyFocus();
    });
  }
  const showImage = () => {
    const current = images[cursor];
    if (!current) return;
    galleryImage.src = current.href;
    galleryImage.alt = current.dataset.caption || current.querySelector('img')?.alt || '';
    caption.textContent = current.dataset.caption || '';
    viewer?.showViewer(current);
    count.textContent = `Photograph ${cursor + 1} of ${images.length}`;
    for (const button of lightbox.querySelectorAll('[data-image-next], [data-image-prev]')) button.disabled = images.length < 2;
  };
  const move = (direction) => { cursor = (cursor + direction + images.length) % images.length; showImage(); };
  lightbox.querySelector('[data-image-next]').addEventListener('click', () => move(1));
  lightbox.querySelector('[data-image-prev]').addEventListener('click', () => move(-1));
  lightbox.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1);
  });
  let start;
  lightbox.querySelector('.lightbox-dialog__stage').addEventListener('touchstart', (event) => { start = event.changedTouches[0].clientX; }, { passive: true });
  lightbox.querySelector('.lightbox-dialog__stage').addEventListener('touchend', (event) => {
    if (typeof start !== 'number') return;
    const dx = event.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 42) move(dx < 0 ? 1 : -1);
    start = undefined;
  }, { passive: true });
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const trigger = event.target.closest('[data-lightbox], [data-cinema]');
    if (!trigger) return;
    if (trigger.hasAttribute('data-lightbox')) {
      event.preventDefault();
      origin = trigger;
      const group = trigger.closest('[data-gallery-group], .gallery-grid');
      images = group ? [...group.querySelectorAll('[data-lightbox]:not([data-gallery-filtered])')] : [trigger];
      cursor = images.indexOf(trigger);
      showImage();
      lightbox.showModal();
      if (!isReduced()) {
        imageExpansion = gsap.fromTo(lightbox, { scale: .89, opacity: .68 }, { scale: 1, opacity: 1, duration: .42, ease: 'power3.out', clearProps: 'transform,opacity' });
      }
    } else if (settings.features.cinemaMode && trigger.dataset.video) {
      event.preventDefault();
      origin = trigger;
      title.textContent = trigger.dataset.filmTitle;
      film.poster = trigger.dataset.poster || '';
      film.src = trigger.dataset.video;
      if (trigger.dataset.captions) {
        const track = Object.assign(document.createElement('track'), { kind: 'captions', srclang: 'en', label: 'English', src: trigger.dataset.captions, default: true });
        film.append(track);
      }
      const from = trigger.closest('.film-feature, .film-screen, .hero')?.getBoundingClientRect();
      const ambient = [...document.querySelectorAll('[data-ambient].is-playing')];
      ambient.forEach((video) => video.pause());
      restore = () => ambient.filter((video) => video.isConnected).forEach((video) => { void video.play().catch(() => {}); });
      cinema.showModal();
      if (!isReduced()) {
        const to = cinema.getBoundingClientRect();
        expansion = gsap.fromTo(cinema, { x: from ? Math.max(-85, Math.min(85, from.left - to.left)) : 0, scale: .88, clipPath: 'inset(8% 4%)' }, { x: 0, scale: 1, clipPath: 'inset(0%)', duration: .52, clearProps: 'all', ease: 'power3.out' });
      }
    }
  });
  document.addEventListener('play', (event) => {
    if (event.target instanceof HTMLVideoElement && !event.target.hasAttribute('data-ambient')) sound?.pause();
  }, true);
}

export function ambientVideo(root, signal, reduced) {
  const video = root.querySelector('[data-ambient]');
  if (!video || reduced || matchMedia('(max-width: 620px)').matches || navigator.connection?.saveData || /(^|-)2g/.test(navigator.connection?.effectiveType || '')) return;
  const toggle = root.querySelector('[data-ambient-toggle]');
  let visible = false;
  let enabled = true;
  let timer;
  function reconcile() {
    clearTimeout(timer);
    if (visible && enabled && !document.hidden && !document.querySelector('#cinema-dialog[open]')) {
      timer = setTimeout(() => {
        if (!video.getAttribute('src')) video.src = video.dataset.ambient;
        video.play().catch(() => {});
      }, video.hasAttribute('src') ? 0 : 6500);
    } else video.pause();
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    reconcile();
  }, { threshold: .6 });
  observer.observe(video);
  video.addEventListener('playing', () => {
    video.classList.add('is-playing');
    if (toggle) toggle.hidden = false;
  }, { signal });
  toggle?.addEventListener('click', () => {
    enabled = !enabled;
    toggle.textContent = enabled ? 'Pause background video' : 'Play background video';
    reconcile();
  }, { signal });
  video.addEventListener('error', () => {
    video.classList.remove('is-playing');
    if (toggle) toggle.hidden = true;
  }, { signal });
  document.addEventListener('visibilitychange', reconcile, { signal });
  signal.addEventListener('abort', () => {
    clearTimeout(timer);
    observer.disconnect();
    video.pause();
    video.removeAttribute('src');
    video.load();
  }, { once: true });
}

export function soundController(settings) {
  if (!settings.features.optionalSound) return null;
  let active = false;
  let context;
  let track;
  function update() {
    for (const button of document.querySelectorAll('[data-sound]')) {
      button.textContent = active ? 'Sound on' : 'Sound off';
      button.setAttribute('aria-pressed', active);
    }
  }
  function pause() {
    active = false;
    track?.stop();
    track = null;
    update();
  }
  document.addEventListener('click', async (event) => {
    if (!event.target.closest('[data-sound]')) return;
    if (active) { pause(); return; }
    try {
      context ||= new AudioContext();
      await context.resume();
      track = context.createOscillator();
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, context.currentTime);
      gain.gain.linearRampToValueAtTime(settings.motion.sound.volume, context.currentTime + .6);
      track.type = 'sine';
      track.frequency.value = 49;
      track.connect(gain).connect(context.destination);
      track.start();
      active = true;
      update();
    } catch { pause(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  return { pause, update };
}
