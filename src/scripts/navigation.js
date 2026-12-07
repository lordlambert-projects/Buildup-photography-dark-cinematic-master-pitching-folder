import { filmDeck } from '../animations/film-deck.js';

export function navigation(settings, isReduced, cleanRoute, initRoute) {
  const shell = document.querySelector('[data-route-shell]');
  const overlay = document.querySelector('[data-film-deck]');
  const routeStatus = document.querySelector('[data-route-status]');
  let displayed = new URL(location.href);
  let pending;
  let running = false;
  let fetching;
  let index = history.state?.buildupIndex ?? 0;
  let ordinal = 0;
  const positions = new Map();
  history.scrollRestoration = 'manual';
  history.replaceState({ ...history.state, buildupIndex: index }, '');
  const remember = () => positions.set(index, window.scrollY);
  const instant = (top) => window.scrollTo({ top, behavior: 'instant' });

  function replace(doc, job) {
    if (pending && pending.ordinal > job.ordinal) return;
    remember();
    cleanRoute();
    for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close();
    const incoming = doc.querySelector('[data-route-shell]');
    shell.replaceChildren(...incoming.children);
    document.title = doc.title;
    document.body.dataset.route = doc.body.dataset.route;
    for (const selector of ['meta[name="description"]', 'meta[name="robots"]', 'meta[property^="og:"]', 'link[rel="canonical"]']) {
      document.head.querySelectorAll(selector).forEach((element) => element.remove());
      document.head.append(...[...doc.head.querySelectorAll(selector)].map((element) => document.importNode(element, true)));
    }
    if (!job.pop) {
      index = (history.state?.buildupIndex ?? index) + 1;
      history.pushState({ buildupIndex: index }, '', job.url);
    } else index = job.index;
    displayed = job.url;
    const anchor = job.url.hash ? document.getElementById(decodeURIComponent(job.url.hash.slice(1))) : null;
    const main = shell.querySelector('main');
    if (anchor) anchor.scrollIntoView({ behavior: 'instant' });
    else instant(job.pop ? positions.get(index) ?? 0 : 0);
    (anchor?.matches('[tabindex], a, button') ? anchor : main).focus({ preventScroll: true });
    routeStatus.textContent = doc.title;
    initRoute(false);
  }

  async function drain() {
    if (running) return;
    running = true;
    while (pending) {
      const job = pending;
      pending = null;
      fetching = new AbortController();
      try {
        const fetchUrl = new URL(job.url);
        fetchUrl.hash = '';
        const response = await fetch(fetchUrl, { signal: fetching.signal, headers: { Accept: 'text/html' } });
        if (!response.headers.get('content-type')?.includes('text/html')) throw Error('Unsupported page');
        const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
        if (pending) continue;
        if (!doc.querySelector('[data-route-shell]')) throw Error('Page shell unavailable');
        const picture = doc.querySelector('[data-shared-destination] img, .hero__poster img');
        const image = job.source || picture?.getAttribute('src');
        if (image) { const preload = new Image(); preload.src = image; }
        let committed = false;
        const update = () => {
          if (!committed) {
            committed = true;
            replace(doc, job);
          }
        };
        if (settings.features.cardShuffling && !isReduced()) {
          const dialog = shell.querySelector('dialog[open]');
          dialog?.close();
          await filmDeck({ shell, overlay, image, direction: job.pop && job.index < index ? -1 : 1, config: settings.motion, update });
        } else update();
      } catch (error) {
        if (error.name !== 'AbortError' && !pending) {
          if (job.pop) location.reload();
          else location.assign(job.url);
        }
      }
    }
    running = false;
  }
  function queue(job) {
    pending = { ...job, ordinal: ++ordinal };
    fetching?.abort();
    void drain();
  }
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !url.pathname.endsWith('/') || url.href === displayed.href || (url.pathname === displayed.pathname && url.search === displayed.search && url.hash)) return;
    event.preventDefault();
    const source = link.hasAttribute('data-collection-link') ? link.querySelector('img')?.currentSrc : '';
    queue({ url, source, pop: false, index });
  });
  window.addEventListener('scroll', remember, { passive: true });
  window.addEventListener('popstate', (event) => {
    const url = new URL(location.href);
    if (url.pathname === displayed.pathname && url.search === displayed.search && !running) {
      displayed = url;
      if (url.hash) document.getElementById(decodeURIComponent(url.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' });
      else instant(positions.get(index) ?? 0);
      return;
    }
    queue({ url, pop: true, index: event.state?.buildupIndex ?? 0 });
  });
}
