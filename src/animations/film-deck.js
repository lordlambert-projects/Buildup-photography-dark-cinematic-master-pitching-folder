import { gsap } from 'gsap';

export function filmDeck({ shell, overlay, image, direction, config, update }) {
  const cards = [...overlay.children];
  const viewport = document.documentElement.clientWidth;
  const mobile = viewport <= 760;
  const spacing = mobile ? config.mobileStackSpacing : config.desktopStackSpacing;
  const rotation = config.cardRotation * (mobile ? 0.88 : 1);
  const travel = Math.min(viewport * 0.13, 115);
  const duration = Math.max(0.2, config.transitionDuration);
  const preview = cards.at(-1).firstElementChild;
  preview.style.backgroundImage = image ? `url(${JSON.stringify(image)})` : '';
  document.body.classList.add('is-deck-active');
  overlay.classList.add('is-active');
  gsap.set(overlay, { autoAlpha: 0 });
  gsap.set(cards, { scale: 0.92, autoAlpha: 0 });
  gsap.set(shell, { transformOrigin: `50% ${window.scrollY + window.innerHeight / 2}px` });
  return new Promise((resolve) => {
    const reset = () => {
      gsap.set([overlay, ...cards, shell], { clearProps: 'all' });
      preview.style.backgroundImage = '';
      overlay.classList.remove('is-active');
      document.body.classList.remove('is-deck-active');
      resolve();
    };
    gsap.timeline({ defaults: { ease: 'power3.inOut' }, onComplete: reset, onInterrupt: reset })
      .to(shell, { scale: .96, duration: duration * .26 }, 0)
      .to(overlay, { autoAlpha: 1, duration: duration * .22 }, 0)
      .to(cards[0], { x: -spacing * 1.55 * direction, y: spacing * 1.35, rotation: -rotation * direction, scale: .96, autoAlpha: 1, duration: duration * .34 }, .02)
      .to(cards[1], { x: spacing * 1.7 * direction, y: -spacing * .85, rotation: rotation * direction, scale: .99, autoAlpha: 1, duration: duration * .32 }, .02)
      .fromTo(cards[2], { x: travel * direction, rotation: rotation * direction, scale: .94 }, { x: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: duration * .36 }, duration * .18)
      .call(update, [], duration * .45)
      .to(cards[0], { x: -travel * direction, rotation: -rotation * 1.7 * direction, autoAlpha: 0, duration: duration * .33 }, duration * .46)
      .to(cards[1], { x: travel * direction, rotation: rotation * 1.7 * direction, autoAlpha: 0, duration: duration * .33 }, duration * .46)
      .to(cards[2], { scale: mobile ? 1.37 : 1.5, autoAlpha: 0, duration: duration * .43 }, duration * .53)
      .to(overlay, { autoAlpha: 0, duration: duration * .32 }, duration * .68);
  });
}
