export const motion = {
  introDuration: 1.8, firstVisitOnly: true, transitionDuration: 0.82,
  cardRotation: 3.2, desktopStackSpacing: 25, mobileStackSpacing: 11,
  textRevealSpeed: 0.7, scrollIntensity: 1, pointerIntensity: 8, parallaxStrength: 0.045,
  filmStripStep: 0.72,
  galleryAutoplay: true, galleryIntervalMs: 5000,
  // The ring cycles through saved photographs while visible. Use 3000 or 5000 milliseconds.
  boardAutoplay: true, boardIntervalMs: 5000,
  // Most of a scene must enter view before its motion starts. Set railScrollVh to adjust travel.
  sceneVisibility: 0.9, railScrollVh: 1.42, railScrub: 0.38,
  respectReducedMotion: true, sound: { volume: 0.035 },
};

export const booking = {
  headline: 'Every great story starts somewhere.',
  steps: ['Experience', 'Event', 'Coverage', 'Contact', 'Review'],
  eventTypes: ['Wedding', 'Traditional wedding', 'Engagement', 'Portrait session', 'Private event', 'Commercial project', 'Other'],
  durations: ['Up to 4 hours', '4–8 hours', 'Full day', 'Multiple days', 'Let’s discuss'],
  contactMethods: ['Email', 'Phone'],
  packages: ['Essential', 'Signature', 'Cinematic'],
  budgets: [],
};
