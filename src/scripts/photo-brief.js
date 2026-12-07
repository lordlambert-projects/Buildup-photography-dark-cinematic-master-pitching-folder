export function collectPhotoReferences(records, findPhoto) {
  return records.map((entry) => ({ entry, item: findPhoto(entry.id) })).filter(({ item }) => item);
}

export function summarizePhotoReferences(references) {
  if (!references.length) return '';
  const collections = [...new Map(references.map(({ item }) => [item.collection.slug, item.collection])).values()];
  const collectionNames = collections.map((collection) => `${collection.title} (${collection.type})`);
  const featured = collectionNames.slice(0, 4);
  const remainder = collectionNames.length - featured.length;
  const highlights = references.slice(0, 3).map(({ entry, item }) => (entry.name || item.title).replace(/[.!?]+$/, ''));
  const notes = references.filter(({ entry }) => entry.note).slice(0, 3).map(({ entry }) => entry.note.trim().slice(0, 220));
  const list = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' });
  return [
    `I’ve saved ${references.length} photo ${references.length === 1 ? 'reference' : 'references'} from ${list.format(featured)}${remainder ? ` and ${remainder} other ${remainder === 1 ? 'collection' : 'collections'}` : ''}.`,
    `The frames I’d like to discuss include ${list.format(highlights.map((title) => `“${title}”`))}.`,
    ...(notes.length ? [`My notes: ${notes.map((note) => `“${note}”`).join(' ')}`] : []),
    'Could we discuss how to use these references for the light, framing and feel of my session?',
  ].join('\n\n');
}

export function photoReferenceLines(references, origin, includeNotes = true) {
  return references.flatMap(({ entry, item }) => [
    `${entry.name || item.title}: ${origin}${item.link}`,
    ...(includeNotes && entry.note ? [`Note: ${entry.note}`] : []),
  ]);
}
