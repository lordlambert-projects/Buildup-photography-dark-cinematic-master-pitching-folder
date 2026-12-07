import { glossaryPage, clientGalleriesPage } from '../src/templates/editorial.js';
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { brand, contact, features, seo } from '../src/config/site.config.js';
import { collections, categories } from '../src/config/portfolio.config.js';
import { films, filmCategories } from '../src/config/films.config.js';
import { services } from '../src/config/services.config.js';
import { articles } from '../src/config/journal.config.js';
import { home } from '../src/config/home.config.js';
import { media } from '../src/config/media.config.js';
import { motion } from '../src/config/motion.config.js';
import { assetPath, escape, footer, icon, photoPath, safeUrl, siteHeader } from '../src/templates/components.js';
import { glossary } from '../src/config/glossary.config.js';
import { assistant, eventsBoard } from '../src/config/studio.config.js';
import { pricingPage, boardPage, emailPage, studioWidgets, viewerTools } from '../src/templates/studio.js';
import * as pages from '../src/templates/pages.js';

const project = fileURLToPath(new URL('..', import.meta.url));
const generated = resolve(project, '.site');
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const cssColor = /^#[0-9a-f]{6}$/i;
const cssFont = /^[\w -]+$/;
const options = [
  [collections, 'collection', categories], [films, 'film', filmCategories],
  [services, 'service'], [articles, 'article'],
];

for (const [entries, type, kinds] of options) {
  const seen = new Set();
  for (const item of entries) {
    if (!slugPattern.test(item.slug) || seen.has(item.slug) || !item.title) throw Error(`Invalid or duplicated ${type} slug: ${item.slug}`);
    if (kinds && !Object.hasOwn(kinds, item.category)) throw Error(`Invalid ${type} category: ${item.category}`);
    seen.add(item.slug);
  }
}
for (const [key, value] of Object.entries(features)) if (typeof value !== 'boolean') throw Error(`Feature ${key} must be true or false.`);
for (const [key, value] of Object.entries(brand.colors)) if (!cssColor.test(value)) throw Error(`Brand colour ${key} needs a six-digit hex colour.`);
for (const [key, value] of Object.entries(brand.fonts)) if (!cssFont.test(value)) throw Error(`Invalid font family ${key}.`);
for (const [key, value] of Object.entries(motion)) {
  if (typeof value === 'number' && (!Number.isFinite(value) || value < 0)) throw Error(`Invalid animation setting ${key}.`);
}
if (!Number.isFinite(motion.sceneVisibility) || motion.sceneVisibility < .45 || motion.sceneVisibility > .98) {
  throw Error('sceneVisibility must be a fraction from 0.45 to 0.98.');
}
if (!Number.isFinite(assistant.charactersPerSecond) || assistant.charactersPerSecond < 1 || !Number.isFinite(assistant.maxTypingMs) || assistant.maxTypingMs < 0) {
  throw Error('The Frame Guide typing speed and time limit need valid numbers.');
}
if (!Number.isInteger(eventsBoard.maxEmailReferences) || eventsBoard.maxEmailReferences < 1 || !Number.isInteger(eventsBoard.maximumPhotos) || eventsBoard.maximumPhotos < 1) {
  throw Error('Events Board photo limits must be positive whole numbers.');
}
const glossaryIds = new Set();
for (const entry of glossary) {
  if (!slugPattern.test(entry.slug) || glossaryIds.has(entry.slug) || !entry.term || !Array.isArray(entry.aliases)) throw Error(`Invalid glossary entry: ${entry.slug}`);
  glossaryIds.add(entry.slug);
}
if (contact.email && !/^[^\s@<>?]+@[^\s@<>?]+\.[^\s@<>?]+$/.test(contact.email)) throw Error('Invalid contact email.');
if (seo.canonicalOrigin && !safeUrl(seo.canonicalOrigin)) throw Error('canonicalOrigin must use HTTP or HTTPS.');
if (contact.formEndpoint && !safeUrl(contact.formEndpoint)) throw Error('formEndpoint must be an HTTP(S) URL.');
for (const [key, item] of Object.entries(media)) {
  if (!slugPattern.test(key) || !(item.width > 0) || !(item.height > 0)) throw Error(`Invalid media entry: ${key}`);
  for (const path of [item.src, item.video].filter(Boolean)) {
    if (!assetPath(path)) throw Error(`Invalid local asset path: ${path}`);
    await access(resolve(project, 'public', path.slice(1)));
  }
}
for (const path of Object.values(brand.logos)) {
  if (!assetPath(path)) throw Error(`Invalid brand logo path: ${path}`);
  await access(resolve(project, 'public', path.slice(1)));
}

