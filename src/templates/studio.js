import { brand, contact, features } from '../config/site.config.js';
import { assistant, eventsBoard, pricing, reviews } from '../config/studio.config.js';
import { testimonials } from '../config/home.config.js';
import { media } from '../config/media.config.js';
import { categories, photoAlts } from '../config/portfolio.config.js';
import { escape, icon, index, link, notes, pageHero, photo, photoPath, section, titleBlock } from './components.js';

const photoCaption = (key) => media[key]?.alt || photoAlts[key] || 'Portfolio photograph';
const photoId = (item, key) => `${item.slug}:${key}`;
const collectionUrl = (item) => `/portfolio/${item.slug}/`;

export const askButton = (label = 'Talk to the studio guide', collection = '') => features.studioAssistant
  ? `<button type="button" class="button button--outline" data-studio-ask${collection ? ` data-ask-collection="${escape(collection)}"` : ''}>${escape(label)}</button>` : '';

function printDeck(entries, { label, collections = false }) {
  if (!entries.length) return notes('Photographs will appear here as they are published.');
  const first = entries[0];
  return `<div class="print-deck" data-print-deck aria-label="${escape(label)}">
    <div class="print-deck__track" data-print-track data-gallery-group>
    ${entries.map(({ item, key, title, category }, i) => {
      const description = photoCaption(key);
      return `<a class="print-deck__print" href="${escape(photoPath(key))}"${collections ? '' : ` id="photo-${escape(key)}"`} data-print data-category="${escape(item.category)}" data-print-title="${escape(title)}" data-print-label="${escape(category)}" data-print-story="${escape(collectionUrl(item))}" data-lightbox data-caption="${escape(description)}" data-photo-id="${escape(photoId(item, key))}" aria-label="${escape(`View photograph: ${title}`)}">
        ${photo(key, { sizes: '(max-width: 620px) 76vw, (max-width: 1040px) 64vw, 700px' })}
        <span class="print-deck__fallback">${escape(title)} · ${index(i + 1)}</span></a>`;
    }).join('')}
    </div>
    <div class="print-deck__bar" data-print-ui hidden>
      <div class="print-deck__caption"><p class="eyebrow" data-print-label-output>${escape(first.category)}</p><h3 data-print-title-output>${escape(first.title)}</h3>${collections ? `<a class="text-link" href="${escape(collectionUrl(first.item))}" data-print-story-output>View collection</a>` : ''}</div>
      <div class="print-deck__controls"><span class="print-deck__count" data-print-count>01 / ${index(entries.length)}</span><button type="button" class="icon-button deck-arrow" data-print-step="-1" aria-label="Previous photograph">${icon('previous')}</button><button type="button" class="icon-button deck-arrow" data-print-step="1" aria-label="Next photograph">${icon('next')}</button><button type="button" class="print-deck__play" data-print-play>Play slideshow</button></div>
    </div><span class="sr-only" data-print-announcement aria-live="polite"></span>
    ${collections ? `<noscript><ul>${entries.map(({ item, title }) => `<li><a href="${escape(collectionUrl(item))}">${escape(title)}</a></li>`).join('')}</ul></noscript>` : ''}
  </div>`;
}
export const collectionDeck = (items) => printDeck(items.map((item) => ({ item, key: item.cover, title: item.title, category: categories[item.category] })), { label: 'Photography collections', collections: true });
export const photoDeck = (item) => printDeck([...new Set([item.cover, ...item.images])].filter((key) => media[key]).map((key) => ({ item, key, title: photoCaption(key), category: categories[item.category] })), { label: item.title });

