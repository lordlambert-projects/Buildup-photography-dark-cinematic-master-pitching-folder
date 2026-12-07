import { home } from '../config/home.config.js';
import { brand, contact, features, navigation } from '../config/site.config.js';
import { media } from '../config/media.config.js';
import { photoAlts, categories } from '../config/portfolio.config.js';
import { filmCategories } from '../config/films.config.js';

export const escape = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
export const assetPath = (value) => typeof value === 'string' && /^\/assets\/[\w./-]+$/.test(value) && !value.includes('..') ? value : '';
export const safeUrl = (value) => {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
};
export const icons = {
  heart: '<path d="M20.7 8.4c0 4.1-8.7 9.2-8.7 9.2S3.3 12.5 3.3 8.4a4.3 4.3 0 0 1 8.7-.1 4.3 4.3 0 0 1 8.7.1Z"/>',
  chat: '<path d="M20.5 11.7a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.4-.7l-4.2 1 1-4.1a8.5 8.5 0 1 1 15.1-4.7Z"/><path stroke-linecap="round" d="M8 12h.1m3.9 0h.1m3.9 0h.1"/>',
  play: '<path d="M9 5l11 7-11 7z" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M4 12h15m-5-5 5 5-5 5"/>',
  diagonal: '<path d="M6 18 18 6M8 6h10v10"/>',
  down: '<path d="M12 4v15m-5-5 5 5 5-5"/>',
  up: '<path d="M12 20V5m-5 5 5-5 5 5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M3 8h18M3 16h18"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  previous: '<path d="m15 6-6 6 6 6"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  expand: '<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
};
export const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${icons[name] || ''}</svg>`;
export const index = (number) => String(number).padStart(2, '0');
export const logo = (variant = 'horizontal') => {
  const path = assetPath(brand.logos[variant]);
  return path ? `<img src="${escape(path)}" alt="${escape(variant === 'monogram' ? brand.shortName : brand.name)}" width="${variant === 'monogram' ? 56 : 156}" height="${variant === 'monogram' ? 56 : 40}">` : escape(brand.name);
};
export const photoPath = (key, suffix = '.webp') => media[key]?.src || (media[key] ? `/assets/images/${key}${suffix}` : '/assets/branding/empty-frame.svg');
export const photo = (key, options = {}) => {
  const data = media[key];
  const alt = options.alt ?? data?.alt ?? photoAlts[key] ?? 'An unfilled photograph frame';
  const classes = escape(options.className || '');
  const focus = data?.focus;
  const position = Array.isArray(focus) && focus.length === 2 && focus.every((axis) => Number.isFinite(axis) && axis >= 0 && axis <= 100)
    ? ` style="object-position:${focus[0]}% ${focus[1]}%"` : '';
  const attributes = `width="${data?.width ?? 1200}" height="${data?.height ?? 800}" alt="${escape(alt)}" ${options.eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${position}`;
  if (!data || data.src) return `<picture class="${classes}"><img src="${escape(photoPath(key))}" ${attributes}></picture>`;
  const source = (image) => [480, 960, media[image].width].filter((width, i, all) => i < 2 ? width < media[image].width : all.indexOf(width) === i)
    .map((width) => `${photoPath(image, width === media[image].width ? '.webp' : `-${width}.webp`)} ${width}w`).join(', ');
  const sizes = escape(options.sizes || '(max-width: 760px) 100vw, 55vw');
  const mobile = options.mobile && media[options.mobile] && !media[options.mobile].src
    ? `<source media="(max-width: 620px)" type="image/webp" srcset="${escape(source(options.mobile))}" sizes="100vw">` : '';
  return `<picture class="${classes}">${mobile}<source type="image/webp" srcset="${escape(source(key))}" sizes="${sizes}"><img src="${escape(photoPath(key, '.jpg'))}" ${attributes}></picture>`;
};

export const link = (label, href, style = 'primary', symbol = '') => `<a class="button button--${style}" href="${escape(href)}">${escape(label)}${symbol ? icon(symbol) : ''}</a>`;
export const inquire = (label = 'Start your story', style = 'primary', service = '') => link(label, features.booking ? `/booking/${service ? `?service=${encodeURIComponent(service)}` : ''}` : '/contact/', style);
export const notes = (text) => text ? `<p class="demo-note">${escape(text)}</p>` : '';
export const titleBlock = (label, heading, description, actions = '', className = '') => `<header class="section-head ${className}"><div><p class="eyebrow"><span></span>${escape(label)}</p><h2 class="display" data-title>${escape(heading)}</h2></div>${description || actions ? `<div class="section-head__aside">${description ? `<p>${escape(description)}</p>` : ''}${actions}</div>` : ''}</header>`;
export const section = (content, className = '', id = '') => `<section class="section ${className}"${id ? ` id="${id}"` : ''}>${content}</section>`;
export const pageHero = ({ label, title, description, image, actions = '', compact = false }) => `
  <header class="page-hero ${image ? 'page-hero--image' : 'page-hero--plain'} ${compact ? 'page-hero--compact' : ''}">
    ${image ? `<div class="page-hero__art" data-shared-destination>${photo(image, { eager: true, sizes: '100vw' })}</div>` : ''}
    <div class="page-hero__content"><p class="eyebrow"><span></span>${escape(label)}</p><h1 class="display" data-title>${escape(title)}</h1>${description ? `<p class="page-hero__description">${escape(description)}</p>` : ''}${actions ? `<div class="actions">${actions}</div>` : ''}</div>
  </header>`;

const menuLinks = () => navigation.filter(([, , flag]) => !flag || features[flag]);
const navLinks = (route, overlay = false) => menuLinks().map(([label, href], i) => {
  const active = href === '/' ? route === '/' : route.startsWith(href);
  const preview = ['cornfield', 'wedding-day', 'journey-hero', 'footbridge', 'studio', 'desert', 'coast', 'leaves-portrait', 'ballroom-dance'][i];
  return `<a href="${href}"${active ? ' aria-current="page"' : ''}${overlay ? ` data-menu-preview="${escape(photoPath(preview))}"` : ''}>${overlay ? `<span>${index(i + 1)}</span>` : ''}${escape(label)}</a>`;
}).join('');
export const siteHeader = (route, label) => `
  <header class="site-header" id="top">
    <a class="wordmark" href="/" aria-label="${escape(brand.name)} home">${logo()}</a>
    <nav class="desktop-nav" aria-label="Main navigation">${navLinks(route)}</nav>
    <div class="header-actions">
      ${features.optionalSound ? '<button class="header-sound" type="button" data-sound aria-pressed="false">Sound off</button>' : ''}
      ${inquire('Inquire', 'outline')}
      <button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-menu" data-menu-open>${icon('menu')}</button>
    </div>
  </header>
  <dialog class="site-menu" id="site-menu" aria-labelledby="menu-title">
    <div class="site-menu__bar"><a href="/" class="wordmark" aria-label="Home">${logo()}</a><button class="icon-button" type="button" aria-label="Close menu" data-close>${icon('close')}</button></div>
    <div class="site-menu__body"><div><p id="menu-title" class="eyebrow"><span></span>Explore ${escape(brand.shortName)}</p><nav aria-label="Site menu">${navLinks(route, true)}</nav><div class="site-menu__cta">${inquire()}</div></div><figure class="site-menu__preview"><img src="${escape(photoPath('cornfield'))}" alt="" loading="lazy" data-menu-image><figcaption>${escape(label)}</figcaption></figure></div>
  </dialog>`;

const contactLinks = () => `
  ${contact.email ? `<a href="mailto:${escape(contact.email)}">${escape(contact.email)}</a>` : ''}
  ${contact.phone ? `<a href="tel:${escape(contact.phone.replace(/[^+\d]/g, ''))}">${escape(contact.phone)}</a>` : ''}
  ${features.whatsapp && contact.whatsapp ? `<a href="https://wa.me/${escape(contact.whatsapp.replace(/\D/g, ''))}">WhatsApp</a>` : ''}
  ${Object.entries(contact.socials).filter(([, url]) => safeUrl(url)).map(([name, url]) => `<a href="${escape(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${escape(name)}</a>`).join('')}`;
export { contactLinks };
export const footer = (services, assetCredits) => `<footer class="footer"><div class="footer__main">
  <div class="footer__brand"><a class="wordmark" href="/">${logo()}</a><p>${escape(features.films ? brand.tagline : 'Photography • Storytelling')}</p>${inquire('Inquire', 'outline')}</div>
  <div><h2>Explore</h2>${menuLinks().filter(([, h]) => h !== '/').map(([l, h]) => `<a href="${h}">${escape(l)}</a>`).join('')}${features.studioPricing ? '<a href="/pricing/">Coverage &amp; pricing</a>' : ''}${features.testimonials && home.sections.reviews ? '<a href="/#reviews">Client reviews</a>' : ''}${features.glossary ? '<a href="/glossary/">Photography glossary</a>' : ''}${features.clientGalleries ? '<a href="/client-galleries/">Client galleries</a>' : ''}</div>
  <div><h2>Services</h2>${services.slice(0, 5).map((s) => `<a href="/services/${s.slug}/">${escape(s.title)}</a>`).join('')}</div>
  <div><h2>Get in touch</h2>${contactLinks()}</div>
  </div><div class="footer__base"><p>© ${new Date().getUTCFullYear()} ${escape(brand.name)}${features.demoMode ? ' · Template demonstration' : ''}</p><nav aria-label="Legal and credits"><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a>${assetCredits ? '<a href="/credits/">Media credits</a>' : ''}</nav><a class="back-top" href="#top">Back to top ${icon('up')}</a></div></footer>`;

export const collectionCard = (item, i = 0) => `<article class="work-card" data-category="${escape(item.category)}"><a href="/portfolio/${item.slug}/" data-collection-link class="work-card__link">
  <div class="work-card__art" data-depth>${photo(item.cover, { sizes: '(max-width: 760px) 100vw, 63vw' })}</div>
  <div class="work-card__caption"><div><p>${escape(categories[item.category])}</p><h3>${escape(item.title)}</h3></div><span class="work-card__index" aria-hidden="true">${index(i + 1)}</span></div>
</a></article>`;

export const durationText = (seconds) => {
  if (!Number.isFinite(seconds)) return '';
  const rounded = Math.round(seconds);
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, '0')}`;
};
export const filmCard = (item) => `<article class="film-card" data-category="${escape(item.category)}"><a href="/films/${item.slug}/"><div class="film-card__art">${photo(item.poster)}<span class="play-icon">${icon('play')}</span></div><p class="eyebrow">${escape(filmCategories[item.category])}${durationText(media[item.video]?.duration) ? ` <span class="duration">${durationText(media[item.video].duration)}</span>` : ''}</p><h3>${escape(item.title)}</h3><p>${escape(item.description)}</p></a></article>`;
export const articleCard = (item) => `<article class="article-card"><a href="/journal/${item.slug}/"><div class="article-card__art">${photo(item.image)}</div><p class="eyebrow">${escape(item.category)}</p><h3>${escape(item.title)}</h3><p>${escape(item.description)}</p></a></article>`;
export const filters = (source, items) => `<div class="filters" data-filters aria-label="Filter by category"><button type="button" data-filter="all" aria-pressed="true">All</button>${Object.entries(source).filter(([key]) => items.some((item) => item.category === key)).map(([key, label]) => `<button type="button" data-filter="${escape(key)}" aria-pressed="false">${escape(label)}</button>`).join('')}</div><p class="sr-only" data-filter-status aria-live="polite"></p>`;