const canonicalOrigin = process.env.BUILDUP_CANONICAL_ORIGIN || seo.canonicalOrigin;
if (canonicalOrigin && !safeUrl(canonicalOrigin)) throw Error('Invalid deployment origin.');
const origin = canonicalOrigin ? new URL(canonicalOrigin).origin : '';
const context = {
  collections: features.photography ? collections.filter((item) => item.enabled) : [],
  films: features.films ? films.filter((item) => item.enabled && (media[item.video]?.video || existsSync(resolve(project, `public/assets/videos/${item.video}.mp4`)))) : [],
  services: services.filter((item) => item.enabled && (features.films || !item.filmOnly)),
  articles: features.journal ? articles.filter((item) => item.enabled) : [],
};
const routes = [];
const add = (route, title, description, content, image = home.hero) => routes.push({ route, title, description, content, image });
add('/', 'Beyond the Frame', seo.description, pages.homepage(context));
add('/about/', 'About the Studio', 'Explore the approach to framing, light and storytelling that shapes the BuildUp demonstration.', pages.aboutPage(), home.studio);
add('/services/', 'Services', 'Explore wedding photography, portraits, events and configurable studio services.', pages.servicesPage(context));
add('/experience/', 'The Client Experience', 'Follow the six stages from creative consultation to your finished collection.', pages.experiencePage(), home.final);
if (features.glossary) add('/glossary/', 'Photography Glossary', 'Plain-language definitions for studio and photography terms.', glossaryPage());
if (features.clientGalleries) add('/client-galleries/', 'Client Galleries', 'Find the private gallery shared by the studio.', clientGalleriesPage());
add('/inquiry/', 'Email Inquiry', 'Prepare an email to discuss your photography project.', emailPage(context.services));
if (features.studioPricing) add('/pricing/', 'Coverage and Pricing', 'Explore photography and film packages and request a quote.', pricingPage(context.services));
if (features.eventsBoard) add('/events-board/', 'Events Board', 'Save a personal collection of favorite photographs.', boardPage());
add('/contact/', 'Contact the Studio', 'Contact BuildUp or prepare a project inquiry with the studio inquiry builder.', pages.contactPage());
add('/privacy/', 'Privacy Information', 'How the BuildUp template handles inquiry entries and browser preferences.', pages.legalPage('Privacy'));
add('/terms/', 'Website Terms', 'Website information, media credits and inquiry terms for the BuildUp demonstration.', pages.legalPage('Terms'));
add('/credits/', 'Media Credits', 'Credits and licences for the independent photographers and filmmakers represented in the demonstration.', pages.creditsPage());
if (features.booking) add('/booking/', 'Build Your Story', 'Prepare a photography or film inquiry in five clear steps.', pages.bookingPage(context));
if (features.photography) add('/portfolio/', 'Photography Collections', 'Browse illustrative wedding, traditional celebration, event and portrait collections.', pages.portfolioPage(context));
if (features.films) add('/films/', 'The Screening Room', 'Watch independently sourced demonstration films and short documentary excerpts.', pages.filmsPage(context));
if (features.journal) add('/journal/', 'The Journal', 'Read practical notes on planning your event and making space for its photographs.', pages.journalPage(context));
for (const [items, base, render, cover] of [
  [context.collections, 'portfolio', pages.collectionPage, 'cover'],
  [context.films, 'films', pages.filmPage, 'poster'],
  [context.services, 'services', pages.servicePage, 'image'],
  [context.articles, 'journal', pages.articlePage, 'image'],
]) for (const item of items) add(`/${base}/${item.slug}/`, item.title, item.description, render(item, context), item[cover]);
add('/404.html', 'Out of Frame', 'The requested page could not be found.', pages.missingPage());

const cssProperty = (key) => key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const theme = Object.entries(brand.colors).map(([key, value]) => `--${cssProperty(key)}:${value}`).join(';');
const fonts = Object.entries(brand.fonts).map(([key, value]) => `--font-${key}:'${value}'`).join(';');
const settings = JSON.stringify({
  features, motion, brandName: brand.name, assistant, eventsBoard,
  contact: { email: contact.email, whatsapp: contact.whatsapp, formEndpoint: contact.formEndpoint },
  services: context.services.map(({ slug, title, coverage, packages }) => ({
    slug, title, coverage: coverage.filter((value) => features.films || !/cinema|combined/i.test(value)),
    packages: packages.map((item) => typeof item === 'string' ? item : item.title),
  })),
}).replace(/</g, '\\u003c');

const shellTemplate = await readFile(resolve(project, 'src/templates/layout.html'), 'utf8');

function layout(page) {
  const title = `${page.title} | ${brand.name}`;
  const canonical = origin && page.route !== '/404.html' ? `${origin}${page.route}` : '';
  const photoUrl = `${origin}${photoPath(page.image)}`;
  const values = {
    locale: escape(seo.locale), background: brand.colors.background, title: escape(title), description: escape(page.description),
    robots: features.demoMode || page.route === '/404.html' ? 'noindex, nofollow' : 'index, follow',
    photoUrl: escape(photoUrl), canonical: canonical ? `<link rel="canonical" href="${escape(canonical)}"><meta property="og:url" content="${escape(canonical)}">` : '',
    favicon: escape(brand.logos.monogram), theme, fonts, settings, route: escape(page.route), navigation: siteHeader(page.route, page.title),
    content: page.content, footer: footer(context.services, true), closeIcon: icon('close'), previousIcon: icon('previous'), nextIcon: icon('next'), studioWidgets: studioWidgets(), viewerTools: viewerTools(),
  };
  return shellTemplate.replace(/{{(\w+)}}/g, (_, key) => values[key] ?? '');
}

await rm(generated, { recursive: true, force: true });
for (const page of routes) {
  const file = resolve(generated, page.route.slice(1) + (page.route.endsWith('/') ? 'index.html' : '') || 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, layout(page));
}
const links = routes.filter(({ route }) => route !== '/404.html').map(({ route }) => `  <url><loc>${escape(origin + route)}</loc></url>`).join('\n');
export const sitemap = origin ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${links}\n</urlset>\n` : '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>\n';
export const robots = `User-agent: *\n${features.demoMode ? 'Disallow: /' : 'Allow: /'}\n${origin && !features.demoMode ? `Sitemap: ${origin}/sitemap.xml\n` : ''}`;
await writeFile(resolve(generated, 'sitemap.xml'), sitemap);
await writeFile(resolve(generated, 'robots.txt'), robots);
await writeFile(resolve(generated, 'routes.json'), JSON.stringify(routes.map((page) => page.route)));
console.log(`Generated ${routes.length} independent pages.`);
