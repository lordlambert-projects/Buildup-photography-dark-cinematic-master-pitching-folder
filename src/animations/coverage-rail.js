import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const { clamp, mapRange } = gsap.utils;
const number = (value) => String(value).padStart(2, '0');

export function visibilityLine(element, ratio) {
  const visible = Math.min(element.offsetHeight * clamp(.45, .98, ratio), window.innerHeight * .9);
  return Math.round(window.innerHeight - visible);
}

export function coverageRail(scene, config, signal) {
  const stage = scene.querySelector('[data-rail-stage]');
  const track = scene.querySelector('[data-rail-track]');
  const cards = [...track.querySelectorAll('[data-rail-card]')];
  if (cards.length < 2) return;
  const copy = scene.querySelector('[data-rail-copy]');
  const controls = scene.querySelector('[data-rail-controls]');
  const title = scene.querySelector('[data-rail-title]');
  const description = scene.querySelector('[data-rail-description]');
  const counter = scene.querySelector('[data-rail-counter]');
  const link = scene.querySelector('[data-rail-link]');
  const announcement = scene.querySelector('[data-rail-announcement]');
  const playhead = { position: 0 };
  let active = -1;
  let width = 0;
  let height = 0;

  scene.style.setProperty('--rail-travel', `${clamp(.7, 3, config.railScrollVh) * 100}svh`);
  copy.hidden = false;
  controls.hidden = false;
  scene.dataset.railReady = '';

  function draw() {
    const position = playhead.position;
    const current = Math.round(position);
    cards.forEach((card, index) => {
      const delta = index - position;
      const distance = Math.abs(delta);
      const angle = mapRange(-2.65, 2.65, -1.86, 1.86, clamp(-2.65, 2.65, delta));
      const x = (-.115 + Math.cos(angle) * .23) * width;
      const y = Math.sin(angle) * height * .342;
      const size = clamp(.57, 1, 1 - distance * .165);
      const opacity = clamp(0, 1, 1.24 - distance * .43);
      card.style.setProperty('--rail-x', `${x}px`);
      card.style.setProperty('--rail-y', `${y}px`);
      card.style.setProperty('--rail-turn', `${Math.sin(angle) * 13}deg`);
      card.style.setProperty('--rail-scale', size);
      card.style.setProperty('--rail-opacity', opacity);
      card.style.zIndex = String(30 - Math.round(distance * 8));
      card.hidden = distance > 2.75;
      card.tabIndex = index === current ? 0 : -1;
      if (index === current) card.setAttribute('aria-current', 'true');
      else card.removeAttribute('aria-current');
    });
    if (active === current) return;
    const card = cards[current];
    active = current;
    title.textContent = card.dataset.title;
    description.textContent = card.dataset.description;
    link.href = card.href;
    counter.textContent = `${number(active + 1)} / ${number(cards.length)}`;
    controls.querySelector('[data-rail-step="-1"]').disabled = active === 0;
    controls.querySelector('[data-rail-step="1"]').disabled = active === cards.length - 1;
  }

  const resize = () => {
    width = track.clientWidth;
    height = track.clientHeight;
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(track);
  resize();
  const tween = gsap.to(playhead, {
    position: cards.length - 1,
    ease: 'none',
    onUpdate: draw,
    scrollTrigger: {
      trigger: scene,
      start: () => `top ${visibilityLine(stage, config.sceneVisibility)}px`,
      end: () => `+=${Math.max(1, scene.offsetHeight - stage.offsetHeight)}`,
      scrub: config.railScrub,
      invalidateOnRefresh: true,
    },
  });

  function go(index) {
    const chosen = clamp(0, cards.length - 1, index);
    const { start, end } = tween.scrollTrigger;
    window.scrollTo({ top: mapRange(0, cards.length - 1, start, end, chosen), behavior: 'smooth' });
    announcement.textContent = cards[chosen].dataset.title;
  }
  controls.addEventListener('click', (event) => {
    const button = event.target.closest('[data-rail-step]');
    if (button) go(active + Number(button.dataset.railStep));
  }, { signal });
  track.addEventListener('click', (event) => {
    const card = event.target.closest('[data-rail-card]');
    if (!card || card === cards[active] || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    go(cards.indexOf(card));
  }, { signal });

  signal.addEventListener('abort', () => {
    observer.disconnect();
    tween.scrollTrigger.kill();
    tween.kill();
    delete scene.dataset.railReady;
    scene.style.removeProperty('--rail-travel');
    copy.hidden = true;
    controls.hidden = true;
    for (const card of cards) {
      card.hidden = false;
      card.removeAttribute('tabindex');
      card.removeAttribute('aria-current');
      card.removeAttribute('style');
    }
  }, { once: true });
}
