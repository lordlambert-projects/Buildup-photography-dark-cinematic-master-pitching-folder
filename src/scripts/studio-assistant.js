const getCatalog = () => import('./studio-catalog.js');
const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function addLink(parent, link) {
  const anchor = document.createElement('a');
  anchor.textContent = link.text;
  anchor.href = link.href;
  parent.append(anchor);
}

export function studioAssistant(settings, isReduced) {
  const chat = document.querySelector('#studio-chat');
  if (!chat) return;
  const form = chat.querySelector('[data-chat-form]');
  const input = form.elements.question;
  const sendButton = form.querySelector('button[type="submit"]');
  const attachmentArea = form.querySelector('[data-chat-attachment]');
  const log = chat.querySelector('[data-chat-log]');
  const scroller = chat.querySelector('[data-chat-scroll]');
  const status = chat.querySelector('[data-assistant-status]');
  const prompts = [...chat.querySelectorAll('[data-ask-prompt]')];
  const { assistant, brandName } = settings;
  let context = {};
  let returnFocus;
  let replyRevision = 0;
  let photoRevision = 0;
  let currentAttachment;
  let loadingPhoto = false;
  let busy = false;

  const scrollToLatest = () => { scroller.scrollTop = scroller.scrollHeight; };
  const isNearLatest = () => scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop < 70;

  function controls() {
    sendButton.disabled = busy || loadingPhoto;
    for (const prompt of prompts) prompt.disabled = busy || loadingPhoto;
  }

  function phase(value) {
    chat.dataset.phase = value;
    status.textContent = value === 'thinking' ? 'Thinking…' : value === 'typing' ? 'Typing…' : `Studio guide · ${brandName}`;
    busy = value !== 'idle';
    controls();
  }

  function clearAttachment() {
    photoRevision++;
    loadingPhoto = false;
    currentAttachment = null;
    input.required = true;
    input.placeholder = 'Ask about the studio';
    attachmentArea.hidden = true;
    attachmentArea.querySelector('img').removeAttribute('src');
    controls();
  }

  function append({ paragraphs = [], links = [], visitor = false, attachment, termParts }) {
    const message = document.createElement('div');
    message.className = visitor ? 'studio-message studio-message--visitor' : 'studio-message';
    if (attachment) {
      const figure = document.createElement('figure');
      figure.className = 'studio-message__photo';
      const image = document.createElement('img');
      image.src = attachment.thumbnail;
      image.alt = attachment.title;
      const caption = document.createElement('figcaption');
      caption.textContent = attachment.collection.title;
      figure.append(image, caption);
      message.append(figure);
    }
    const linked = new Set();
    for (const line of paragraphs) {
      const p = document.createElement('p');
      const parts = termParts ? termParts(line, linked) : [{ text: line }];
      for (const part of parts) {
        if (part.href) addLink(p, part);
        else p.append(part.text);
      }
      message.append(p);
    }
    if (links.length) {
      const actions = document.createElement('div');
      actions.className = 'studio-message__actions';
      for (const link of links) addLink(actions, link);
      message.append(actions);
    }
    const scroll = visitor || isNearLatest();
    log.append(message);
    if (log.children.length > 60) log.firstElementChild.remove();
    if (scroll) scrollToLatest();
  }

  function revealText(reply, id) {
    if (isReduced()) return Promise.resolve();
    const preview = document.createElement('div');
    preview.className = 'studio-message studio-message--typing';
    preview.setAttribute('aria-hidden', 'true');
    const nodes = reply.paragraphs.map(() => document.createElement('p'));
    preview.append(...nodes);
    const scroll = isNearLatest();
    log.append(preview);
    if (scroll) scrollToLatest();
    const length = reply.paragraphs.reduce((sum, line) => sum + line.length, 0);
    const duration = Math.min(assistant.maxTypingMs, length * 1000 / assistant.charactersPerSecond);
    const started = performance.now();

    return new Promise((resolve) => {
      function frame(now) {
        const ratio = Math.min(1, (now - started) / Math.max(1, duration));
        if (id !== replyRevision || ratio === 1 || isReduced()) {
          const atEnd = isNearLatest();
          preview.remove();
          if (atEnd) scrollToLatest();
          resolve();
          return;
        }
        const shouldScroll = isNearLatest();
        let remaining = Math.max(1, Math.floor(length * ratio));
        reply.paragraphs.forEach((line, i) => {
          const count = Math.max(0, Math.min(remaining, line.length));
          if (nodes[i].textContent.length !== count) nodes[i].textContent = line.slice(0, count);
          nodes[i].hidden = count === 0;
          remaining -= line.length;
        });
        if (shouldScroll) scrollToLatest();
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  async function respond(getReply) {
    const id = ++replyRevision;
    phase('thinking');
    try {
      const [catalog] = await Promise.all([getCatalog(), wait(assistant.thinkingMs)]);
      if (id !== replyRevision) return;
      const reply = getReply(catalog);
      phase('typing');
      await wait(assistant.typingMs);
      if (id !== replyRevision) return;
      await revealText(reply, id);
      if (id !== replyRevision) return;
      context = { ...context, ...reply.context };
      append({ ...reply, termParts: catalog.glossaryParts });
    } catch {
      if (id === replyRevision) append({ paragraphs: ['The studio guide couldn’t load its catalog. You can still prepare an email for the studio.'], links: [{ href: '/inquiry/', text: 'Prepare an email' }] });
    } finally {
      if (id === replyRevision) phase('idle');
    }
  }

  async function attach(photoId) {
    clearAttachment();
    const id = photoRevision;
    loadingPhoto = true;
    controls();
    try {
      const catalog = await getCatalog();
      if (id !== photoRevision) return;
      const photo = catalog.findPhoto(photoId);
      if (!photo) {
        append({ paragraphs: ['This photograph is no longer in the current studio catalog.'] });
        return;
      }
      currentAttachment = photo;
      const image = attachmentArea.querySelector('img');
      image.src = photo.thumbnail;
      image.alt = photo.title;
      attachmentArea.querySelector('[data-attachment-name]').textContent = photo.title;
      attachmentArea.hidden = false;
      input.required = false;
      input.placeholder = 'Ask a question about this photo';
      if (matchMedia('(pointer: fine)').matches && chat.open) input.focus({ preventScroll: true });
    } catch {
      if (id === photoRevision) append({ paragraphs: ['The photograph couldn’t load. You can still type a question.'] });
    } finally {
      if (id === photoRevision) {
        loadingPhoto = false;
        controls();
      }
    }
  }

  function open({ trigger, photoId, collection }) {
    returnFocus = trigger;
    const openDialog = trigger?.closest('dialog[open]');
    if (openDialog && openDialog !== chat && openDialog.id !== 'lightbox-dialog') openDialog.close();
    if (!chat.open) chat.showModal();
    if (!log.children.length) append({ paragraphs: [assistant.greeting.replaceAll('{assistant}', assistant.name).replaceAll('{studio}', brandName)] });
    if (photoId) void attach(photoId);
    else if (collection) {
      clearAttachment();
      context = { collection };
      void respond((catalog) => {
        const item = catalog.findCollection(collection);
        return item ? catalog.describeCollection(item) : catalog.answerStudio('Show me photography', {}, brandName);
      });
    }
    scrollToLatest();
  }

  function send(text) {
    if ((!text && !currentAttachment) || busy || loadingPhoto) return;
    const photo = currentAttachment;
    append({ paragraphs: text ? [text] : [], attachment: photo, visitor: true });
    input.value = '';
    clearAttachment();
    void respond((catalog) => catalog.answerStudio(text, context, brandName, photo?.id));
  }

  chat.querySelector('[data-chat-close]').addEventListener('click', () => chat.close());
  attachmentArea.querySelector('[data-clear-attachment]').addEventListener('click', () => {
    clearAttachment();
    input.focus({ preventScroll: true });
  });
  chat.addEventListener('click', (event) => {
    if (event.target === chat) chat.close();
    if (event.target.closest('a[href]')) {
      returnFocus = null;
      chat.close();
      document.querySelector('#lightbox-dialog[open]')?.close();
    }
  });
  chat.addEventListener('close', () => {
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    else if (document.querySelector('#lightbox-dialog[open]')) document.querySelector('#lightbox-dialog [data-close]').focus({ preventScroll: true });
  });
  document.addEventListener('studio-ask', (event) => open(event.detail));
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-studio-ask]');
    if (trigger) open({ trigger, collection: trigger.dataset.askCollection });
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    send(input.value.trim());
  });
  for (const prompt of prompts) prompt.addEventListener('click', () => send(prompt.textContent.trim()));
  phase('idle');
}
