export const home = {
  title: ['Beyond the', 'Frame.'],
  description: 'Real moments. Timeless films. Stories that stay with you.',
  hero: 'cornfield',
  heroMobile: 'forest',
  heroPosition: 'center 49%',
  // A local media key in media.config.js. Leave blank to use the still poster alone.
  heroVideo: 'journey-hero',
  showreel: 'before-the-vows',
  expansion: 'footbridge',
  studio: 'studio',
  // The opening sequence and its frames are configured separately below.
  featuredCollections: ['the-wedding-story', 'between-two-souls', 'moments-after-dark', 'somewhere-together', 'intimate-portraits', 'traditions-in-motion'],
  final: 'desert',
  finalTitle: 'Let’s make something worth remembering.',
  introductionFrames: ['coast', 'cornfield', 'igbo'],
  contactSheet: ['the-wedding-story', 'between-two-souls', 'moments-after-dark', 'somewhere-together', 'intimate-portraits', 'traditions-in-motion'],
  // Turn off individual homepage sections here. Their own pages can remain available.
  sections: {
    perspective: true, portfolio: true, contactSheet: true, films: true,
    services: true, studio: true, experience: true, pricing: true, reviews: true,
    promotion: true, journal: true, faq: true, closing: true,
  },
  copy: {
    perspective: { label: 'The studio perspective', firstLine: 'Every frame has a', emphasis: 'story.', detail: 'What stays with us is a gesture, a glance, the way the light fell.' },
    portfolio: ['Photography portfolio', 'Selected work.', 'Weddings, portraits and the spaces in between.'],
    films: ['The screening room', 'Motion stories.', 'Short film excerpts and the movement that made each moment.'],
    services: ['Services', 'What we create.', 'Explore photography, films and studio sessions.'],
    studio: { label: 'Behind the lens', firstLine: 'Close to the', emphasis: 'moment.' },
    experience: ['The client experience', 'From moment to memory.', 'Six stages of working together, from the first conversation to the final collection.'],
    journal: ['Notes from the studio', 'The Journal.', 'Ideas for planning and making space for the story.'],
    faq: ['Before you inquire', 'Frequently asked questions.'],
  },
};

export const about = {
  title: 'The feeling in every frame.',
  description: 'BuildUp Photography is a demonstration studio built around a simple creative idea: give the real moment enough room to happen.',
  images: ['studio', 'camera'],
  principles: [
    ['Photography with a point of view', 'We look for shape, gesture and light. Quiet direction gives portraits room to breathe, while an unobtrusive approach makes space for spontaneous moments.'],
    ['Cinema with a sense of place', 'Movement, ambient detail and pacing help a film hold onto the way a space felt. A strong sequence begins with attention to what is already happening.'],
    ['An experience built around you', 'We begin with a conversation about the people, rituals and moments you want to keep. That conversation shapes the coverage and the final edit.'],
  ],
  // Add a short photographer or founder biography here.
  biography: '',
  // Set features.team to true to show real team members on About.
  // Example: { name: 'Full name', role: 'Lead photographer', bio: 'A short biography.', image: 'portrait-key' }
  team: [],
  // Add only real awards, publications or credentials. Each entry is a display string.
  achievements: [],
};

export const experience = [
  ['Tell us your story', 'Share the kind of gathering you are planning, the people involved and the moments that matter most.', 'forest'],
  ['Creative consultation', 'Talk through references, questions and priorities with the studio. Agree on the look and rhythm you want.', 'veil'],
  ['Planning the experience', 'Build a timeline with room for preparation, travel, portraits and the unexpected.', 'cambridge-stairs'],
  ['Photography and filming', 'Follow the day as it unfolds and make time for a few intentionally composed frames.', 'ballroom-dance'],
  ['Editing and production', 'Review the material, shape the visual sequence and balance the colour and pacing of the collection.', 'studio'],
  ['Delivery of the final collection', 'Receive the agreed gallery, film or printed pieces in the format discussed during planning.', 'desert'],
];

export const testimonials = [
  // Enable features.testimonials and home.sections.reviews to display approved reviews.
  // Example: { quote: 'Approved client quote goes here.', name: 'Client name', event: 'Wedding', image: 'optional-media-key' }
  // image and event are optional. Keep client permission for the name, quote and photograph.
];

export const faqs = [
  ['How do I start a photography booking?', 'Use the inquiry builder to share your date, location and the service you are considering. The studio can use those details to discuss availability and next steps.'],
  ['Can I request both photography and video?', 'When film coverage is offered, choose combined coverage in the inquiry builder. A consultation helps determine what the day needs.'],
  ['Where do you work?', 'Share your event location when you inquire so travel and venue access can be discussed.'],
  ['Can I request a custom package?', 'Yes. The quote can be tailored around timing, travel, deliverables and which parts of the day matter to you.'],
  ['Do you cover destination weddings?', 'Include the destination and a working schedule in your inquiry. Travel, permits and local logistics can then be discussed.'],
  ['How are galleries and films delivered?', 'Delivery format and turnaround depend on the agreed coverage and edit. Ask about both during the consultation.'],
  ['Can I ask about albums and prints?', 'Select Albums and Prints or mention the pieces you have in mind in your inquiry.'],
  ['Can we talk before choosing coverage?', 'Include your questions in an inquiry and say how you would prefer to be contacted.'],
];
