import { promotionSection, serviceRail } from './editorial.js';
import { askButton, collectionDeck, photoDeck, priceSection, reviewSection } from './studio.js';
import { brand, contact, features } from '../config/site.config.js';
import { home, about, experience, faqs } from '../config/home.config.js';
import { categories } from '../config/portfolio.config.js';
import { filmCategories } from '../config/films.config.js';
import { booking } from '../config/motion.config.js';
import { media } from '../config/media.config.js';
import {
  articleCard, collectionCard, contactLinks, cta, durationText, escape, faq, filmCard, filmStrip,
  filters, gallery, icon, index, inquire, link, logo, notes, pageHero, photo, photoPath, safeUrl, section, titleBlock,
} from './components.js';

const element = (tag, value) => `<${tag}>${escape(value)}</${tag}>`;
const closing = () => cta(home.final, home.finalTitle);
const demoGallery = 'Illustrative collection · Photographs are independently sourced and may show different events.';
const demoFilm = 'Demonstration footage · See media credits for the original filmmakers.';
const group = (items) => items.map(collectionCard).join('');
const articleGroup = (items) => items.map(articleCard).join('');
const commonFaqs = () => faqs.filter(([question]) => features.films || !question.includes('video'));

function timeline(compact = false) {
  return `<ol class="timeline ${compact ? 'timeline--compact' : ''}" data-timeline>${experience.map(([title, desc, image], i) => `<li><span class="timeline__number">${index(i + 1)}</span><div><h3>${escape(features.films ? title : title.replace(' and filming', ''))}</h3><p>${escape(desc.replace(!features.films ? 'gallery, film or' : /$^/, 'gallery or'))}</p></div>${photo(image, { sizes: compact ? '180px' : '(max-width: 760px) 120px, 28vw' })}</li>`).join('')}</ol>`;
}

function serviceIndex(items) {
  if (!items.length) return notes('Service details are being prepared.');
  return `<div class="service-index" data-service-index><div class="service-index__list">${items.map((item, i) => `
    <div class="service-index__option"><button type="button" aria-expanded="${i === 0}" aria-controls="service-panel-${i}" data-service-tab="${i}"><span>${index(i + 1)}</span><strong>${escape(item.title)}</strong>${icon('plus')}</button>
    <div class="service-index__mobile" id="service-mobile-${i}" ${i ? 'hidden' : ''} data-service-mobile="${i}">${photo(item.image, { sizes: '100vw' })}<p>${escape(item.description)}</p>${link('View service', `/services/${item.slug}/`, 'outline')}</div>
    <noscript><a href="/services/${item.slug}/">View ${escape(item.title)}</a></noscript></div>`).join('')}</div>
    <div class="service-index__stage">${items.map((item, i) => `<article class="service-panel" id="service-panel-${i}" ${i ? 'hidden' : ''} data-service-panel="${i}">
    <div class="service-panel__art">${photo(item.image)}</div><div class="service-panel__copy"><p>${escape(item.description)}</p>${link('View service', `/services/${item.slug}/`, 'outline')}</div></article>`).join('')}</div></div>`;
}

