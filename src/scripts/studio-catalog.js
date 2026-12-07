import { collections, categories, photoAlts } from '../config/portfolio.config.js';
import { media } from '../config/media.config.js';
import { features, contact } from '../config/site.config.js';
import { services } from '../config/services.config.js';
import { pricing } from '../config/studio.config.js';
import { glossary } from '../config/glossary.config.js';
import { home } from '../config/home.config.js';
import { faqs } from '../config/home.config.js';

const enabledServices = services.filter((item) => item.enabled && (features.films || !item.filmOnly));
const enabledCollections = features.photography ? collections.filter((item) => item.enabled) : [];
const collectionMap = new Map();
const photos = new Map();

for (const item of enabledCollections) {
  const route = `/portfolio/${item.slug}/`;
  const book = { ...item, route, type: categories[item.category] };
  collectionMap.set(item.slug, book);
  for (const key of new Set([item.cover, ...item.images])) {
    const image = media[key];
    if (!image) continue;
    const id = `${item.slug}:${key}`;
    photos.set(id, {
      id, key, collection: book,
      title: image.alt || photoAlts[key] || image.title || 'Portfolio photograph',
      sourceTitle: image.title, style: image.style || '',
      width: image.width, height: image.height, creator: image.creator || '',
      image: image.src || `/assets/images/${key}.webp`,
      medium: image.src || `/assets/images/${key}${image.width > 960 ? '-960' : ''}.webp`,
      thumbnail: image.src || `/assets/images/${key}${image.width > 480 ? '-480' : ''}.webp`,
      link: `${route}#photo-${key}`,
    });
  }
}

const tidy = (text) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const named = (text, pieces) => pieces.some((piece) => piece && text.includes(tidy(piece)));
const nav = (text, href) => ({ text, href });
const actions = {
  photography: nav('Browse photography', '/portfolio/'),
  films: nav('Watch the films', '/films/'),
  services: nav('View services', '/services/'),
  pricing: nav('See coverage & pricing', '/pricing/'),
  inquiry: nav('Prepare an email', '/inquiry/'),
  board: nav('Open Events Board', '/events-board/'),
  experience: nav('See the client experience', '/experience/'),
};
const serviceUrl = (item) => `/services/${item.slug}/`;
const queryUrl = (key, value) => `/inquiry/?${key}=${encodeURIComponent(value)}`;
const result = (paragraphs, links = [], context = {}) => ({ paragraphs, links, context });

function identifyPhoto(question, context) {
  const raw = question.toLowerCase();
  const text = tidy(raw);
  const exact = [...photos.values()].filter((item) => raw.includes(item.link));
  if (exact.length) return exact[0];
  const explicit = [...photos.values()].filter((item) => {
    const labels = [item.title, item.sourceTitle].filter((label) => label && tidy(label).length >= 15);
    return raw.includes(item.image) || raw.includes(item.thumbnail) || named(text, labels);
  });
  if (explicit.length) return explicit.find((item) => item.collection.slug === context.collection) || explicit[0];
  return null;
}

const photoDirection = {
  weddings: 'Use the reference to discuss a mix of documentary coverage and a little time for editorial portraits. Tell the studio which moments can unfold naturally and which posed groups matter most.',
  engagements: 'Tell the studio which part of this reference you like, such as natural light, movement or the way the location frames the couple. That helps the studio suggest a time, place and level of direction.',
  traditional: 'Share which details you’d like documented, including attire, preparation and the sequence of rituals. Let the studio know where it can move and which moments call for a quieter approach.',
  events: 'Use this reference to talk about ambient light and the atmosphere of the room. Share the venue, schedule and any key moments, such as speeches or dancing.',
  portraits: 'Use this reference to discuss expression, depth of field and how closely you’d like to be framed. Ask what wardrobe, background and light would suit the intended use of the portrait.',
  lifestyle: 'Tell the studio where the photographs will appear and what you want them to communicate. A short shot list can make it easier to plan authentic gestures, context and detail images.',
  destination: 'Describe what you like about the setting, light and space around the subjects. Share a location and dates so the studio can discuss travel, light and timing.',
};

function photoAnswer(photo, question = '') {
  const item = photo.collection;
  const info = [
    `This photograph is part of ${item.title}, in the ${item.type} portfolio. ${photo.title.replace(/[.!?]$/, '')}.`,
    item.description,
    photo.style,
    photoDirection[item.category] || 'Share what draws you to this reference so the studio can help translate it into your session.',
    /\b(price|quote|cost|budget|book|availability)\b/.test(tidy(question)) ? 'For pricing or availability, include your date, location and expected coverage in the inquiry. This reference will be linked in the draft.' : '',
    [photo.creator ? `Image credit: ${photo.creator}.` : '', item.demonstration ? 'It is a licensed demonstration photograph.' : ''].filter(Boolean).join(' '),
  ].filter(Boolean);
  return result(info, [nav('Open this photograph', photo.link), nav('View the collection', item.route), nav('Email about this photo', queryUrl('photo', photo.id))], { photoId: photo.id, collection: item.slug });
}

