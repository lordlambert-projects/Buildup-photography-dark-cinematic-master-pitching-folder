// Edit the homepage feature below to show a seasonal offer, new service or booking invitation.
// Set href to a local route such as '/booking/' or an approved HTTPS destination.
// Keep end dates, availability language and price claims accurate for your studio.
export const promotion = {
  label: 'Studio invitation',
  title: 'Make time for the portrait.',
  description: 'Before the room fills and the day picks up, set aside a little time for photographs of just the two of you. Ask the studio how to fit a portrait session into your plans.',
  image: 'footbridge',
  action: 'Plan a session',
  href: '/inquiry/?service=engagement-sessions',
};

// Optional gallery-delivery page. Enable features.clientGalleries in site.config.js.
// Paste links from your own gallery provider. Only list links you have permission to share.
// Example: { label: 'Amara and Alex', description: 'June wedding', image: 'your-image', href: 'https://your-studio.example/gallery' }
export const clientGalleries = {
  title: 'Client galleries.',
  description: 'Find the private gallery shared with you by the studio.',
  entries: [],
};