export const cta = (image, title, detailed = false) => `<section class="final-frame">
  ${photo(image, { sizes: '100vw', alt: '' })}<div class="final-frame__layout"><div class="final-frame__border" aria-hidden="true"></div><div class="final-frame__content"><p class="eyebrow"><span></span>The final frame</p><h2 class="display" data-title>${escape(title)}</h2><div class="actions">${inquire()}${detailed && features.booking ? link('Check availability', '/booking/?intent=availability', 'outline') : ''}${link('Contact the studio', '/contact/', 'outline')}</div></div></div>
</section>`;

export const filmStrip = (items) => items.length ? `<div class="film-strip"><div class="strip-controls"><button type="button" class="icon-button" data-strip-move="-1" aria-label="Previous films">${icon('previous')}</button><button type="button" class="icon-button" data-strip-move="1" aria-label="Next films">${icon('next')}</button></div><div class="strip-track" tabindex="0" data-strip aria-label="Film thumbnails">${items.map(filmCard).join('')}</div></div>` : notes('The screening room is awaiting films.');

export const gallery = (images) => `<div class="gallery-grid">${images.filter((key) => media[key]).map((key, i) => `<figure class="gallery-frame"><a href="${escape(photoPath(key))}" data-lightbox data-caption="${escape(media[key]?.alt || photoAlts[key] || '')}">${photo(key)}<span>${icon('expand')}</span></a><figcaption>${index(i + 1)} <span>${escape(media[key]?.alt || photoAlts[key] || '')}</span></figcaption></figure>`).join('')}</div>`;

export const faq = (items) => `<div class="faq-list">${items.map(([question, answer]) => `<details><summary>${escape(question)}${icon('plus')}</summary><div><p>${escape(answer)}</p></div></details>`).join('')}</div>`;
