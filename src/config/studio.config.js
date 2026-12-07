export const assistant = {
  name: 'Frame Guide',
  subtitle: 'Photography & studio inquiries',
  greeting: 'Hi, I’m {assistant}, the studio guide for {studio}. I can help you find the right coverage, explore a collection, or trace a photo back to its story.',
  prompts: ['What do you offer?', 'Wedding photography', 'How much does it cost?'],
  thinkingMs: 340,
  typingMs: 180, // Brief delay before the first words appear.
  charactersPerSecond: 155,
  maxTypingMs: 4800,
};

export const eventsBoard = {
  storageKey: 'buildup.events-board.v1',
  maximumPhotos: 100,
  // Keep the storage key unchanged to keep saves from earlier template releases.
  maxEmailReferences: 8,
  title: 'Your Events Board.',
  description: 'Keep the frames you love together. Add a name or notes as you plan your own shoot.',
};

export const pricing = {
  title: 'Coverage & pricing.',
  description: 'Tell us what you’re planning and we’ll put together a quote around the date, location and coverage.',
  packages: [
    // Set a display price such as '₦200,000' or leave blank for a custom quote.
    { title: 'Portrait session', service: 'portrait-photography', price: '', image: 'leaves-portrait', description: 'For individual portraits, couples and smaller sessions.', includes: ['Creative planning', 'A guided portrait session', 'Edited photographs'] },
    { title: 'Wedding photography', service: 'wedding-photography', price: '', image: 'woods-wedding', description: 'From the quiet hours before the ceremony to the celebration that follows.', includes: ['Timeline consultation', 'Ceremony and reception coverage', 'Private edited gallery'] },
    { title: 'Wedding cinema', service: 'wedding-cinematography', price: '', image: 'reception-flowers', description: 'For couples who want to keep the movement and atmosphere of the day.', includes: ['Creative consultation', 'Event coverage', 'An edited highlight film'] },
  ],
};

export const reviews = {
  title: 'Client reviews.',
  empty: 'We’ll share client reviews here as they become available.',
  invitation: 'Worked with the studio? Tell us about your experience.',
};
