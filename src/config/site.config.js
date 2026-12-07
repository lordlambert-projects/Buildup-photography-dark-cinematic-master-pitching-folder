export const brand = {
  name: 'BuildUp Photography',
  shortName: 'BuildUp',
  tagline: 'Photography • Cinema • Storytelling',
  logos: {
    horizontal: '/assets/branding/logo.svg',
    stacked: '/assets/branding/stacked.svg',
    monogram: '/assets/branding/monogram.svg',
    light: '/assets/branding/logo.svg',
    dark: '/assets/branding/logo-dark.svg',
  },
  colors: {
    background: '#090909', surface: '#181818', elevated: '#222220',
    text: '#F0EEE9', secondary: '#A5A29C', muted: '#888680',
    accent: '#B88A56', accentHover: '#D1A36C', border: '#34322F',
  },
  fonts: { heading: 'Space Grotesk', body: 'Manrope', editorial: 'Bodoni Moda' },
};

export const contact = {
  email: 'buildupstudioglobal@gmail.com',
  phone: '', whatsapp: '', address: '', mapUrl: '', serviceAreas: [],
  socials: { Instagram: 'https://www.instagram.com/buildup.global/' },
  formEndpoint: '',
};

// Set individual features to false to hide their UI and, where present, their routes.
export const features = {
  photography: true, films: true, journal: true, testimonials: true, team: false,
  packagePricing: false, booking: true, whatsapp: false, map: false, introduction: true,
  cardShuffling: true, cinematicGallery: true, pointerEffects: true, customCursor: false,
  studioAssistant: true, eventsBoard: true, studioPricing: true,
  serviceRail: true, boardOrbit: true, glossary: true, clientGalleries: false,
  optionalSound: false, cinemaMode: true, demoMode: true,
};

export const seo = {
  canonicalOrigin: '',
  description: 'A cinematic photography and film portfolio by BuildUp. Explore wedding stories, portraits, moving images and the experience behind each frame.',
  locale: 'en',
};

export const navigation = [
  ['Home', '/'], ['Photography', '/portfolio/', 'photography'], ['Films', '/films/', 'films'],
  ['Services', '/services/'], ['About', '/about/'], ['Experience', '/experience/'],
  ['Journal', '/journal/', 'journal'], ['Events Board', '/events-board/', 'eventsBoard'], ['Contact', '/contact/'],
];
