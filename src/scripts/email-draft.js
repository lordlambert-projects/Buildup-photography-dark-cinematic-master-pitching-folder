import { collectPhotoReferences, photoReferenceLines, summarizePhotoReferences } from './photo-brief.js';

export function emailDraft(root, settings, board, signal) {
  const form = root.querySelector('[data-email-draft]');
  if (!form) return;
  const params = new URLSearchParams(location.search);
  const review = params.get('topic') === 'review';
  const service = params.get('service');
  const photo = params.get('photo');
  const includeBoard = params.get('board') === '1';
  const status = form.querySelector('[data-email-status]');
  const references = form.querySelector('[data-email-photos]');
  const referenceList = references.querySelector('[data-email-reference-list]');
  const useSummary = references.querySelector('[data-email-summary]');
  const select = form.elements.service;
  const message = form.elements.message;
  let photos = [];
  let summary = '';
  let loading = Boolean(photo || includeBoard);
  if ([...select.options].some((item) => item.value === service)) select.value = service;
  if (review) message.placeholder = 'Tell us about your session or event and what stood out.';

  function applySummary() {
    if (!summary) return;
    const existing = message.value.trim();
    if (!existing) message.value = summary;
    else if (!existing.includes(summary)) message.value = `${existing}\n\n${summary}`.slice(0, message.maxLength);
    message.focus({ preventScroll: true });
  }

  if (loading) {
    void import('./studio-catalog.js').then(({ findPhoto }) => {
      if (signal.aborted) return;
      const records = photo ? [{ id: photo, name: '', note: '' }] : board.all();
      const allPhotos = collectPhotoReferences(records, findPhoto);
      const limit = settings.eventsBoard.maxEmailReferences;
      photos = allPhotos.slice(0, limit);
      if (!photos.length) return;
      summary = summarizePhotoReferences(allPhotos).slice(0, message.maxLength);
      if (!message.value.trim()) message.value = summary;
      const title = document.createElement('p');
      const shortened = photos.length < allPhotos.length;
      title.textContent = includeBoard
        ? `${allPhotos.length} saved ${allPhotos.length === 1 ? 'photo' : 'photos'} summarized${shortened ? ` · ${photos.length} recent links in email` : ''}`
        : 'Photograph reference';
      const list = document.createElement('ul');
      for (const { entry, item } of photos) {
        const row = document.createElement('li');
        const link = document.createElement('a');
        link.href = item.link;
        link.textContent = entry.name || item.title;
        row.append(link);
        list.append(row);
      }
      referenceList.replaceChildren(title, list);
      useSummary.hidden = false;
      references.hidden = false;
    }).catch(() => {
      if (!signal.aborted) status.textContent = 'The photo references couldn’t load. You can still prepare your draft.';
    }).finally(() => { loading = false; });
  }

  function getDraft() {
    const data = new FormData(form);
    const coverage = select.value ? select.selectedOptions[0]?.textContent : '';
    const name = data.get('name').trim();
    const note = message.value.trim();
    const subject = review ? `Client feedback for ${settings.brandName}` : `${coverage || 'Photography'} inquiry for ${settings.brandName}`;
    const lines = [
      `Hello ${settings.brandName},`, '',
      ...[coverage && `Coverage: ${coverage}`, data.get('date') && `Date: ${data.get('date')}`, data.get('location').trim() && `Location: ${data.get('location').trim()}`].filter(Boolean),
      note, '',
      ...photoReferenceLines(photos, location.origin, !note.includes(summary) || !summary),
      '', `From ${name}`,
    ];
    return { subject, body: lines.join('\n') };
  }

  function ready() {
    if (!loading) return true;
    status.textContent = 'Preparing your saved photo references…';
    return false;
  }

  useSummary.addEventListener('click', applySummary, { signal });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!ready()) return;
    if (![form.elements.name, message].every((field) => field.value.trim())) {
      status.textContent = 'Enter your name and a message.';
      return;
    }
    const { subject, body } = getDraft();
    const link = document.createElement('a');
    link.href = `mailto:${settings.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    link.textContent = 'Open in your email app';
    link.target = '_blank';
    link.rel = 'noopener';
    link.className = 'text-link';
    status.replaceChildren('Your draft is ready. ', link);
  }, { signal });

  form.querySelector('[data-email-copy]').addEventListener('click', async () => {
    if (!ready()) return;
    const { subject, body } = getDraft();
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${body}`);
      status.textContent = 'Message copied.';
    } catch {
      status.textContent = 'Copy is unavailable here. You can open the draft in your email app.';
    }
  }, { signal });
}
