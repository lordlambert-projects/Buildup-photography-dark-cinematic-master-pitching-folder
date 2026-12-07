import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { coverageRail, visibilityLine } from './coverage-rail.js';

gsap.registerPlugin(ScrollTrigger);

export function animateScenes(main, config, pointer, cursor, signal) {
  const ctx = gsap.context(() => {
    const visibilityStart = (element) => () => `top ${visibilityLine(element, config.sceneVisibility)}px`;
    const opening = main.querySelector('[data-frame-scene]');
    if (opening) {
      const mat = opening.querySelector('.opening__mat');
      const corners = opening.querySelector('.opening__corners');
      gsap.timeline({ scrollTrigger: { trigger: mat, start: visibilityStart(mat), end: '+=360', scrub: .55 } })
        .from(mat, { scaleX: 1 - .31 * config.scrollIntensity, scaleY: 1 - .18 * config.scrollIntensity, clipPath: 'inset(7% 5% 7% 5%)', ease: 'none' })
        .from(corners, { inset: '19%', ease: 'none' }, 0)
        .from(opening.querySelector('.opening__title .display'), { x: -25 * config.scrollIntensity, ease: 'none' }, 0);
    }
    const sheet = main.querySelector('[data-contact-sheet]');
    if (sheet) {
      const grid = sheet.querySelector('.sheet-grid');
      const prints = [...grid.children];
      function centre(i, axis) {
        const card = prints[i];
        return axis === 'x' ? (grid.clientWidth - card.offsetWidth) / 2 - card.offsetLeft : (grid.clientHeight - card.offsetHeight) / 2 - card.offsetTop;
      }
      gsap.from(prints, {
        x: (i) => centre(i, 'x') + (i - 2) * 4,
        y: (i) => centre(i, 'y') + i * 2,
        scale: .8, rotation: (i) => (i - 2) * 4, stagger: .035, ease: 'none',
        scrollTrigger: { trigger: grid, start: visibilityStart(grid), end: () => `+=${Math.min(grid.offsetHeight * .76, 390)}`, scrub: .48, invalidateOnRefresh: true },
      });
      grid.addEventListener('focusin', (event) => {
        const link = event.target.closest('a');
        if (link && link.matches(':focus-visible')) grid.scrollIntoView({ block: 'center' });
      }, { signal });
    }
    for (const track of main.querySelectorAll('[data-print-track]')) {
      gsap.fromTo(track, { clipPath: 'inset(9% 3% 9% 3%)' }, {
        clipPath: 'inset(0%)', duration: .72, ease: 'power2.out', clearProps: 'clipPath',
        scrollTrigger: { trigger: track, start: visibilityStart(track), once: true },
      });
    }
    for (const scene of main.querySelectorAll('[data-editorial-scene]')) {
      const image = scene.querySelector('[data-editorial-art]');
      gsap.fromTo(image, { clipPath: 'inset(5% 8% 5% 8%)', yPercent: 3 }, {
        clipPath: 'inset(0%)', yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: image, start: visibilityStart(image), end: '+=250', scrub: .38 },
      });
    }
    for (const row of main.querySelectorAll('[data-timeline]')) {
      gsap.to(row, { '--progress': '100%', ease: 'none', scrollTrigger: { trigger: row, start: 'top 73%', end: 'bottom 43%', scrub: .35 } });
    }
    for (const heading of main.querySelectorAll('.section-head [data-title], .studio-section [data-title]')) {
      gsap.from(heading, { y: 22, clipPath: 'inset(0 0 100% 0)', duration: config.textRevealSpeed, clearProps: 'transform,clipPath', ease: 'power3.out', scrollTrigger: { trigger: heading, start: visibilityStart(heading), once: true } });
    }
  }, main);
  for (const scene of main.querySelectorAll('[data-coverage-rail]')) coverageRail(scene, config, signal);
  signal.addEventListener('abort', () => ctx.revert(), { once: true });
  if ((pointer || cursor) && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const tracker = cursor ? Object.assign(document.createElement('div'), { className: 'focus-cursor' }) : null;
    if (tracker) {
      tracker.setAttribute('aria-hidden', 'true');
      document.body.append(tracker);
      signal.addEventListener('abort', () => tracker.remove(), { once: true });
    }
    for (const target of main.querySelectorAll('[data-depth]')) {
      const image = target.querySelector('picture');
      const xTo = gsap.quickTo(image, 'x', { duration: .45 });
      const yTo = gsap.quickTo(image, 'y', { duration: .45 });
      target.addEventListener('pointermove', (event) => {
        const box = target.getBoundingClientRect();
        const strength = config.pointerIntensity * (1 + config.parallaxStrength);
        if (pointer) {
          xTo((event.clientX - box.left - box.width / 2) / box.width * strength);
          yTo((event.clientY - box.top - box.height / 2) / box.height * strength);
        }
        if (tracker) {
          tracker.classList.add('is-active');
          tracker.style.transform = `translate(${event.clientX + 12}px,${event.clientY + 12}px)`;
        }
      }, { signal, passive: true });
      target.addEventListener('pointerleave', () => {
        xTo(0); yTo(0); tracker?.classList.remove('is-active');
      }, { signal });
      signal.addEventListener('abort', () => gsap.killTweensOf(image), { once: true });
    }
  }
}
