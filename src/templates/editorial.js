import { clientGalleries, promotion } from '../config/content.config.js';
import { glossary } from '../config/glossary.config.js';
import { features } from '../config/site.config.js';
import { escape, icon, index, link, notes, pageHero, photo, safeUrl, section } from './components.js';

export function serviceRail(items) {
  if (!items.length) return '';
  const first = items[0];
  return `<div class="coverage-rail" data-coverage-rail aria-label="Explore studio services">
    <div class="coverage-rail__stage" data-rail-stage>
      <div class="coverage-rail__copy">
        <div class="coverage-rail__active" data-rail-copy hidden>
          <p class="coverage-rail__counter" data-rail-counter>01 / ${index(items.length)}</p>
          <h3 data-rail-title>${escape(first.title)}</h3>
          <p data-rail-description>${escape(first.description)}</p>
          <a class="text-link" href="/services/${first.slug}/" data-rail-link>View service</a>
        </div>
        <div class="coverage-rail__controls" data-rail-controls hidden>
          <button class="icon-button deck-arrow" type="button" data-rail-step="-1" aria-label="Previous service">${icon('previous')}</button>
          <button class="icon-button deck-arrow" type="button" data-rail-step="1" aria-label="Next service">${icon('next')}</button>
        </div>
        <p class="sr-only" aria-live="polite" data-rail-announcement></p>
      </div>
      <div class="coverage-rail__track" data-rail-track>
        ${items.map((service, i) => `<a class="coverage-print" href="/services/${service.slug}/" data-rail-card data-title="${escape(service.title)}" data-description="${escape(service.description)}">
          <div class="coverage-print__art">${photo(service.image, { sizes: '(max-width: 600px) 48vw, 380px', alt: '' })}</div>
          <span><b>${index(i + 1)}</b><span>${escape(service.title)}</span></span>
        </a>`).join('')}
      </div>
    </div>
  </div>`;
}

const configuredHref = (href, fallback) => typeof href === 'string' && /^\/(?!\/)[a-z0-9/?#&=._%-]+$/i.test(href) ? href : safeUrl(href) || fallback;

export function promotionSection() {
  const href = configuredHref(promotion.href, '/inquiry/');
  const destination = !features.booking && href.split(/[?#]/)[0] === '/booking/' ? '/inquiry/' : href;
  return section(`<div class="studio-feature" data-editorial-scene>
    <div class="studio-feature__art" data-editorial-art>${photo(promotion.image, { sizes: '(max-width: 760px) 100vw, 54vw' })}</div>
    <div class="studio-feature__copy"><p class="eyebrow"><span></span>${escape(promotion.label)}</p><h2 class="display" data-title>${escape(promotion.title)}</h2><p>${escape(promotion.description)}</p>${link(promotion.action, destination, 'outline')}</div>
  </div>`, 'studio-feature-section', 'studio-feature');
}

export function glossaryPage() {
  return pageHero({ label: 'Studio resources', title: 'Photography glossary.', description: 'Plain-language explanations for terms you’ll hear when planning a session, looking through references or working with Frame Guide.', compact: true })
    + section(`<div class="glossary-layout"><nav aria-label="Glossary terms"><ul>${glossary.map((entry) => `<li><a class="text-link" href="#${escape(entry.slug)}">${escape(entry.term)}</a></li>`).join('')}</ul></nav>
      <div class="glossary-entries">${glossary.map((entry) => `<article id="${escape(entry.slug)}" tabindex="-1"><h2>${escape(entry.term)}</h2><p>${escape(entry.definition)}</p><p>${escape(entry.example)}</p></article>`).join('')}</div></div>`, 'glossary-section');
}

export function clientGalleriesPage() {
  const entries = clientGalleries.entries.filter(({ href }) => safeUrl(href));
  const body = entries.length ? `<div class="related-grid">${entries.map((item) => `<article class="client-gallery">${item.image ? photo(item.image) : ''}<h2>${escape(item.label)}</h2><p>${escape(item.description || '')}</p>${link('Open gallery', safeUrl(item.href), 'text')}</article>`).join('')}</div>`
    : notes('Contact the studio if you need help finding your gallery link.');
  return pageHero({ label: 'Studio delivery', title: clientGalleries.title, description: clientGalleries.description, actions: link('Contact the studio', '/contact/', 'outline'), compact: true })
    + section(body, 'client-gallery-section');
}
