export const categories = {
  weddings: 'Weddings', traditional: 'Traditional Weddings', engagements: 'Engagements',
  portraits: 'Portraits', events: 'Events', lifestyle: 'Lifestyle', destination: 'Destination',
};

const collection = (slug, title, category, cover, description, images) => ({
  slug, title, category, cover, description, images, enabled: true, demonstration: true,
});

// Set enabled to false on any collection. Keep published slugs and media keys stable for saved photos.
export const collections = [
  collection('the-wedding-story', 'The Wedding Story', 'weddings', 'wedding-day', 'Soft light, close gestures and room for the day to unfold. An illustrative edit of the small moments around a ceremony.', ['wedding-day', 'veil', 'veil-portrait', 'cambridge-stairs', 'cornfield', 'field', 'groom-dip', 'couple', 'reception', 'chiddingstone', 'rings', 'bouquet', 'woods-wedding', 'reception-table', 'banquet']),
  collection('between-two-souls', 'Between Two Souls', 'engagements', 'footbridge', 'An intimate visual reference for an engagement session, built around unhurried movement and natural light.', ['footbridge', 'forest', 'seaside-embrace', 'roses', 'desert', 'field', 'outdoors', 'woods-wedding', 'walk']),
  collection('moments-after-dark', 'Moments After Dark', 'events', 'wedding-dance', 'First dances, warm light and the energy that gathers once the formal part of the day gives way to the evening.', ['wedding-dance', 'ballroom-dance', 'reception-flowers', 'reception', 'table-setting', 'reception-table', 'reception-room', 'banquet', 'afterglow', 'dance', 'sunset', 'couple']),
  collection('somewhere-together', 'Somewhere Together', 'destination', 'farm-wedding', 'Open coastlines and long evening shadows frame an edit about distance, weather and being together somewhere unfamiliar.', ['farm-wedding', 'coast', 'seaside-embrace', 'desert', 'walk', 'cornfield', 'afterglow', 'chiddingstone', 'woods-wedding']),
  collection('intimate-portraits', 'Intimate Portraits', 'portraits', 'portrait-shadow', 'A portrait study in expression, silhouette and the warmth of a direct gaze.', ['portrait-shadow', 'leaves-portrait', 'veil-portrait', 'traditional-attire', 'lagos', 'light', 'veil', 'portrait31', 'portrait32', 'portrait-73', 'nigeria-136', 'dagomba']),
  collection('traditions-in-motion', 'Traditions in Motion', 'traditional', 'traditional-37', 'An editorial study of ceremonial attire, family rituals and the gestures that carry a celebration.', ['traditional-37', 'garden-wedding', 'yoruba-attire', 'ceremonial-walk', 'family-greeting', 'bride-carry', 'yoruba-dance', 'yoruba-veil', 'bride-dance', 'portraits', 'igbo', 'lagos', 'nigeria', 'rites', 'gold', 'friends', 'portrait31']),
  collection('on-location', 'On Location', 'lifestyle', 'bright-studio', 'A look behind the camera at the tools and decisions that shape documentary and lifestyle work.', ['bright-studio', 'studio', 'camera', 'lens', 'photographer', 'photographing', 'camera-equipment', 'camera-hand', 'kodak', 'camera-mono', 'converse-wedding', 'field']),
];

export const photoAlts = {
  cornfield: 'Newlyweds kiss in a field as warm sunlight falls behind them',
  forest: 'Groom kisses the bride on the forehead in a wooded clearing',
  desert: 'Bride and groom stand together in a desert landscape at sunset',
  coast: 'A wedding veil lifts in the wind on a beach in Vietnam',
  field: 'Bride looks back as the couple walks through tall grass',
  veil: 'A couple kisses beneath a translucent wedding veil in monochrome',
  portraits: 'A Nigerian wedding portrait featuring embellished green attire',
  portrait31: 'Couple poses together for a wedding portrait in Nigeria',
  portrait32: 'Formal wedding portrait of a couple in Nigeria',
  lagos: 'A Lagos bride in formal wedding attire',
  nigeria: 'Nigerian wedding couple at a decorated celebration',
  igbo: 'Photographic montage of an Igbo bride and groom in traditional wedding attire',
  rites: 'Bride takes part in a traditional Nigerian wedding rite',
  friends: 'A bride and friends at a traditional wedding celebration',
  gold: 'Nigerian bride photographed during a wedding celebration',
  studio: 'Videographers at work documenting a wedding',
  camera: 'A vintage camera on a black surface',
  lens: 'A close-up of a camera lens on textured fabric',
  rings: 'A close-up of wedding rings',
  bouquet: 'A bridal bouquet arranged for a wedding',
  photographer: 'A photographer looks through a camera lens outdoors',
  photographing: 'A photographer uses a long-lens camera',
  'camera-equipment': 'Camera bodies and lenses arranged together',
  reception: 'Bride and groom kiss after their first dance',
  roses: 'Couple embracing with a bouquet of pale roses',
  sunset: 'Wedding couple framed against a sunset',
  walk: 'Newlyweds walking together in sunset light',
  afterglow: 'Bride and groom together on a California beach at sunset',
  dance: 'Bride and groom dancing at their wedding',
  light: 'Bride looking away in soft evening light',
  chiddingstone: 'Wedding couple at Chiddingstone',
  dagomba: 'Dagomba bride and groom during a wedding',
  couple: 'Bride and groom at their wedding ceremony',
  signing: 'Bride and groom share a kiss',
  outdoors: 'Bride and groom kiss outdoors',
  archive: 'Archival photograph of a wedding ceremony',
  efik: 'An Efik couple poses during a traditional wedding celebration',
  kikuyu: 'Wedding guests and the bridal couple dance at a Kikuyu ceremony',
  aisle: 'A wedding procession walking down the aisle',
  ceremony: 'A still from a wedding ceremony',
  dancers: 'Performers dancing at a celebration',
  italian: 'A civil marriage ceremony in Italy',
};
