export function galleryPlayback(stage, { interval, coverage = .9, canPlay, advance }, signal) {
  let visible = false;
  let timer;
  const fractions = [0, .2, .4, .6, .75, .8, .85, .9, .95, 1].concat(coverage);
  const sync = () => {
    clearTimeout(timer);
    if (visible && canPlay() && !document.hidden && !document.querySelector('dialog[open]')) {
      timer = setTimeout(advance, interval);
    }
  };
  const observer = new IntersectionObserver(([entry]) => {
    const possible = Math.min(1, (entry.rootBounds?.height ?? innerHeight) / Math.max(1, entry.boundingClientRect.height));
    visible = entry.isIntersecting && entry.intersectionRatio >= Math.min(coverage, possible * .96) - .02;
    sync();
  }, { threshold: [...new Set(fractions)].sort((a, b) => a - b) });
  observer.observe(stage);
  const dialogs = new MutationObserver(sync);
  for (const dialog of document.querySelectorAll('dialog')) dialogs.observe(dialog, { attributes: true, attributeFilter: ['open'] });
  document.addEventListener('visibilitychange', sync, { signal });
  signal.addEventListener('abort', () => {
    observer.disconnect();
    dialogs.disconnect();
    clearTimeout(timer);
  }, { once: true });
  return sync;
}
