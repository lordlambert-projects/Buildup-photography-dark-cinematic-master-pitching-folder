import { gsap } from 'gsap';

export function introduction(main, settings, reduced, onDone) {
  const dialog = main.querySelector('#intro');
  const key = 'buildup.introduction';
  let played = false;
  try { played = sessionStorage.getItem(key) === 'played'; } catch {}
  if (!dialog || reduced || (settings.motion.firstVisitOnly && played)) {
    onDone();
    return;
  }
  try { sessionStorage.setItem(key, 'played'); } catch {}
  const { introDuration: d } = settings.motion;
  const focus = document.activeElement;
  const frames = [...dialog.querySelectorAll('.intro__frame')];
  let timeline;
  dialog.addEventListener('close', () => {
    timeline?.kill();
    if (focus && focus !== document.body) focus.focus({ preventScroll: true });
    onDone();
  }, { once: true });
  dialog.querySelector('[data-intro-skip]').addEventListener('click', () => dialog.close());
  dialog.showModal();
  timeline = gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: () => dialog.close() });
  timeline
    .from('.intro__border', { clipPath: 'inset(0 50% 0 50%)', duration: d * .24 }, 0)
    .from('.intro__wordmark', { clipPath: 'inset(0 100% 0 0)', duration: d * .26 }, d * .04)
    .fromTo(frames, { scale: .65, opacity: 0, yPercent: 20, xPercent: 0 }, {
      scale: 1, opacity: 1, xPercent: (i) => i === 1 ? 0 : i === 0 ? -76 : 76,
      yPercent: 0, rotation: (i) => i === 1 ? 0 : i === 0 ? -6 : 6,
      duration: d * .27, stagger: d * .025,
    }, d * .29)
    .to('.intro__wordmark', { opacity: 0, duration: d * .17 }, d * .34)
    .to(frames.filter((_, i) => i !== 1), { opacity: 0, scale: .87, duration: d * .23 }, d * .59);
  if (frames[1]) {
    const box = frames[1].getBoundingClientRect();
    const scale = Math.max(innerWidth / box.width, innerHeight / box.height) * 1.08;
    timeline.to(frames[1], { scale, duration: d * .37 }, d * .58);
  }
  timeline.to(dialog, { opacity: 0, duration: d * .20 }, d * .80);
}

export function titleEntrance(main, motion) {
  const lines = main.querySelectorAll('.hero__line>span');
  if (lines.length) {
    gsap.fromTo(lines, { yPercent: 105, skewY: 5 }, { yPercent: 0, skewY: 0, stagger: .11, duration: motion.textRevealSpeed, ease: 'power3.out', clearProps: 'transform' });
  } else {
    const title = main.querySelector('.page-hero h1');
    if (title) gsap.fromTo(title, { clipPath: 'inset(0 100% 0 0)', y: 12 }, { clipPath: 'inset(0 0% 0 0)', y: 0, duration: motion.textRevealSpeed, ease: 'power3.out', clearProps: 'clipPath,transform' });
  }
}