export const availablePackages = (services) => pricing.packages.filter((item) => services.some((service) => service.slug === item.service));
export function priceSection(services, heading = true) {
  if (!features.studioPricing) return '';
  const packages = availablePackages(services);
  return section(`${heading ? titleBlock('Packages', pricing.title, pricing.description) : ''}
    ${packages.length ? `<div class="price-grid">${packages.map((item) => `<article class="price-card">
      <div class="price-card__image">${photo(item.image, { sizes: '(max-width: 760px) 100vw, 30vw' })}</div>
      <div class="price-card__content"><h3>${escape(item.title)}</h3><p>${escape(item.description)}</p><p class="price-card__amount">${escape(item.price || 'Custom quote')}</p>
      <ul>${item.includes.map((detail) => `<li>${escape(detail)}</li>`).join('')}</ul>
      ${link('Request a quote', `/inquiry/?service=${encodeURIComponent(item.service)}`, 'outline')}</div></article>`).join('')}</div>` : notes('Contact the studio to discuss available coverage.')}`, 'price-section', 'pricing');
}

export function reviewSection() {
  if (!features.testimonials) return '';
  const body = testimonials.length
    ? `<div class="quotes">${testimonials.map((item) => `<figure>${item.image ? photo(item.image) : ''}<blockquote>“${escape(item.quote)}”</blockquote><figcaption>${escape(item.name)}${item.event ? ` · ${escape(item.event)}` : ''}</figcaption></figure>`).join('')}</div>`
    : `<div class="reviews-empty"><p>${escape(reviews.empty)}</p><p>${escape(reviews.invitation)}</p>${contact.email ? link('Email your review', '/inquiry/?topic=review', 'text') : ''}</div>`;
  return section(titleBlock('From our clients', reviews.title) + body, 'reviews-section', 'reviews');
}

export function studioWidgets() {
  const orb = '<span class="studio-orb" aria-hidden="true"><i></i><b></b></span>';
  const dock = features.studioAssistant ? `<button type="button" class="studio-dock" data-studio-ask aria-haspopup="dialog" aria-controls="studio-chat">
    ${orb}<span class="studio-dock__text"><strong>${escape(assistant.name)}</strong><small>${escape(assistant.subtitle)}</small></span><span class="studio-dock__icon">${icon('chat')}</span></button>
    <dialog class="studio-chat" id="studio-chat" aria-labelledby="studio-chat-title">
      <header class="studio-chat__header">${orb}<div><h2 id="studio-chat-title">${escape(assistant.name)}</h2><p data-assistant-status role="status">${escape(brand.shortName)} studio guide</p></div><button type="button" class="icon-button" data-chat-close aria-label="Close studio guide">${icon('close')}</button></header>
      <div class="studio-chat__scroll" data-chat-scroll><div class="studio-chat__messages" data-chat-log role="log" aria-label="Conversation" aria-live="polite"></div></div>
      <div class="studio-chat__prompts" data-chat-prompts>${assistant.prompts.map((prompt) => `<button type="button" data-ask-prompt>${escape(prompt)}</button>`).join('')}</div>
      <form class="studio-chat__form" data-chat-form><div class="chat-attachment" data-chat-attachment hidden><img alt="" width="56" height="48"><div><p>Attached photograph</p><strong data-attachment-name></strong></div><button type="button" class="icon-button" data-clear-attachment aria-label="Remove attached photograph">${icon('close')}</button></div><label class="sr-only" for="studio-question">Your question</label><input id="studio-question" type="text" name="question" placeholder="Ask about the studio" maxlength="400" required autocomplete="off"><button class="button button--primary" type="submit">Send</button></form>
    </dialog>` : '';
  const save = features.eventsBoard ? `<dialog class="board-editor" id="board-editor" aria-labelledby="board-editor-title">
    <form data-board-editor-form><header><h2 id="board-editor-title">Name this save</h2><button type="button" class="icon-button" data-editor-close aria-label="Close save editor">${icon('close')}</button></header>
    <label class="field"><span>Photo name</span><input name="name" maxlength="90" autocomplete="off"></label>
    <label class="field"><span>Comment or planning note</span><textarea name="note" rows="3" maxlength="600"></textarea></label>
    <p class="board-editor__status" data-editor-status role="status"></p><button class="button button--primary" type="submit">Save changes</button></form>
    </dialog><aside class="save-toast" data-save-toast hidden><p data-toast-message role="status"></p><div><button type="button" data-toast-edit>Rename or add a note</button><a href="/events-board/">View Events Board</a><button type="button" class="icon-button" data-toast-close aria-label="Dismiss save notification">${icon('close')}</button></div></aside>` : '';
  return dock + save;
}