function collectionAnswer(item) {
  return result([`${item.title} is part of our ${item.type} portfolio. ${item.description}`, `Explore ${new Set(item.images.filter((key) => media[key])).size} frames in the collection. You can open a photograph and ask me to identify its source.`], [nav('View the collection', item.route), actions.inquiry], { collection: item.slug });
}

const serviceHints = {
  'wedding-photography': ['wedding photos', 'wedding pictures', 'photography for my wedding', 'wedding photo'],
  'wedding-cinematography': ['wedding video', 'wedding film', 'cinema', 'videography'],
  'traditional-wedding-photography': ['traditional wedding', 'igbo wedding', 'yoruba wedding'],
  'engagement-sessions': ['engagement', 'pre wedding', 'proposal'],
  'portrait-photography': ['portrait', 'headshot', 'personal shoot'],
  'event-photography': ['event coverage', 'birthday', 'corporate event', 'party'],
  'destination-weddings': ['destination', 'travel wedding'],
  'commercial-lifestyle': ['lifestyle', 'commercial', 'brand photos'],
  'albums-and-prints': ['album', 'prints', 'printed'],
};

export function answerStudio(question, context, brandName, attachmentId = '') {
  const text = tidy(question);
  const attached = photos.get(attachmentId);
  if (attached) return photoAnswer(attached, question);
  if (features.glossary && /\b(what does|what is|define|definition|meaning|mean|glossary)\b/.test(text)) {
    const term = glossary.find((entry) => named(text, [entry.term, ...entry.aliases]));
    if (term) return result([term.definition, term.example], [nav('Read the glossary entry', `/glossary/#${term.slug}`)]);
    if (text.includes('glossary')) return result(['Open the studio’s photography glossary for short explanations and examples.'], [nav('Photography glossary', '/glossary/')]);
  }
  const photo = identifyPhoto(question, context);
  const requestingPhoto = /\b(photo|picture|image|frame|source|link|where|this|saved)\b/.test(text);
  if (photo) return photoAnswer(photo, question);
  const activePhoto = photos.get(context.photoId);
  if (activePhoto && /\b((this|that|selected) (photo|picture|image|frame)|photo (link|source|credit|category)|where (is it|was it taken)|who took (it|this)|link to (it|this)|tell me more about (it|this))\b/.test(text)) return photoAnswer(activePhoto, question);
  if (/\b(board|favorite|favourite|moodboard|like a photo|save a photo|my saved)\b/.test(text) && features.eventsBoard) {
    return result(['Open a photo and select Save photo to add it to your Events Board. Give the photo a name or a planning note from the save notification or the board.', 'Your board lives in this browser. You can use it to prepare an email with selected photo links.'], [actions.board, ...(features.photography ? [actions.photography] : [])]);
  }
  if (/\b(price|pricing|cost|quote|rates?|packages?|budget|how much|expensive)\b/.test(text)) {
    const packages = features.studioPricing ? pricing.packages.filter((pack) => enabledServices.some((service) => service.slug === pack.service)) : [];
    return result([
      'Quotes are based on the type of coverage, the date and location, and what you want delivered. Include those details so the studio can recommend a package.',
      ...(packages.length ? [packages.map((pack) => `${pack.title} — ${pack.price || 'custom quote'}`).join(' · ')] : []),
    ], [...(features.studioPricing ? [actions.pricing] : []), actions.inquiry]);
  }
  const collection = [...collectionMap.values()].find((item) => named(text, [item.title, item.slug]));
  if (collection) return collectionAnswer(collection);
  const service = enabledServices.find((item) => named(text, [item.title, item.slug]))
    || enabledServices.find((item) => named(text, serviceHints[item.slug] || []));
  if (service) return result([
    `${service.title}. ${service.description}`,
    service.includes.length ? `Coverage can include ${service.includes.join(', ')}.` : '',
    service.approach,
  ].filter(Boolean), [nav('Open service details', serviceUrl(service)), nav('Ask for a quote', queryUrl('service', service.slug))]);
  if (/\b(offer|offers|offering|services|options|shoots|do you do|what do you do)\b/.test(text)) {
    return result([`${brandName} offers ${enabledServices.map((item) => item.title).join(', ')}. If you have an event in mind, send the date, location and what you’d like captured so the studio can recommend coverage.`], [actions.services, ...(features.studioPricing ? [actions.pricing] : []), actions.inquiry]);
  }
  if (/\b(wedding|ceremony)\b/.test(text)) {
    const links = enabledServices.filter((item) => item.slug.startsWith('wedding-')).map((item) => nav(item.title, serviceUrl(item)));
    return result(['Wedding coverage can include getting ready, the ceremony, portraits and the reception. Share your timeline and any moments or traditions you want the studio to prioritize.'], [...links, actions.inquiry]);
  }
  if (/\b(contact|mail|email|booking|book|date|availability|available|reserve)\b/.test(text)) {
    return result([`For an inquiry, send the event type, your preferred date, the city or venue, and the coverage you’re considering. ${contact.email ? `You can email ${contact.email}.` : 'Visit the contact page for details.'}`, 'The studio can confirm availability and discuss a quote after reviewing your details.'], [actions.inquiry, nav('Studio contact', '/contact/')]);
  }
  if (/\b(delivery|how long|turnaround|edited|editing)\b/.test(text)) {
    const reply = faqs.find(([question]) => /delivered/.test(question))?.[1];
    return result([reply || 'The studio discusses editing and delivery timing during your consultation.'], [actions.experience, actions.inquiry]);
  }
  if (/\b(where|location|located|city|lagos|nigeria|travel)\b/.test(text)) {
    return result([contact.serviceAreas.length ? `Configured service areas: ${contact.serviceAreas.join(', ')}. Confirm your location in your inquiry.` : 'Share your city, venue and date in your inquiry so the studio can confirm coverage and travel details.'], [actions.inquiry]);
  }
  if (/\b(review|reviews|testimonial|testimonials)\b/.test(text) && features.testimonials && home.sections.reviews) {
    return result(['The client reviews section shares feedback from people who have worked with the studio. You can email feedback about your own experience.'], [nav('Client reviews', '/#reviews'), nav('Email a review', '/inquiry/?topic=review')]);
  }
  if (/\b(love|beautiful|amazing|nice work|great work|like your studio|thank|thanks|lovely)\b/.test(text)) {
    return result([`Thank you for spending time with ${brandName}. If one of the images caught your eye, open it and select Ask about this photo. I can find its collection and share its link.`], [...(features.photography ? [actions.photography] : []), actions.inquiry]);
  }
  if (/\b(hi|hey|hello|what s up|whats up|good morning|good evening|how are you)\b/.test(text)) {
    return result([`Hi! I’m here to help you explore ${brandName}. Ask me about a wedding or portrait session, pricing, or a photo you’d like to find.`], [actions.services, actions.inquiry]);
  }
  if (/\b(film|films|video|showreel)\b/.test(text) && features.films) return result(['Open the Screening Room for the studio’s film portfolio and documentary excerpts.'], [actions.films, actions.inquiry]);
  const currentCollection = collectionMap.get(context.collection);
  if (currentCollection && /\b(collection|gallery|what is this|tell me more)\b/.test(text)) return collectionAnswer(currentCollection);
  if (requestingPhoto && features.photography) return result(['Open the image in a portfolio collection and select Ask about this photo, or paste a BuildUp photo link here. I can trace published portfolio images to their category, collection and source link.'], [actions.photography, ...(features.eventsBoard ? [actions.board] : [])]);
  return result([`I can help with ${brandName}’s collections, services, quotes and email inquiries. Tell me what you’re planning, or select one of the links to get started.`], [actions.services, ...(features.photography ? [actions.photography] : []), actions.inquiry]);
}

