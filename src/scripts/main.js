import { gsap } from 'gsap';
import { introduction, titleEntrance } from '../animations/introduction.js';
import { animateScenes } from '../animations/scroll-scenes.js';
import { navigation } from './navigation.js';
import { initUi } from './interactions.js';
import { booking } from './booking.js';
import { ambientVideo, mediaDialogs, soundController } from './media.js';

import { printDecks } from './print-deck.js';
import { createBoard, boardUi } from './studio-board.js';
import { studioAssistant } from './studio-assistant.js';
import { emailDraft } from './email-draft.js';

const settings = JSON.parse(document.querySelector('#site-settings').textContent);
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const isReduced = () => settings.motion.respectReducedMotion && motionPreference.matches;
let route;
const sound = soundController(settings);
const board = createBoard(settings.eventsBoard);
const savedPhotos = boardUi(board, settings);
studioAssistant(settings, isReduced);
mediaDialogs(settings, isReduced, sound, savedPhotos);

function cleanRoute() {
  route?.abort();
}
function initRoute(first) {
  route = new AbortController();
  const { signal } = route;
  const root = document.querySelector('[data-route-shell]');
  const main = root.querySelector('main');
  const reduced = isReduced();
  initUi(root, signal, reduced, settings);
  printDecks(root, settings.motion, reduced, signal);
  if (settings.features.eventsBoard) savedPhotos.init(root, signal, reduced);
  emailDraft(root, settings, board, signal);
  booking(root, settings, reduced, signal);
  ambientVideo(root, signal, reduced);
  sound?.update();
  const activate = () => {
    if (reduced || signal.aborted) return;
    const scope = gsap.context(() => titleEntrance(main, settings.motion), main);
    signal.addEventListener('abort', () => scope.revert(), { once: true });
    animateScenes(main, settings.motion, settings.features.pointerEffects, settings.features.customCursor, signal);
  };
  if (first || !settings.motion.firstVisitOnly) introduction(main, settings, reduced, activate);
  else activate();
}
navigation(settings, isReduced, cleanRoute, initRoute);
initRoute(true);
motionPreference.addEventListener('change', () => {
  document.querySelector('#intro[open]')?.close();
  cleanRoute();
  initRoute(false);
});