export function viewerTools() {
  return features.eventsBoard || features.studioAssistant ? `<div class="viewer-tools" data-viewer-tools hidden>
    ${features.eventsBoard ? `<button type="button" class="button button--outline" data-viewer-save aria-pressed="false">${icon('heart')}<span>Save photo</span></button>` : ''}
    ${features.studioAssistant ? '<button type="button" class="button button--outline" data-viewer-ask>Ask about this photo</button>' : ''}
    <a class="text-link" data-viewer-source>Photo in collection</a></div>` : '';
}

export const pricingPage = (services) => pageHero({ label: 'Studio packages', title: pricing.title, description: pricing.description, compact: true }) + priceSection(services, false);
export const boardPage = () => pageHero({ label: 'Saved photography', title: eventsBoard.title, description: eventsBoard.description, compact: true }) +
  section(`<div data-events-board>
    <div class="board-toolbar"><p data-board-status role="status">Saved photos are available on this browser.</p><div class="actions" data-board-actions hidden>
      <button type="button" class="button button--text" data-board-copy>Copy inspiration</button>
      ${contact.email ? link('Build an inquiry with these photos', '/inquiry/?board=1', 'outline') : ''}</div></div>
    <div data-board-empty class="board-empty"><h2>Start with a photograph.</h2><p>Open a portfolio photo and select Save photo. Your collection will appear here.</p>${link('Browse photography', features.photography ? '/portfolio/' : '/', 'outline')}</div>
    <div data-board-list class="${features.boardOrbit ? 'board-orbit' : 'board-grid'}" data-gallery-group hidden></div>
    ${features.boardOrbit ? `<div class="board-orbit__footer" data-board-orbit-ui hidden>
      <div class="board-orbit__selected" data-board-selected></div>
      <div class="board-orbit__controls"><span data-board-position aria-live="off"></span><button type="button" class="icon-button deck-arrow" data-board-step="-1" aria-label="Previous saved photograph">${icon('previous')}</button><button type="button" class="icon-button deck-arrow" data-board-step="1" aria-label="Next saved photograph">${icon('next')}</button><button type="button" class="print-deck__play" data-board-play>Pause rotation</button></div>
    </div><details class="board-index" data-board-index hidden><summary>Find a saved photo</summary><ul></ul></details>` : ''}
    <p class="sr-only" data-board-announcement role="status"></p>
  </div>`, 'board-section');

export const emailPage = (services) => pageHero({ label: 'Email the studio', title: 'Tell us what you’re planning.', description: 'Prepare a message with the date, the location and what you’d like us to photograph.', compact: true }) +
  section(contact.email ? `<div class="email-layout"><div><h2>Start your inquiry.</h2><p>Prepare your draft here, then open it in your email app to review and send it.</p><a class="text-link" href="mailto:${escape(contact.email)}">${escape(contact.email)}</a></div>
    <form class="email-form" data-email-draft><label class="field"><span>Your name</span><input name="name" maxlength="100" autocomplete="name" required></label><label class="field"><span>Coverage</span><select name="service"><option value="">Help me choose</option>${services.map((item) => `<option value="${escape(item.slug)}">${escape(item.title)}</option>`).join('')}</select></label><label class="field"><span>Event date</span><input type="date" name="date"></label><label class="field"><span>Location</span><input name="location" maxlength="130"></label><label class="field field--wide"><span>Message</span><textarea name="message" maxlength="1800" rows="5" required></textarea></label><div class="field--wide" data-email-photos hidden><div data-email-reference-list></div><button type="button" class="button button--text" data-email-summary hidden>Use photo summary</button></div><div class="actions field--wide"><button type="submit" class="button button--primary">Prepare email draft</button><button type="button" class="button button--outline" data-email-copy>Copy message</button></div><p class="field--wide" role="status" data-email-status></p></form></div>` : notes('The studio email address will be added here.'), 'email-section');