export const findPhoto = (id) => photos.get(id);
export const findCollection = (slug) => collectionMap.get(slug);
export const describeCollection = (item) => collectionAnswer(item);

const glossaryAliases = new Map();
if (features.glossary) {
  for (const entry of glossary) {
    for (const label of [entry.term, ...entry.aliases]) {
      const word = label.trim().toLowerCase();
      if (word) glossaryAliases.set(word, entry.slug);
    }
  }
}
const escaped = (value) => [...value].map((char) => '\\^$.*+?()[]{}|'.includes(char) ? `\\${char}` : char).join('');
const terms = [...glossaryAliases.keys()].sort((a, b) => b.length - a.length);
const termPattern = terms.length ? new RegExp(`\\b(${terms.map(escaped).join('|')})\\b`, 'gi') : null;

export function glossaryParts(line, linked) {
  if (!termPattern) return [{ text: line }];
  const parts = [];
  let offset = 0;
  for (const match of line.matchAll(termPattern)) {
    const slug = glossaryAliases.get(match[0].toLowerCase());
    if (linked.has(slug)) continue;
    parts.push({ text: line.slice(offset, match.index) }, { text: match[0], href: `/glossary/#${slug}` });
    linked.add(slug);
    offset = match.index + match[0].length;
  }
  parts.push({ text: line.slice(offset) });
  return parts;
}
