import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(Flip);

export function initUi(root, signal, reduced, settings) {
  const menu = root.querySelector('#site-menu');
  const toggle = root.querySelector('[data-menu-open]');
  let menuTween;
  function openMenu() {
    if (menu.open) return;
    menu.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    if (!reduced) menuTween = gsap.fromTo(menu.querySelectorAll('nav a'), { y: 16, clipPath: 'inset(0 0 100% 0)' }, { y: 0, clipPath: 'inset(0 0 0% 0)', duration: .44, stagger: .045, ease: 'power2.out', clearProps: 'all' });
  }
  toggle.addEventListener('click', openMenu, { signal });
  menu.querySelector('[data-close]').addEventListener('click', () => menu.close(), { signal });
  menu.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    if (toggle.isConnected) toggle.focus({ preventScroll: true });
  }, { signal });
  const preview = menu.querySelector('[data-menu-image]');
  for (const link of menu.querySelectorAll('[data-menu-preview]')) {
    const select = () => { if (preview) preview.src = link.dataset.menuPreview; };
    link.addEventListener('focus', select, { signal });
    link.addEventListener('pointerenter', select, { signal });
    link.addEventListener('click', () => { if (menu.open) menu.close(); }, { signal });
  }
  signal.addEventListener('abort', () => menuTween?.kill(), { once: true });

  const filter = root.querySelector('[data-filters]');
  const list = root.querySelector('[data-filter-items]');
  if (filter && list) {
    const buttons = [...filter.querySelectorAll('button')];
    const cards = [...list.children];
    let flip;
    filter.addEventListener('click', (event) => {
      const button = event.target.closest('[data-filter]');
      if (!button || button.getAttribute('aria-pressed') === 'true') return;
      const state = reduced ? null : Flip.getState(cards.filter((entry) => !entry.hidden));
      flip?.progress(1);
      buttons.forEach((entry) => entry.setAttribute('aria-pressed', entry === button));
      const visible = [];
      for (const entry of cards) {
        entry.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== entry.dataset.category;
        if (!entry.hidden) visible.push(entry);
      }
      root.querySelector('[data-filter-status]').textContent = `${visible.length} results`;
      if (state) flip = Flip.from(state, { targets: visible, duration: .48, ease: 'power2.inOut', absolute: false, onEnter: (els) => gsap.fromTo(els, { clipPath: 'inset(16% 0)' }, { clipPath: 'inset(0%)', duration: .38, clearProps: 'clipPath' }) });
    }, { signal });
    signal.addEventListener('abort', () => flip?.kill(), { once: true });
  }
  for (const index of root.querySelectorAll('[data-service-index]')) {
    const buttons = [...index.querySelectorAll('[data-service-tab]')];
    const panels = [...index.querySelectorAll('[data-service-panel]')];
    const mobile = [...index.querySelectorAll('[data-service-mobile]')];
    let animation;
    const mobileLayout = matchMedia('(max-width: 760px)');
    const updateControls = () => buttons.forEach((button, i) => {
      button.setAttribute('aria-controls', mobileLayout.matches ? mobile[i].id : panels[i].id);
    });
    mobileLayout.addEventListener('change', updateControls, { signal });
    updateControls();
    function choose(number, fromClick = false) {
      const isMobile = mobileLayout.matches;
      if (isMobile && !fromClick) return;
      const alreadyOpen = buttons[number].getAttribute('aria-expanded') === 'true';
      if (!isMobile && alreadyOpen) return;
      const selected = isMobile && alreadyOpen ? -1 : number;
      buttons.forEach((button, i) => {
        button.setAttribute('aria-expanded', selected === i);
        panels[i].hidden = selected !== i;
        mobile[i].hidden = selected !== i;
      });
      if (!reduced && selected !== -1) {
        animation?.kill();
        animation = gsap.fromTo(isMobile ? mobile[selected] : panels[selected], { clipPath: 'inset(0 0 14% 0)', opacity: .55 }, { clipPath: 'inset(0%)', opacity: 1, duration: .35, clearProps: 'all' });
      }
    }
    buttons.forEach((button, i) => {
      button.addEventListener('click', () => choose(i, true), { signal });
      button.addEventListener('focus', () => choose(i), { signal });
      button.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') choose(i); }, { signal });
    });
    signal.addEventListener('abort', () => animation?.kill(), { once: true });
  }
  for (const strip of root.querySelectorAll('.film-strip')) {
    const track = strip.querySelector('[data-strip]');
    const controls = [...strip.querySelectorAll('[data-strip-move]')];
    const sync = () => {
      controls[0].disabled = track.scrollLeft <= 1;
      controls[1].disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 1;
    };
    const move = (direction) => track.scrollBy({ left: direction * track.clientWidth * settings.motion.filmStripStep, behavior: reduced ? 'instant' : 'smooth' });
    controls.forEach((button) => button.addEventListener('click', () => move(Number(button.dataset.stripMove)), { signal }));
    track.addEventListener('scroll', sync, { signal, passive: true });
    track.addEventListener('keydown', (event) => {
      if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1);
    }, { signal });
    window.addEventListener('resize', sync, { signal });
    sync();
  }
  if (!reduced) for (const details of root.querySelectorAll('.faq-list details')) {
    details.addEventListener('toggle', () => {
      if (details.open) gsap.fromTo(details.lastElementChild, { y: -6, opacity: .5 }, { y: 0, opacity: 1, duration: .24, clearProps: 'all' });
    }, { signal });
  }
  for (const link of root.querySelectorAll('a[href="#top"]')) link.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
    root.querySelector('.wordmark').focus({ preventScroll: true });
  }, { signal });
}