function hero(films) {
  const showreel = films.find((item) => item.slug === home.showreel) || films[0];
  const ambient = features.films && (media[home.heroVideo]?.duration || media[home.heroVideo]?.video);
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero__art">${photo(home.hero, { mobile: home.heroMobile, alt: 'A wedding couple outdoors in natural light', eager: true, sizes: '(max-width: 760px) 100vw, 80vw', className: 'hero__poster' })}
    ${ambient ? `<video class="hero__video" muted playsinline loop preload="none" tabindex="-1" aria-hidden="true" data-ambient="${escape(media[home.heroVideo].video || `/assets/videos/${home.heroVideo}.mp4`)}"></video>` : ''}</div>
    <div class="hero__shade"></div><div class="hero__frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="hero__inner"><div class="hero__text"><p class="eyebrow hero__eyebrow"><span></span>${escape(features.films ? brand.tagline : 'Photography • Storytelling')}</p>
    <h1 id="hero-title" aria-label="${escape(home.title.join(' '))}">${home.title.map((line, i) => `<span class="hero__line" aria-hidden="true"><span${i ? ' class="hero__accent"' : ''}>${escape(line)}</span></span>`).join('')}</h1>
    <p class="hero__description">${escape(features.films ? home.description : 'Real moments. Timeless photographs. Stories that stay with you.')}</p>
    <div class="actions">${link('Explore our work', features.photography ? '/portfolio/' : '/services/', 'primary')}${showreel ? `<a class="watch-link" href="/films/${showreel.slug}/" data-cinema data-film-title="${escape(showreel.title)}" data-video="${escape(videoPath(showreel))}" data-poster="${escape(photoPath(showreel.poster))}"><span class="play-icon">${icon('play')}</span>Watch showreel</a>` : ''}</div></div>
    <div class="hero__lower">${home.sections.perspective ? '<a class="scroll-cue" href="#opening">' + icon('down') + '<span>Scroll to explore</span></a>' : '<span></span>'}<span class="hero__chapter"><b>01</b> / Opening</span></div>
    ${ambient ? '<button type="button" class="hero__video-control" data-ambient-toggle hidden>Pause background video</button>' : ''}
    </div></section>`;
}

function intro() {
  return features.introduction ? `<dialog class="intro" id="intro" aria-label="Opening sequence"><div class="intro__border"></div><div class="intro__wordmark">${logo('stacked')}</div><div class="intro__frames" aria-hidden="true">${home.introductionFrames.map((key, i) => `<div class="intro__frame intro__frame--${i}">${photo(key, { alt: '', sizes: '48vw' })}</div>`).join('')}</div><button class="button button--outline" type="button" data-intro-skip>Skip intro</button></dialog>` : '';
}

function sheet(items) {
  return items.length ? `<section class="contact-sheet section" aria-labelledby="sheet-title" data-contact-sheet>
    <div class="sheet-head"><p class="eyebrow"><span></span>Photography in sequence</p><h2 class="display" id="sheet-title" data-title>The contact sheet.</h2></div>
    <div class="sheet-grid">${items.map((item, i) => `<a class="sheet-print" href="/portfolio/${item.slug}/" data-collection-link><div>${photo(item.cover, { sizes: '(max-width: 620px) 44vw, 30vw' })}</div><span><b>${index(i + 1)}</b> ${escape(item.title)}</span></a>`).join('')}</div>
  </section>` : '';
}

export function homepage({ collections, films, services, articles }) {
  const { sections, copy } = home;
  const findCollections = (slugs) => slugs.map((slug) => collections.find((item) => item.slug === slug)).filter(Boolean);
  const selection = findCollections(home.featuredCollections);
  const onSheet = findCollections(home.contactSheet);
  const introCopy = copy.perspective;
  return `
  ${intro()}${hero(films)}
  ${sections.perspective ? `<section class="opening section" id="opening" data-frame-scene>
    <div class="opening__title"><p class="eyebrow"><span></span>${escape(introCopy.label)}</p><h2 class="display" data-title>${escape(introCopy.firstLine)} <em>${escape(introCopy.emphasis)}</em></h2><p>${escape(introCopy.detail)} ${features.films ? 'We make photographs and films around those details.' : 'We make photographs around those details.'}</p></div>
    <div class="opening__photo" data-expanding-frame><div class="opening__mat">${photo(home.expansion, { sizes: '100vw', className: 'opening__image' })}<div class="opening__corners" aria-hidden="true"></div></div><div class="opening__caption"><span>${escape(home.title.join(' '))}</span><span>${escape(introCopy.label)}</span></div></div>
  </section>` : ''}
  ${sections.portfolio && selection.length ? section(titleBlock(...copy.portfolio, link('All collections', '/portfolio/', 'text')) + (features.demoMode ? notes('Illustrative photography collections') : '') + collectionDeck(selection), 'work-section', 'selected-work') : ''}
  ${sections.contactSheet && features.cinematicGallery ? sheet(onSheet) : ''}
  ${sections.films && films.length ? section(titleBlock(...copy.films, link('Explore the films', '/films/', 'text')) + filmStrip(films.slice(0, 3)), 'films-section') : ''}
  ${sections.services && services.length ? section(titleBlock(...copy.services, link('All services', '/services/', 'text')) + (features.serviceRail ? serviceRail(services) : serviceIndex(services)), 'services-section', 'services') : ''}
  ${sections.studio ? `<section class="section studio-section"><div class="studio-section__art" data-depth>${photo(home.studio)}<span aria-hidden="true">${escape(brand.shortName.toUpperCase())} / STUDIO</span></div><div class="studio-section__copy"><p class="eyebrow"><span></span>${escape(copy.studio.label)}</p><h2 class="display" data-title>${escape(copy.studio.firstLine)} <em>${escape(copy.studio.emphasis)}</em></h2><p>${escape(about.description)}</p>${link('About the studio', '/about/', 'outline')}</div></section>` : ''}
  ${sections.experience ? section(titleBlock(...copy.experience, link('Explore the experience', '/experience/', 'text')) + timeline(true), 'journey-section') : ''}
  ${sections.pricing ? priceSection(services) : ''}
  ${sections.reviews ? reviewSection() : ''}
  ${sections.promotion ? promotionSection() : ''}
  ${sections.journal && articles.length ? section(titleBlock(...copy.journal, link('Read the journal', '/journal/', 'text')) + `<div class="article-grid">${articleGroup(articles.slice(0, 3))}</div>`, 'journal-section') : ''}
  ${sections.faq ? section(titleBlock(...copy.faq) + faq(commonFaqs()), 'faq-section') : ''}
  ${sections.closing ? cta(home.final, home.finalTitle, true) : ''}`;
}

export function portfolioPage({ collections }) {
  return pageHero({ label: 'Photography collections', title: 'Light holds a story.', description: 'A selection of photographic studies in weddings, portraits and the rituals we carry with us.', image: collections[0]?.cover || home.hero, actions: link('Browse collections', '#collections', 'outline', 'down') }) +
    section(titleBlock('The archive', 'Photography.', '', askButton()) + notes(features.demoMode ? 'Illustrative collections · Licensed photographs from independent creators.' : '') + filters(categories, collections) + collectionDeck(collections), 'work-section', 'collections') + closing();
}

export function collectionPage(item, { collections }) {
  const current = collections.indexOf(item);
  const prev = collections[(current - 1 + collections.length) % collections.length];
  const next = collections[(current + 1) % collections.length];
  return pageHero({ label: categories[item.category], title: item.title, description: item.description, image: item.cover, actions: inquire('Inquire about photography', 'outline') }) +
    section(titleBlock('The collection', 'Inside the frame.', '', askButton('Ask about this collection', item.slug)) + notes(item.demonstration ? demoGallery : '') + [item.location, item.date].filter(Boolean).map((part) => element('p', part)).join('') + photoDeck(item) + `<div class="collection-contact actions">${link('Email the studio', '/inquiry/', 'primary')}${askButton('Talk to the studio guide', item.slug)}</div>`, 'gallery-section') +
    (collections.length > 1 ? section(titleBlock('The archive', 'Continue exploring.') + `<div class="related-grid">${group(collections.filter((entry) => entry !== item).slice(0, 2))}</div><div class="pager">${link('Previous collection', `/portfolio/${prev.slug}/`, 'outline', 'previous')}${link('Next collection', `/portfolio/${next.slug}/`, 'outline', 'next')}</div>`) : '') + closing();
}

const videoPath = (item) => media[item.video]?.video || `/assets/videos/${item.video}.mp4`;
function featureFilm(item) {
  if (!item) return '';
  return `<section class="film-feature" aria-labelledby="film-feature-title">${photo(item.poster, { sizes: '100vw', eager: true, alt: '' })}<div class="film-feature__inside"><p class="eyebrow"><span></span>Featured screening${durationText(media[item.video]?.duration) ? ` · ${durationText(media[item.video].duration)}` : ''}</p><h2 class="display" id="film-feature-title">${escape(item.title)}</h2><p>${escape(item.description)}</p><div class="actions">${link('Open film', `/films/${item.slug}/`)}${features.cinemaMode ? `<a class="watch-link" href="/films/${item.slug}/" data-cinema data-film-title="${escape(item.title)}" data-video="${escape(videoPath(item))}" data-poster="${escape(photoPath(item.poster))}"><span class="play-icon">${icon('play')}</span>Play film</a>` : ''}</div></div></section>`;
}
export function filmsPage({ films }) {
  return pageHero({ label: 'Film portfolio', title: 'The Screening Room.', description: 'A short collection of celebrations and ceremonies in motion.', compact: true }) +
    featureFilm(films.find((item) => item.slug === home.showreel) || films[0]) +
    section(titleBlock('The film archive', 'Moving images.') + notes(films.some((item) => item.demonstration) ? demoFilm : '') + filters(filmCategories, films) + `<div class="film-grid" data-filter-items>${films.map(filmCard).join('')}</div>`, 'films-section') +
    section(titleBlock('Browse by frame', 'The film strip.') + filmStrip(films), 'strip-section') + closing();
}
export function filmPage(item, { films }) {
  const length = durationText(media[item.video]?.duration);
  return pageHero({ label: filmCategories[item.category], title: item.title, description: item.description, image: item.poster, compact: true, actions: link('Watch film', '#screening', 'outline', 'play') }) +
    section(`<div class="film-screen" id="screening"><video controls playsinline preload="none" poster="${escape(photoPath(item.poster))}" aria-label="${escape(item.title)}" src="${escape(videoPath(item))}">${item.captions ? `<track kind="captions" srclang="en" label="English" src="${escape(item.captions)}" default>` : ''}<a href="${escape(videoPath(item))}">Download the film</a></video><div class="film-screen__panel"><div><h2>${escape(item.title)}</h2><p>${length ? `${length} · ` : ''}${item.demonstration ? 'Silent documentary excerpt' : 'Film'}</p></div>${features.cinemaMode ? `<button type="button" class="button button--outline" data-cinema data-film-title="${escape(item.title)}" data-video="${escape(videoPath(item))}" data-poster="${escape(photoPath(item.poster))}"${item.captions ? ` data-captions="${escape(item.captions)}"` : ''}>Cinema mode ${icon('expand')}</button>` : ''}</div></div>${notes(item.demonstration ? demoFilm : '')}`, 'film-detail') +
    (item.stills.some((key) => media[key]) ? section(titleBlock('Scene notes', 'Related photographs.') + notes(item.demonstration ? 'Illustrative photographs from separate events.' : '') + gallery(item.stills), 'gallery-section') : '') +
    section(titleBlock('The screening room', 'More films.') + filmStrip(films.filter((entry) => entry !== item)), 'strip-section') + closing();
}

export const servicesPage = ({ services }) => pageHero({ label: 'The studio offering', title: 'What we create.', description: 'Coverage built around the kind of work you want to keep, show or share.', image: 'footbridge', actions: link('Email the studio', '/inquiry/', 'outline') }) + section(titleBlock('Find your coverage', 'The service index.') + serviceIndex(services), 'services-section') + priceSection(services) + closing();

export function servicePage(item, { services }) {
  const packages = features.packagePricing && (item.packages.length || item.price)
    ? `<h2>Packages</h2>${item.price ? element('p', item.price) : ''}<ul>${item.packages.map((pack) => element('li', typeof pack === 'string' ? pack : `${pack.title}${pack.price ? ` · ${pack.price}` : ''}`)).join('')}</ul>` : '';
  return pageHero({ label: 'Studio services', title: item.title, description: item.description, image: item.image, actions: inquire('Inquire about this service', 'primary', item.slug) }) +
    section(`<div class="prose"><p class="eyebrow"><span></span>The approach</p><h2>How we work.</h2><p>${escape(item.approach)}</p><h2>What coverage can include.</h2><ul>${item.includes.map((value) => element('li', value)).join('')}</ul>${packages}<p>${inquire(packages ? 'Build your inquiry' : 'Request a custom quote', 'outline', item.slug)}</p></div>`, 'reading-section') +
    section(titleBlock('Planning your coverage', 'Service questions.') + faq(commonFaqs().filter(([, answer]) => /quote|consultation|timeline|planning|inquiry/.test(answer)).slice(0, 3)), 'faq-section') +
    section(titleBlock('Also available', 'Related services.') + `<div class="brief-links">${services.filter((entry) => entry !== item).slice(0, 3).map((entry) => link(entry.title, `/services/${entry.slug}/`, 'outline')).join('')}</div>`) + closing();
}

export const aboutPage = () => pageHero({ label: 'About the studio', title: about.title, description: about.description, image: home.studio, actions: link('Contact the studio', '/contact/', 'outline') }) +
  section(`<div class="about-layout"><div class="about-layout__art">${about.images.map((image) => photo(image)).join('')}</div><div class="prose"><p class="eyebrow"><span></span>Our approach</p>${about.principles.filter(([title]) => features.films || !title.startsWith('Cinema')).map(([title, body]) => element('h2', title) + element('p', body)).join('')}${about.biography ? element('p', about.biography) : ''}${features.team && about.team.length ? '<h2>The team</h2>' + about.team.map((person) => `<article class="studio-person">${person.image ? photo(person.image, { sizes: '230px' }) : ''}${element('h3', person.name)}${person.role ? element('p', person.role) : ''}${element('p', person.bio)}</article>`).join('') : ''}${about.achievements.length ? '<h2>Selected achievements</h2><ul>' + about.achievements.map((achievement) => element('li', achievement)).join('') + '</ul>' : ''}</div></div>`, 'about-section') + closing();
export const experiencePage = () => pageHero({ label: 'The client experience', title: 'From moment to memory.', description: 'A clear process, with time to talk about what matters at every stage.', image: 'desert', actions: inquire('Tell us your story', 'outline') }) +
  section(titleBlock('Working together', 'The six stages.') + timeline(), 'journey-section') + closing();
export const journalPage = ({ articles }) => pageHero({ label: 'Notes from the studio', title: 'The Journal.', description: 'Planning guides and field notes for people who care about the photographs and films they’ll keep.', image: 'coast' }) +
  section(titleBlock('From the journal', 'Read the stories.') + `<div class="article-grid">${articleGroup(articles)}</div>`, 'journal-section') + closing();
export const articlePage = (item, { articles }) => pageHero({ label: item.category, title: item.title, description: item.description, image: item.image, compact: true }) +
  section(`<article class="prose">${item.sections.map(([title, body]) => element('h2', title) + element('p', body)).join('')}${link('Back to the Journal', '/journal/', 'outline', 'previous')}</article>`, 'reading-section') +
  section(titleBlock('From the journal', 'Continue reading.') + `<div class="article-grid">${articleGroup(articles.filter((entry) => entry !== item).slice(0, 3))}</div>`, 'journal-section');

export const contactPage = () => pageHero({ label: 'Get in touch', title: 'Start a conversation.', description: 'Tell us what you’re making, celebrating or planning.', image: 'forest', compact: true }) +
  section(`<div class="contact-layout"><div><p class="eyebrow"><span></span>The studio</p><h2 class="display">Get in touch.</h2><div class="contact-links">${contactLinks()}</div>${contact.address ? element('p', contact.address) : ''}${contact.serviceAreas.length ? element('p', contact.serviceAreas.join(' · ')) : ''}${features.map && contact.address && safeUrl(contact.mapUrl) ? link('View studio location', safeUrl(contact.mapUrl), 'outline') : ''}</div><div class="contact-panel"><p class="eyebrow"><span></span>Project inquiry</p><h2>Build your story.</h2><p>Share your date, location and the kind of coverage you have in mind.</p><div class="actions">${link('Prepare an email', '/inquiry/', 'primary')}${features.booking ? link('Plan a consultation', '/booking/?intent=consultation', 'outline') : ''}</div>${notes(features.demoMode ? 'This is a BuildUp template demonstration. The contact links belong to BuildUp.' : '')}</div></div>`, 'contact-section');

const field = (label, markup, wide = false) => `<label class="field ${wide ? 'field--wide' : ''}"><span>${escape(label)}</span>${markup}</label>`;
const select = (name, options, required = false) => `<select name="${name}" ${required ? 'required' : ''}><option value="">Select an option</option>${options.map((option) => `<option>${escape(option)}</option>`).join('')}</select>`;
const step = (number, title, fields) => `<fieldset data-step="${number}" ${number ? 'hidden' : ''}><legend id="booking-step-${number}" tabindex="-1">${escape(title)}</legend>${fields}</fieldset>`;
export function bookingPage({ services }) {
  return pageHero({ label: 'Studio inquiry', title: booking.headline, description: 'Build an inquiry in five short steps.', compact: true }) +
    section(`<div class="booking-shell" data-booking><ol class="booking-progress" aria-label="Inquiry steps">${booking.steps.map((label, i) => `<li${i ? '' : ' aria-current="step"'}><span>${index(i + 1)}</span>${escape(label)}</li>`).join('')}</ol>
      <div class="booking-deck" data-booking-deck><form class="booking-form" novalidate>
        ${step(0, 'Select your experience', services.length ? `<div class="booking-options">${services.map((item) => `<label class="booking-choice"><input type="radio" name="service" value="${escape(item.slug)}" required><div class="booking-choice__art">${photo(item.image, { alt: '', sizes: '(max-width: 620px) 41vw, 28vw' })}</div><span>${escape(item.title)}</span></label>`).join('')}</div>` : notes('No services are currently available.'))}
        ${step(1, 'Tell us about your event', `<div class="fields">${field('Event type', select('eventType', booking.eventTypes, true))}${field('Event location', '<input name="location" autocomplete="address-level2" maxlength="150" required>')}
        ${field('Event date', '<input type="date" name="date" required>')}<label class="check-field"><input type="checkbox" name="flexible" value="Yes"> My date is flexible</label>${field('Venue (optional)', '<input name="venue" maxlength="160">', true)}</div>`)}
        ${step(2, 'Choose your coverage', `<div class="fields">${field('Coverage type', select('coverage', [], true))}${field('Coverage duration (optional)', select('duration', booking.durations))}
        ${features.packagePricing ? field('Package interest (optional)', select('package', booking.packages)) : ''}${booking.budgets.length ? field('Budget range (optional)', select('budget', booking.budgets)) : ''}${field('Additional requirements (optional)', '<textarea name="requirements" maxlength="1000" rows="4"></textarea>', true)}</div>`)}
        ${step(3, 'How can we reach you?', `<div class="fields">${field('Name', '<input name="name" autocomplete="name" maxlength="100" required>')}${field('Email', '<input name="email" type="email" autocomplete="email" maxlength="160" required>')}${field('Phone (optional)', '<input name="phone" type="tel" autocomplete="tel" maxlength="40">')}${field('Preferred contact method', select('preferred', booking.contactMethods, true))}${field('Anything else? (optional)', '<textarea name="message" maxlength="1000" rows="4"></textarea>', true)}</div>`)}
        ${step(4, 'Review your story', `<div data-review class="booking-review"></div><p>${contact.formEndpoint && !features.demoMode ? 'Submit your inquiry to the studio or choose a contact handoff.' : 'This builder prepares your inquiry. Review and send it from your email or messaging app.'}</p>${notes(features.demoMode ? 'Template demonstration · Any inquiry you send goes to BuildUp.' : '')}
        <div class="actions booking-handoff">${contact.email ? '<a class="button button--primary" data-email-handoff>Email inquiry</a>' : ''}${features.whatsapp && contact.whatsapp ? '<a class="button button--outline" data-whatsapp-handoff target="_blank" rel="noopener noreferrer">Open WhatsApp</a>' : ''}${contact.formEndpoint && !features.demoMode ? '<button type="button" class="button button--primary" data-submit-inquiry>Submit inquiry</button>' : ''}<button type="button" class="button button--outline" data-copy-inquiry>Copy inquiry</button></div>`)}
        <p class="form-status" data-booking-status role="status" aria-live="polite"></p><div class="booking-controls"><button type="button" class="button button--outline" data-step-back hidden>Back</button><button type="button" class="button button--primary" data-step-next ${services.length ? '' : 'disabled'}>Continue</button></div>
      </form></div><noscript><p>Enable JavaScript to use the inquiry builder, or <a href="/contact/">contact the studio directly</a>.</p></noscript></div>`, 'booking-section');
}

export const legalPage = (name) => {
  const privacy = name === 'Privacy';
  const entries = privacy ? [
    ['Information you enter', 'The inquiry builder holds your entries in the current page while you prepare your inquiry. If you choose an email or messaging handoff, your device passes those details to the service you select.'],
    ['Preferences and media', 'The Events Board saves photo choices, names and comments in this browser. The studio guide processes questions in this browser. The site may remember introduction and sound preferences in your browser. Hosting providers may record standard request information. The site serves its demonstration photographs, fonts and videos from the same host.'],
    ['Third-party destinations', 'Social links, messaging apps and mail providers have their own privacy practices. Contact the studio for questions about your inquiry.'],
  ] : [
    ['Demonstration material', 'The site showcases the BuildUp template. Demonstration photographs and films are independently sourced. The media credits identify their creators and licences.'],
    ['Inquiry and availability', 'An inquiry starts a conversation about coverage. Service, availability, pricing and delivery are agreed with the studio in a separate arrangement.'],
    ['Using the website', 'Website information can change as coverage and media are updated. Contact the studio if you need current information about a service.'],
  ];
  return pageHero({ label: 'Website information', title: privacy ? 'Privacy information.' : 'Website terms.', compact: true }) + section(`<div class="prose">${entries.map(([title, body]) => element('h2', title) + element('p', body)).join('')}${link('Contact the studio', '/contact/', 'outline')}</div>`, 'reading-section');
};

export const creditsPage = () => pageHero({ label: 'Attribution', title: 'Media credits.', description: 'The independent photographers and filmmakers whose work appears in this demonstration.', compact: true }) +
  section(`<ul class="credit-list">${Object.entries(media).filter(([, item]) => safeUrl(item.source)).map(([key, item]) => `<li><a href="${escape(safeUrl(item.source))}">${escape(item.title || key.replaceAll('-', ' '))}</a><span>${escape(item.creator || 'See original file')}</span><a href="${escape(safeUrl(item.license))}">${escape(item.licenseLabel || item.license?.split('/').filter(Boolean).slice(-3, -1).join(' ').toUpperCase() || 'Licence')}</a></li>`).join('')}</ul>`, 'credits-section');
export const missingPage = () => pageHero({ label: '404 · Frame missing', title: 'Out of frame.', description: 'This page may have moved or the address may have changed.', image: home.final, actions: link('Return home', '/') + link('Contact the studio', '/contact/', 'outline') });
