'use strict';
const GTGTA_MEDIA_CDN = {"origin": "https://media.grandtheftgta.com", "revision": "5a9f322f23f13cb5", "sources": {"downloading-2160.mp4": "/video/f7f1a6ee7067755f/downloading-2160.mp4", "downloading-720.mp4": "/video/a317a0825c534e78/downloading-720.mp4", "downloading-portrait-1280.mp4": "/video/76450b516bd25573/downloading-portrait-1280.mp4", "downloading-portrait-1920.mp4": "/video/361b39cb862f23d7/downloading-portrait-1920.mp4", "downloading.mp4": "/video/f3fc1c95fa3ee381/downloading.mp4", "opening-1440.mp4": "/video/11f96d401fa291d3/opening-1440.mp4", "opening-2160.mp4": "/video/2811a11ca0d758f3/opening-2160.mp4", "opening-720.mp4": "/video/d776c9efb94adcc6/opening-720.mp4", "opening.mp4": "/video/460f0469cc6221c3/opening.mp4", "studio-2160.mp4": "/video/0c7fa613c2f09ae9/studio-2160.mp4", "studio-720.mp4": "/video/e72d46765bb7b65c/studio-720.mp4", "studio.mp4": "/video/4966028110444ecd/studio.mp4", "title-2160.mp4": "/video/bc86cf668a79081a/title-2160.mp4", "title-720.mp4": "/video/13b2d4e3a8b8c00a/title-720.mp4", "title.mp4": "/video/d5d0fc2ec4a5fd7e/title.mp4", "wasted-720.mp4": "/video/ef6e9dc6366df723/wasted-720.mp4", "wasted.mp4": "/video/8ed2e60f163edbe8/wasted.mp4"}};

const byId = id => document.getElementById(id);
const frame = byId('frame');
const stage = byId('stage');
const film = byId('film');
const downloadArt = byId('download-art');
const downloadHud = byId('loading-hud');
const loadingScreen = byId('loading');
const portraitDevice = matchMedia('(orientation: portrait) and (pointer: coarse)');
const rotateScreen = byId('rotate-screen');
const fullscreenTools = byId('fullscreen-tools');
const fullscreenToggle = byId('fullscreen-toggle');
const fullscreenHelp = byId('fullscreen-help');
const cover = byId('cover');
const titleMovie = byId('title-motion');
const titlePrompt = cover.querySelector('.launch-strip');
const reducedMotion = matchMedia('(prefers-reduced-motion:reduce)');
const menu = byId('menu');
const cinemaFooter = byId('cinema-footer');
const transport = byId('transport');
const steps = ['navigation', 'type', 'subtitles', 'brightness', 'finish', 'legal', 'terms'];
const options = {
  navigation: {
    title: 'Navigation Experience',
    items: ['Minimap (Dynamic)', 'Minimap & Compass (Dynamic)', 'Minimap Always On'],
    help: ['Minimap displays dynamically or on demand.', 'Compass and minimap display dynamically or on demand.', 'Minimap remains visible at all times.']
  },
  type: {
    title: 'UI Text Size', items: ['Small (Default)', 'Medium', 'Large', 'Largest'],
    help: ['Text and icons are balanced in size.', 'Text and icons are medium in size.', 'Some text is larger in size.', 'Some text is shown at its largest size.']
  },
  subtitles: {
    title: 'Subtitles', items: ['Off', 'Small (Default)', 'Medium', 'Large'],
    help: Array(4).fill('More options available in the Settings menu.')
  }
};
const defaults = { navigation: 0, type: 0, subtitles: 1, brightness: 15 };
// Pixel sizes on the 1920 × 1080 stage, used by the subtitle size preview.
const subtitleSizes = [23.5, 22.5, 32.5, 52];
const prefs = { ...defaults };
const storageKey = 'grand-theft-gta.settings.v1';
let remember = false;
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && typeof saved === 'object') {
    for (const key of Object.keys(defaults)) {
      const max = key === 'brightness' ? 30 : options[key].items.length - 1;
      if (Number.isInteger(saved[key]) && saved[key] >= 0 && saved[key] <= max) prefs[key] = saved[key];
    }
    advancedSettings.read(saved.advanced);
    remember = true;
  }
} catch { /* Storage can be unavailable in a private browsing session. */ }

const legalRows = ['Copyright', 'Photosensitivity Health Warning', 'Next'];
const termsRows = ['Privacy Policy', 'Terms of Use', 'Confirm'];
const legalCopy = [
  'The Grand Theft Auto names and logos, characters, artwork and game footage are the property of Rockstar Games, Take-Two Interactive Software, Inc., or their respective licensors. All rights reserved.\n\nGrand Theft GTA is an independent browser port. It is unaffiliated with Rockstar Games and Take-Two Interactive.',
  'IMPORTANT HEALTH WARNING: READ BEFORE PLAYING\n\nA very small percentage of individuals may experience epileptic seizures when exposed to certain light patterns or flashing lights, including some of the visual effects that appear in certain video games. Symptoms may even be experienced by individuals with no history of epilepsy or photosensitivity.\n\nIf you or anyone in your family have an epileptic or photosensitivity condition, please consult your physician before playing.\n\nIf you experience any of the following symptoms while playing, immediately discontinue use and consult your physician before resuming play: dizziness, altered vision, eye or muscle twitches, loss of awareness, disorientation, any involuntary movement, or convulsions.',
  'Continue to the next screen.'
];
const termsCopy = [
  `<p>Last updated November 28, 2026</p>
   <p>This policy describes how Grand Theft GTA handles information when you use this site. Your browser stores your preferred input method and any custom key bindings on this device.</p>
   <p>Each visit receives a new random identifier. The site uses it to count page loads and to recognize repeated requests from the same visit.</p>
   <p>Cloudflare delivers the site and its media. Your browser may cache these files for playback.</p>`,
  `<p>Grand Theft GTA is an independent browser port. The Grand Theft Auto VI artwork, characters, logos and game footage shown here belong to Rockstar Games, Take-Two Interactive Software, Inc., or their respective licensors. All other trademarks and media belong to their respective owners.</p>
   <p>The browser version may contain bugs. By selecting Confirm, you certify that you lawfully own a copy of Grand Theft Auto VI and agree to these Terms of Use.</p>`,
  '<p>Confirm your selections to begin.</p>'
];
const scenes = { studio: 'studio', prologue: 'opening', presents: 'opening', end: 'wasted' };
const standardWidths = [1280, 1920, 3840];
const openingWidths = [1280, 1920, 2560, 3840];
const widthSuffix = {1280:'-720', 1920:'', 2560:'-1440', 3840:'-2160'};
const maxPlayableWidth = {studio:3840, title:3840, downloading:3840, opening:3840, wasted:1920};
const clipVersions = {opening:'?cut=37-source', wasted:'?cut=hold-title'};
const videoCdn = typeof GTGTA_MEDIA_CDN === 'object' ? GTGTA_MEDIA_CDN : null;
function mediaPath(clip,width) {
  const name = clip + widthSuffix[width] + '.mp4';
  return videoCdn ? videoCdn.origin + videoCdn.sources[name] : 'assets/' + name + (clipVersions[clip] || '');
}
function rendition(clip) {
  const isDownload = clip === 'downloading';
  const box = (isDownload ? loadingScreen : frame).getBoundingClientRect();
  const density = window.devicePixelRatio || 1;
  const pixels = Math.round(Math.max(box.width, box.height * 16 / 9) * density);
  const widths = clip === 'opening' ? openingWidths : standardWidths;
  const ideal = widths.find(width => width >= pixels) || 3840;
  const width = navigator.connection?.saveData ? 1280 : Math.min(ideal, maxPlayableWidth[clip]);
  return mediaPath(clip,width);
}
function lowerRendition(video, clip) {
  const widths = clip === 'opening' ? openingWidths : standardWidths;
  const file = video.getAttribute('src');
  const current = widths.findIndex(width => file === mediaPath(clip,width));
  if (current < 1) return false;
  maxPlayableWidth[clip] = widths[current - 1];
  return true;
}
// In each opening video the song starts at 0:37. The picture dissolves from 0:37.8 to 0:39.
const revealTime = 37;
const openingPictureEnd = 39;
// [elapsed seconds, completed percent]. Different-sized packs create short
// verification holds between the longer runs of streaming data.
const downloadMilestones = [
  [0, 0], [3.4, 1], [7, 3], [10.5, 6], [13.3, 12], [15.8, 13],
  [19, 18], [22.3, 26], [24.8, 27], [29, 36], [32, 45], [34.6, 46],
  [39, 59], [42, 69], [44.4, 70], [49.2, 81], [52.1, 90], [55, 94],
  [57.3, 95], [59.1, 99], [60, 100]
];
const downloadPercentAt = [0];
for (let i = 1; i < downloadMilestones.length; i++) {
  const [start, previous] = downloadMilestones[i - 1];
  const [end, target] = downloadMilestones[i];
  for (let percent = previous + 1; percent <= target; percent++) {
    const fraction = (percent - previous) / (target - previous);
    downloadPercentAt.push(1000 * (start + fraction * (end - start)));
  }
}
// Simulated download order. The asset types are documented for GTA V.
const downloadAssets = [
  'Compiled world shaders (.fxc)',
  'Street collision bounds (.ybn)',
  'Vehicle physics fragments (.yft)',
  'Engine audio wave packs (.awc)',
  'Footstep and impact sounds (.awc)',
  'Downtown map placements (.ymap)',
  'Building models and LODs (.ydr)',
  'Road texture dictionaries (.ytd)',
  'Vehicle handling data (handling.meta)',
  'Traffic paths (.ynd)',
  'Pedestrian navigation meshes (.ynv)',
  'Pedestrian animation clips (.ycd)',
  'Interior ambience wave packs (.awc)',
  'Dialogue wave packs (.awc)',
  'Distant skyline models (.ydr)'
];
const readyToStartPercent = 36;
let loadingStartedAt = 0;
let loadingTimer;
let tickLoading;
let rotatedAt = 0;
let resumeFilmOnRotate = false;
let downloadReady = false;
let scene = 'boot';
let step = 0;
let activeRow = 0;
const warningDuration = 5000;
let warningRead = false;
let warningDeadline = 0, warningTimer;
let privacyRead = false;
let termsAccepted = false;
let pressPending = false;
let heldPrompt = null;
let sound = false;
let soundChosen = false;
let titleSettled = false;
let interrupted = false;
let generation = 0;
let toastTimer;

const padHints = { A: '×', B: '○', X: '□', Y: '△' };
const padShapes = { '×':'cross', '○':'circle', '□':'square', '△':'triangle', '≡':'options', '▱':'touchpad' };
const directions = ['↑','→','↓','←'];
function dpad(active) {
  return '<i class="dpad" aria-hidden="true">' + directions.map((key, i) =>
    '<b class="lobe lobe-' + i + (active.includes(key) ? ' lit' : '') + '"></b>').join('') + '</i>';
}
function padIcon(pad) {
  const symbol = padHints[pad] || pad;
  if (directions.includes(symbol)) return dpad(symbol);
  const shape = padShapes[symbol] || (/^[LR][12]$/.test(symbol) ? 'shoulder' : 'stick');
  let content = '';
  if (['cross','circle','square','triangle'].includes(shape)) {
    content = '<svg class="ps-symbol" viewBox="0 0 24 24" focusable="false"><use href="#ps-' + shape + '"/></svg>';
  } else if (shape === 'shoulder' || shape === 'stick') {
    content = '<span>' + symbol + '</span>';
  }
  const trigger = shape === 'shoulder' && symbol.endsWith('2') ? ' pad-trigger' : '';
  return '<i class="key pad-key pad-' + shape + trigger + '" aria-hidden="true">' + content + '</i>';
}
function keyboardHint(action) {
  return '<kbd class="pc-key" data-key-hint="' + action + '" aria-hidden="true"><span>' + keyboardBindings.hint(action) + '</span></kbd>';
}
function syncKeyboardHints() {
  for (const el of document.querySelectorAll('[data-key-hint]')) el.firstElementChild.textContent = keyboardBindings.hint(el.dataset.keyHint);
}
document.addEventListener('keyboardbindingschange',syncKeyboardHints);
syncKeyboardHints();
function keycap(action, pad) {
  return keyboardHint(action) + padIcon(pad);
}
function prompt(action, label, key) {
  const icon = keycap(action, key);
  const hint = action === 'restoreTab' ? '<span class="control-backplate">' + icon + '</span>' : icon;
  return '<button class="prompt" data-action="' + action + '"><span class="button-label">' + label +
    '</span>' + hint + '</button>';
}
function adjustHint(subject) {
  return '<span class="brightness-adjust"><span class="button-label">Adjust</span><span class="direction-pair">' +
    dpad('←→') + ['decrease','increase'].map(action => '<button data-action="' + action + '" aria-label="' +
      action[0].toUpperCase() + action.slice(1) + ' ' + subject + '">' + keyboardHint(action) + '</button>').join('') +
    '</span></span>';
}
function arrow(action, previous = false) {
  return '<button class="arrow ' + (previous ? 'prev' : '') + '" data-action="' + action +
    '" aria-label="' + (previous ? 'Previous' : 'Next') + ' option"><b aria-hidden="true"></b></button>';
}
function announce(message) {
  byId('status').textContent = message;
  advancedSettings.narrate(message);
}
function notify(message) {
  const toast = byId('toast');
  toast.textContent = message;
  toast.hidden = false;
  announce(message);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2300);
}
function syncOpeningCorner(time) {
  frame.classList.toggle('cover-opening-corner', scenes[scene] === 'opening' && time < openingPictureEnd);
}
function showScene(name, mediaTime = film.currentTime) {
  if (scene === 'loading' && name !== 'loading') downloadArt.pause();
  if (scene === 'cover' && name !== 'cover') titleMovie.pause();
  scene = name;
  syncOpeningCorner(mediaTime);
  byId('touch-pad').hidden = true;
  syncFullscreenControl();
  if (name === 'presents' || name === 'end') visitCounter.show();
  else visitCounter.hide();
  loadingScreen.hidden = downloadHud.hidden = name !== 'loading';
  cover.hidden = name !== 'cover';
  menu.hidden = name !== 'setup' && name !== 'settings';
  film.classList.toggle('opening-film', scenes[name] === 'opening');
  film.classList.toggle('ending', name === 'end');
  film.hidden = !scenes[name];
  transport.hidden = true;
  interrupted = false;
  renderTransport();
}
function visibleTitle() {
  return scene === 'setup' ? (options[steps[step]]?.title || ({ brightness: 'Brightness', finish: 'Finish setup?', legal: 'Legal Notices', terms: 'Terms & Policies' })[steps[step]]) : '';
}
function applyPrefs() {
  menuAudio.syncVolume();
  frame.style.setProperty('--text', [1, 7 / 6, 4 / 3, 5 / 3][prefs.type]);
  frame.style.setProperty('--luma', .82 + .012 * prefs.brightness);
  stage.style.setProperty('--caption-size', subtitleSizes[prefs.subtitles] + 'px');
}
function optionScreen(key) {
  const data = options[key];
  const value = prefs[key];
  const minimap = key === 'navigation' ? '<div class="minimap"><span class="map-pin">▲</span></div>' : '';
  const compass = key === 'navigation' && value === 1 ?
    '<div class="compass" aria-hidden="true"><i class="compass-rail"></i><i class="compass-heading"></i>' +
    '<span class="compass-south">S</span><span class="compass-west">W</span></div>' : '';
  return compass + '<h1 class="title">' + data.title + '</h1><div class="choices">' + arrow('decrease', true) +
    '<span class="choice-value">' + data.items[value] + '</span>' + arrow('increase') + '</div>' +
    '<div class="dots">' + data.items.map((item, i) =>
      '<button class="dot" data-option="' + i + '" aria-label="' + item + '" aria-pressed="' + (value === i) + '"></button>'
    ).join('') + '</div>' + minimap + '<p class="help">' + data.help[value] + '</p>';
}
function brightnessScreen() {
  return '<img class="calibration" alt="Rockstar Games brightness calibration symbol" draggable="false" src="assets/calibration.svg">' +
    '<section class="brightness-box"><h1 class="small-title">Brightness</h1><div class="range-panel">' +
    '<label for="brightness" class="range-caption">Brightness Level <output id="level">' + prefs.brightness + '</output></label>' +
    '<input id="brightness" type="range" min="0" max="30" value="' + prefs.brightness + '"></div>' +
    '<p>Adjust the value until the symbol is barely visible.</p></section>';
}
function syncBrightness() {
  const range = byId('brightness');
  if (!range) return;
  range.value = prefs.brightness;
  range.style.setProperty('--fill', (prefs.brightness / 30 * 100) + '%');
  byId('level').value = prefs.brightness;
  menu.querySelector('[data-action="reset"],[data-action="restoreSetting"]').disabled = prefs.brightness === defaults.brightness;
  menu.querySelector('.calibration').style.filter = 'brightness(' + (2 ** ((prefs.brightness - 15) / 4)) + ')';
}
function finishScreen() {
  const navigation = controllerInput.method === 'controller' ? 'the D-pad to navigate and the bottom face button to select' :
    keyboardBindings.hint('previousRow') + ' and ' + keyboardBindings.hint('nextRow') + ' to navigate and ' + keyboardBindings.hint('continue') + ' to select';
  return '<div class="finish-copy"><h1>FINISH SETUP?</h1>' +
    '<p>The <strong>controls</strong> for this browser port use ' + navigation + '.</p>' +
    '<p>The UI and subtitles are <strong>customizable</strong> to suit your preferences.</p>' +
    '<p>Explore <button class="inline-settings" type="button" data-action="settings">settings <span class="inline-hint">' + keycap('settings','≡') +
    '</span></button> before you begin, or <span class="prompt-phrase">press <span class="inline-hint">' + keycap('continue','A') + '</span></span> to continue.</p></div>';
}
function rowDisabled(index) {
  if (steps[step] === 'legal') {
    if (index === 2) return !warningRead;
    return !!warningDeadline && index !== 1;
  }
  return steps[step] === 'terms' && index === 2 && !(privacyRead && termsAccepted);
}
function row(index, label, next = false, checked) {
  return '<button class="' + (next ? 'next-row' : 'control-row') + (activeRow === index ? ' is-active' : '') +
    '" data-row="' + index + '" aria-controls="read-panel"' + (rowDisabled(index) ? ' disabled' : '') +
    (activeRow === index ? ' aria-current="true"' : '') +
    (checked === undefined ? '' : ' aria-pressed="' + checked + '"') + '>' +
    (checked === undefined ? '' : '<span aria-hidden="true" class="checkbox' + (checked ? ' checked' : '') + '"></span>') +
    (steps[step] === 'legal' && index === 0 ? '<i class="notice-lock" aria-hidden="true"></i>' : '') +
    '<span class="row-label">' + label + '</span></button>';
}
function noticeScreen(isTerms) {
  const labels = isTerms ? termsRows : legalRows;
  const list = isTerms ? '<h2 class="section-title">Privacy policy</h2>' +
    row(0, 'I acknowledge that I have read and understand the Privacy Policy.', false, privacyRead) +
    '<h2 class="section-title">Terms of use</h2>' + row(1, 'I have read and agree to the Terms of Use.', false, termsAccepted) :
    row(0, labels[0]) + row(1, labels[1]);
  const copy = isTerms ? termsCopy[activeRow] : legalCopy[activeRow].split('\n\n').map(paragraph => '<p>' + paragraph + '</p>').join('');
  return '<h1 class="legal-heading">' + visibleTitle() + '</h1><div class="left-list">' + list + row(2, labels[2], true) +
    '</div><section class="reading" id="read-panel"><scroll-fade-content><h2 class="small-title">' + labels[activeRow] + '</h2>' +
    copy + '</scroll-fade-content></section>';
}
function actionBar(key) {
  const notice = key === 'legal' || key === 'terms';
  const scroll = notice ? '<span class="prompt notice-scroll"><span class="button-label">Scroll</span><span class="sr-only"> with the right stick</span>' + padIcon('R') + '</span>' : '';
  const confirm = prompt('continue', notice ? 'Select' : 'Continue', 'A');
  const back = step ? prompt('back', 'Back', 'B') : '';
  const settings = key === 'finish' ? prompt('settings', 'Settings', '≡') : '';
  const calibration = key === 'brightness' ? adjustHint('brightness') + prompt('reset', 'Restore default', 'X') : '';
  const timer = key === 'legal' ? '<span class="notice-timer" hidden role="timer" aria-label="Seconds remaining"><span class="notice-seconds"></span><i class="loading-spinner" aria-hidden="true"></i></span>' : '';
  return '<div class="game-actions' + (key === 'brightness' ? ' stack' : '') + '">' +
    calibration + settings + scroll + confirm + back + timer + '</div>';
}
function menuLayout(content) {
  return '<div class="menu-layout">' + content + '</div>';
}
function renderMenu(speak = true) {
  const former = document.activeElement;
  const focusAction = menu.contains(former) ? former.dataset.action : null;
  const focusRow = menu.contains(former) ? former.dataset.row : null;
  const key = steps[step];
  menu.dataset.page = key;
  menu.style.backgroundColor = '';
  const content = options[key] ? optionScreen(key) :
    key === 'brightness' ? brightnessScreen() : key === 'finish' ? finishScreen() : noticeScreen(key === 'terms');
  const theme = ({ finish: 'pool', legal: 'boulevard', terms: 'waterway' })[key] || 'violet';
  menu.innerHTML = (key === 'brightness' ? '' : scenery(theme)) + menuLayout(content + actionBar(key));
  if (key === 'legal') syncLegalReview();
  if (key === 'legal' && !warningRead && !warningDeadline) {
    menu.insertAdjacentHTML('beforeend','<i class="notice-progress" aria-hidden="true"></i>');
  }
  applyPrefs();
  syncBrightness();
  if (focusAction) menu.querySelector('[data-action="' + focusAction + '"]')?.focus({ preventScroll: true });
  if (focusRow != null) menu.querySelector('[data-row="' + activeRow + '"]')?.focus({ preventScroll: true });
  if (speak) announce(visibleTitle() + '. ' + (options[key]?.items[prefs[key]] || ''));
}
function setup(index = 0) {
  ++generation;
  clearTimeout(warningTimer);
  warningDeadline = 0;
  warningRead = false;
  privacyRead = termsAccepted = false;
  film.pause();
  showScene('setup');
  step = index;
  activeRow = 0;
  renderMenu();
}
function changeValue(direction) {
  const key = steps[step];
  if (options[key]) {
    const count = options[key].items.length;
    prefs[key] = (prefs[key] + direction + count) % count;
    menuAudio.play('option');
  } else if (key === 'brightness') {
    const next = Math.max(0, Math.min(30, prefs.brightness + direction));
    if (prefs.brightness === next) return;
    prefs.brightness = next;
    menuAudio.play('option');
  } else if (key === 'legal' || key === 'terms') {
    let next = (activeRow + direction + 3) % 3;
    while (rowDisabled(next)) next = (next + direction + 3) % 3;
    focusRow(next, true);
    if (key === 'legal') menu.querySelector('[data-row="' + activeRow + '"]').focus({preventScroll:true});
    return;
  } else return;
  renderMenu();
}
function storeSettings() {
  try {
    if (remember) localStorage.setItem(storageKey, JSON.stringify({ ...prefs, advanced: advancedSettings.saved }));
    else localStorage.removeItem(storageKey);
  } catch { /* The current session still uses the selected values. */ }
}
function startPrologue() {
  storeSettings();
  playScene('prologue');
}
function syncLegalReview() {
  for (const button of menu.querySelectorAll('[data-row]')) {
    const index = Number(button.dataset.row);
    button.disabled = rowDisabled(index);
  }
  menu.querySelector('.notice-timer').hidden = !warningDeadline;
}
function tickWarning() {
  if (!warningDeadline || scene !== 'setup' || steps[step] !== 'legal') return;
  const remaining = warningDeadline - performance.now();
  const seconds = Math.ceil(remaining / 1000);
  if (seconds > 0) {
    menu.querySelector('.notice-seconds').textContent = seconds;
    warningTimer = setTimeout(tickWarning, Math.ceil(remaining - (seconds - 1) * 1000));
  } else {
    warningDeadline = 0;
    warningRead = true;
    syncLegalReview();
    focusRow(2);
    announce('Next highlighted. Select to continue to Terms & Policies.');
  }
}
function focusRow(index, audible = false) {
  if (scene !== 'setup' || rowDisabled(index) || activeRow === index || pressPending) return;
  const moveFocus = menu.contains(document.activeElement) && document.activeElement.matches('[data-row]');
  if (audible) menuAudio.play(index > activeRow ? 'down' : 'up');
  activeRow = index;
  // Update the highlight and its reading pane together for pointer, touch, and keyboard.
  const list = menu.querySelector('.left-list');
  const block = document.createElement('div');
  block.innerHTML = noticeScreen(steps[step] === 'terms');
  const newRows = block.querySelectorAll('[data-row]');
  list.querySelectorAll('[data-row]').forEach((button, i) => {
    button.className = newRows[i].className;
    button.disabled = newRows[i].disabled;
    button.toggleAttribute('aria-current', i === index);
    if (i === index) button.setAttribute('aria-current', 'true');
  });
  if (moveFocus) list.querySelector('[data-row="' + index + '"]').focus({ preventScroll: true });
  menu.querySelector('.reading').replaceWith(block.querySelector('.reading'));
}
function commitRow(next) {
  if (pressPending) return;
  pressPending = true;
  const ticket = generation;
  menu.querySelector('.next-row')?.classList.add('committing');
  setTimeout(() => {
    pressPending = false;
    if (ticket === generation) next();
  }, 100);
}
async function transitionNoticePage(index) {
  if (pressPending) return;
  pressPending = true;
  const ticket = generation;
  const restoreFocus = menu.contains(document.activeElement);
  const curtain = document.createElement('div');
  curtain.className = 'notice-transition';
  curtain.setAttribute('aria-hidden','true');
  menu.after(curtain);
  menu.inert = true;
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200;
  const fade = (from,to) => curtain.animate([{opacity:from},{opacity:to}],{
    duration,easing:'ease-in-out',fill:'forwards'
  }).finished;
  try {
    await fade(0,1);
    await new Promise(resolve => setTimeout(resolve,830));
    if (generation !== ticket) return;
    setup(index);
    await fade(1,0);
  } finally {
    curtain.remove();
    menu.inert = false;
    pressPending = false;
    if (restoreFocus && scene === 'setup' && step === index) {
      menu.querySelector('.control-row.is-active')?.focus({preventScroll:true});
    }
  }
}
function selectRow(index) {
  if (rowDisabled(index) || pressPending || warningDeadline) return;
  menuAudio.play('confirm');
  if (index === 2) {
    focusRow(index);
    if (steps[step] === 'legal') transitionNoticePage(step + 1);
    else commitRow(startPrologue);
    return;
  }
  if (steps[step] === 'legal') {
    if (warningRead) {
      focusRow(index + 1);
      announce(legalRows[activeRow]);
      return;
    }
    focusRow(1);
    warningDeadline = performance.now() + warningDuration;
    menu.querySelector('.notice-progress')?.remove();
    syncLegalReview();
    tickWarning();
    announce('Photosensitivity Health Warning. Five seconds remaining.');
    return;
  }

  const checked = index === 0 ? !privacyRead : !termsAccepted;
  if (index === 0) privacyRead = checked;
  else termsAccepted = checked;
  const button = menu.querySelector('[data-row="' + index + '"]');
  button.setAttribute('aria-pressed', String(checked));
  button.querySelector('.checkbox').classList.toggle('checked', checked);
  menu.querySelector('.next-row').disabled = rowDisabled(2);

  // Checking advances to the outstanding policy or Confirm. Unchecking stays on that policy.
  let next = index;
  if (checked) next = privacyRead && termsAccepted ? 2 : 1 - index;
  focusRow(next);
  announce(termsRows[index] + (checked ? ' checked. ' + termsRows[next] + '.' : ' unchecked.'));
}
function advance() {
  if (pressPending) return;
  if (steps[step] === 'legal' || steps[step] === 'terms') { selectRow(activeRow); return; }
  menuAudio.play('confirm');
  setup(step + 1);
}
function chooseSound(value) {
  sound = value;
  soundChosen = true;
  if (value) menuAudio.unlock();
  menuAudio.syncVolume();
  film.muted = !value;
  renderTransport();
}
async function attemptPlay(ticket) {
  if (portraitDevice.matches) {
    resumeFilmOnRotate = true;
    return;
  }
  try {
    await film.play();
    if (ticket !== generation) return;
    interrupted = false;
  } catch (err) {
    if (ticket !== generation || err.name === 'AbortError') return;
    // Let the next direct gesture retry playback with the chosen sound setting.
    interrupted = true;
  }
  if (ticket === generation) renderTransport();
}
function playScene(name, startTime = 0) {
  if (!scenes[name]) return;
  const ticket = ++generation;
  film.pause();
  showScene(name, startTime);
  const source = rendition(scenes[name]);
  if (film.getAttribute('src') !== source) film.setAttribute('src', source);
  film.currentTime = startTime;
  film.muted = !sound;
  film.volume = advancedSettings.volume(name);
  film.setAttribute('aria-label', { studio: 'Studio introduction', prologue: 'Vice City opening scene', presents: 'Opening presentation', end: 'Wasted ending' }[name]);
  attemptPlay(ticket);
}
function renderTransport() {
  transport.hidden = !scenes[scene] || !interrupted || scene === 'end';
  if (!transport.hidden) transport.textContent = film.error
    ? 'Playback interrupted. Tap the picture or press ' + keyboardBindings.hint('continue') + ' to retry.'
    : 'Tap the picture or press ' + keyboardBindings.hint('continue') + ' to play.';
}

function finishTitle(usePoster = false) {
  if (scene !== 'cover' || titleSettled) return;
  titleSettled = true;
  if (usePoster) {
    titleMovie.pause();
    titleMovie.hidden = true;
  }
}
function runTitle() {
  if (scene !== 'cover' || titleSettled || portraitDevice.matches) return;
  if (reducedMotion.matches) { finishTitle(true); return; }
  const source = rendition('title');
  if (titleMovie.getAttribute('src') !== source) titleMovie.src = source;
  titleMovie.hidden = false;
  titleMovie.play().catch(error => {
    if (scene === 'cover' && titleMovie.getAttribute('src') === source &&
        !titleMovie.error && error.name !== 'AbortError') finishTitle(true);
  });
}
function startTitle() {
  ++generation;
  showScene('cover');
  titleSettled = false;
  titlePrompt.hidden = false;
  announce('Grand Theft GTA. Press Play GTGTA to start with sound.');
  if (titleMovie.readyState) titleMovie.currentTime = 0;
  runTitle();
}
titleMovie.addEventListener('ended', () => { if (titleMovie.ended) finishTitle(); });
titleMovie.addEventListener('error', () => {
  if (scene !== 'cover' || titleSettled || !titleMovie.error) return;
  if (lowerRendition(titleMovie, 'title')) runTitle();
  else finishTitle(true);
});
titleMovie.addEventListener('stalled', () => {
  if (titleMovie.readyState < 2) finishTitle(true);
});
reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) finishTitle(true); });

const launchLink = document.querySelector('link[rel="canonical"]')?.href || 'https://grandtheftgta.com/';
async function copyLink() {
  try {
    await navigator.clipboard.writeText(launchLink);
  } catch {
    const previous = document.activeElement;
    const field = document.createElement('textarea');
    field.readOnly = true;
    field.className = 'sr-only';
    field.value = launchLink;
    document.body.append(field);
    let copied = false;
    try {
      field.focus({preventScroll:true});
      field.select();
      copied = document.execCommand('copy');
    } catch { /* Clipboard access can be restricted by the browser. */ }
    finally { field.remove(); previous?.focus?.({preventScroll:true}); }
    if (!copied) { notify('Copy unavailable · ' + new URL(launchLink).host); return; }
  }
  notify('Launch link copied');
}
async function share() {
  if (navigator.share) {
    try {
      await navigator.share({title:document.title, text:document.querySelector('meta[name="description"]').content, url:launchLink});
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  await copyLink();
}
function action(name) {
  if (portraitDevice.matches) return;
  if (scene === 'settings') { advancedSettings.act(name); return; }
  if (name === 'start') {
    if (scene === 'loading' && downloadReady) {
      if (!soundChosen) chooseSound(true);
      menuAudio.play('confirm');
      startTitle();
      return;
    }
    if (scene === 'cover') {
      chooseSound(true);
      menuAudio.play('confirm');
      playScene('studio');
      if (matchMedia('(pointer: coarse)').matches) enterFullscreen();
    }
    return;
  }
  if (name !== 'sound' && !soundChosen && ['continue','increase','decrease'].includes(name)) chooseSound(true);
  if (name === 'shareX' && !cinemaFooter.hidden) { byId('x-share-link').click(); return; }
  if (name === 'followX' && !cinemaFooter.hidden) { byId('x-follow-link').click(); return; }
  if (name === 'share') { share(); return; }
  if (name === 'sound') { chooseSound(!sound); return; }
  if (name === 'retry' && interrupted && scenes[scene]) {
    if (film.error) film.load();
    attemptPlay(generation);
    return;
  }
  if (scene !== 'setup') return;
  switch (name) {
    case 'continue': advance(); break;
    case 'increase': changeValue(1); break;
    case 'decrease': changeValue(-1); break;
    case 'reset':
      if (prefs.brightness === defaults.brightness) break;
      menuAudio.play('confirm'); prefs.brightness = defaults.brightness; renderMenu(); break;
    case 'settings':
      if (steps[step] === 'finish') { menuAudio.play('confirm'); advancedSettings.open(); }
      break;
    case 'back':
      if (steps[step] === 'legal' && warningDeadline) break;
      if (step) {
        menuAudio.play('back');
        if (steps[step] === 'terms') transitionNoticePage(step - 1);
        else setup(step - 1);
      }
      break;
  }
}
function menuPrompt(name) {
  return menu.querySelector(':is(.game-actions .prompt,.settings-tabs button)[data-action="' + name + '"]');
}
function releasePrompt(input, cancel = false) {
  const press = heldPrompt;
  if (!press || press.input !== input) return;
  heldPrompt = null;
  if (cancel) {
    press.button.classList.remove('pressed');
    pressPending = false;
    return;
  }
  // Even a quick tap reaches its pressed color before the return transition starts.
  setTimeout(() => {
    press.button.classList.remove('pressed');
    const transitions = press.button.getAnimations({subtree:true}).filter(animation =>
      animation.transitionProperty === 'color' || animation.transitionProperty === 'scale');
    Promise.allSettled(transitions.map(animation => animation.finished)).then(() => {
      pressPending = false;
      if (press.ticket === generation && press.button.isConnected) press.run();
    });
  }, Math.max(0, 65 - (performance.now() - press.start)));
}
function pressAction(name, button, input = null, run = () => action(name)) {
  if (warningDeadline && (name === 'back' || name === 'continue')) return;
  if (pressPending || button?.disabled) return;
  if (!button?.getClientRects().length) { run(); return; }
  pressPending = true;
  button.classList.add('pressed');
  heldPrompt = {button,input,run,start:performance.now(),ticket:generation};
  if (!input) releasePrompt(null);
}
function scrollNotice(pixels) {
  if (scene !== 'setup' || menu.inert || portraitDevice.matches) return;
  const panel = menu.querySelector('#read-panel[data-scrollable]');
  if (panel) panel.scrollTop += pixels;
}
// Commands follow physical button positions. X is a different position on each family.
const cinemaButtons = {
  playstation: {select:'shareX', triangle:'share'},
  xbox: {square:'shareX', triangle:'share'},
  nintendo: {select:'share', triangle:'shareX'}
};
function cinemaButtonMap() {
  return cinemaButtons[document.documentElement.dataset.padFamily] || cinemaButtons.playstation;
}
function syncCinemaButtons() {
  const faces = {select:'A', square:'X', triangle:'Y'};
  for (const [button, command] of Object.entries(cinemaButtonMap())) {
    const key = cinemaFooter.querySelector('[data-key-hint="' + command + '"]');
    if (key) key.nextElementSibling.outerHTML = padIcon(faces[button]);
  }
}
function controllerCommand(input, heldBy = null) {
  if (portraitDevice.matches || pressPending) return;
  if (scene === 'settings') {
    const cmd = {select:'continue',back:'back',up:'previousRow',down:'nextRow',left:'decrease',right:'increase',
      square:'restoreSetting',triangle:'restoreTab',previousTab:'prevTab',nextTab:'nextTab',rightStick:'previewPause'}[input];
    if (cmd) pressAction(cmd,menuPrompt(cmd),heldBy);
    return;
  }
  if (scene === 'setup') {
    const page = steps[step];
    const list = page === 'terms' || page === 'legal';
    const cmd = {select:'continue',back:'back',left:'decrease',right:'increase',
      up:list && 'decrease',down:list && 'increase',square:page === 'brightness' && 'reset',menu:page === 'finish' && 'settings'}[input];
    if (cmd) pressAction(cmd,menuPrompt(cmd),heldBy);
    return;
  }
  if ((scene === 'loading' || scene === 'cover') && input === 'select') action('start');
  else if (!cinemaFooter.hidden && cinemaButtonMap()[input]) {
    const command = cinemaButtonMap()[input];
    if (command === 'shareX') {
      // Gamepad polling may lack the browser gesture required to open a new tab.
      const composer = byId('x-share-link').href;
      const tab = window.open('about:blank', '_blank');
      if (tab) {
        tab.opener = null;
        tab.location.replace(composer);
      } else location.assign(composer);
    } else action(command);
  }
  else if (scenes[scene] && interrupted && input === 'select') action('retry');
}
// Browsers that require another gesture can recover directly on the picture.
frame.addEventListener('click', event => {
  if (interrupted && scenes[scene] && !event.target.closest('button,a')) action('retry');
});
for (const type of ['click', 'keydown']) {
  document.addEventListener(type, event => {
    if (scene !== 'boot' && event.isTrusted && !portraitDevice.matches && (sound || !soundChosen)) menuAudio.unlock();
  }, {capture:true});
}
document.addEventListener('click', event => {
  const target = event.target.closest('button');
  if (!target || target.disabled || pressPending) return;
  if (target.dataset.action) {
    if (target.matches('.game-actions .prompt,.inline-settings,.settings-tabs [data-action]')) pressAction(target.dataset.action, target);
    else action(target.dataset.action);
  }
  else if (target.dataset.option !== undefined) {
    if (!soundChosen) chooseSound(true);
    if (prefs[steps[step]] !== Number(target.dataset.option)) menuAudio.play('option');
    prefs[steps[step]] = Number(target.dataset.option);
    renderMenu();
    menu.querySelector('[data-option="' + target.dataset.option + '"]')?.focus({ preventScroll: true });
  } else if (target.dataset.row !== undefined) selectRow(Number(target.dataset.row));
});
menu.addEventListener('input', event => {
  if (event.target.id === 'brightness') {
    const next = Number(event.target.value);
    if (prefs.brightness === next) return;
    prefs.brightness = next;
    menuAudio.play(scene === 'settings' ? 'adjust' : 'option');
    applyPrefs(); syncBrightness();
  }
});
menu.addEventListener('pointerover', event => {
  if (event.pointerType === 'touch') return;
  const entry = event.target.closest('[data-row]:enabled');
  if (!entry || entry.contains(event.relatedTarget)) return;
  const index = Number(entry.dataset.row);
  if (steps[step] === 'terms' || (steps[step] === 'legal' && index === 2)) focusRow(index, true);
});
menu.addEventListener('focusin', event => {
  const entry = event.target.closest('[data-row]');
  if (!entry || scene !== 'setup') return;
  const keyboard = entry.matches(':focus-visible');
  if (steps[step] === 'terms') focusRow(Number(entry.dataset.row), keyboard);
  if (steps[step] === 'legal' && keyboard) focusRow(Number(entry.dataset.row), true);
});
document.addEventListener('keyup', event => releasePrompt(event.code));
window.addEventListener('blur', () => { if (heldPrompt) releasePrompt(heldPrompt.input,true); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && heldPrompt) releasePrompt(heldPrompt.input,true);
});
document.addEventListener('keydown', event => {
  if (scene === 'boot' || portraitDevice.matches || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  const key = event.key.toLowerCase();
  const focusedPrompt = event.target.closest('.game-actions .prompt,.inline-settings,.settings-tabs [data-action]');
  if (focusedPrompt && (key === 'enter' || key === ' ')) {
    event.preventDefault();
    if (!event.repeat) pressAction(focusedPrompt.dataset.action,focusedPrompt,event.code);
    return;
  }
  if (scene === 'settings') { advancedSettings.key(event); return; }
  if (event.repeat && scene === 'setup' && ['legal','terms'].includes(steps[step]) && ['enter',' '].includes(key)) {
    event.preventDefault();
    return;
  }
  if (event.target.matches('a,button') && ['enter',' '].includes(key)) return;
  if (event.target.matches('input') && (key.startsWith('arrow') || key === ' ' || key === 'enter')) return;
  let binding = !cinemaFooter.hidden && scenes[scene] ? keyboardBindings.cinemaCommand(event) : undefined;
  binding ??= keyboardBindings.command(event);
  if (!binding && scene !== 'settings') {
    const alias = {a:'continue',b:'back',x:'restoreSetting'}[key];
    if (alias && keyboardBindings.get('Menu',alias) === keyboardBindings.layouts.Menu[alias]) binding = alias;
  }
  let cmd;
  if (binding === 'sound') cmd = 'sound';
  else if ((scene === 'cover' || scene === 'loading' && downloadReady) && binding === 'continue') cmd = 'start';
  else if (scene === 'setup') {
    cmd = {previousRow:'decrease',nextRow:'increase',decrease:'decrease',increase:'increase',continue:'continue',back:'back'}[binding];
    if (binding === 'settings' && steps[step] === 'finish') cmd = 'settings';
    if (binding === 'restoreSetting' && steps[step] === 'brightness') cmd = 'reset';
  } else if (scenes[scene]) {
    if (interrupted && binding === 'continue') cmd = 'retry';
    if (!cinemaFooter.hidden && ['share','shareX','followX'].includes(binding)) cmd = binding;
  }
  if (cmd) { event.preventDefault(); if (!event.repeat || ['increase','decrease'].includes(cmd)) {
    const button = scene === 'setup' ? menuPrompt(cmd) : null;
    pressAction(cmd, button, event.code);
  } }
});
film.addEventListener('playing', () => {
  if (scene === 'prologue') byId('touch-pad').hidden = false;
});
film.addEventListener('ended', () => {
  if (!film.ended) return;
  if (scene === 'studio') setup();
  else if (scene === 'prologue' || scene === 'presents') {
    playScene('end');
    announce('Ending video.');
  }
});
film.addEventListener('error', () => {
  if (!scenes[scene] || !film.error) return;
  if (lowerRendition(film, scenes[scene])) {
    playScene(scene, film.currentTime);
    return;
  }
  interrupted = true;
  renderTransport();
});
film.addEventListener('timeupdate', () => {
  const t = film.currentTime;
  syncOpeningCorner(t);
  if (scene === 'prologue' && t >= revealTime) {
    showScene('presents');
    film.volume = advancedSettings.volume(scene);
    film.setAttribute('aria-label', 'Music video');
  }
});
let warmTimer;
let videoWorker;
let loadingArtEnabled = false;
let warmPlan = '';
async function connectVideoWorker() {
  if (!navigator.serviceWorker || location.protocol === 'file:') return null;
  const script = new URL('media-worker.js',document.baseURI);
  if (videoCdn) script.searchParams.set('v',videoCdn.revision);
  let finish;
  const controlled = new Promise(resolve => { finish = resolve; });
  const changed = () => {
    const controller = navigator.serviceWorker.controller;
    if (controller?.scriptURL === script.href) finish(controller);
  };
  navigator.serviceWorker.addEventListener('controllerchange',changed);
  const timeout = setTimeout(() => finish(null),2500);
  try {
    navigator.serviceWorker.register(script,{updateViaCache:'none'}).then(changed,() => finish(null));
    return await controlled;
  } finally {
    clearTimeout(timeout);
    navigator.serviceWorker.removeEventListener('controllerchange',changed);
  }
}
async function warmUpcomingVideos() {
  if (scene !== 'loading' || portraitDevice.matches) return;
  const clips = reducedMotion.matches ? ['studio','opening','wasted'] : ['title','studio','opening','downloading','wasted'];
  const urls = clips.map(clip => new URL(rendition(clip),document.baseURI).href);
  const plan = urls.join(' ');
  if (plan === warmPlan) return;
  warmPlan = plan;
  const worker = await videoWorker;
  if (warmPlan !== plan) return;
  if (worker) { worker.postMessage({type:'warm-videos',urls}); return; }
  for (const url of urls) {
    if (warmPlan !== plan) return;
    if (location.protocol === 'file:' || (!videoCdn && url === downloadArt.currentSrc)) continue;
    try {
      const response = await fetch(url,{priority:'low',cache:'force-cache'});
      if (response.ok) await response.body?.pipeTo(new WritableStream());
    } catch { /* Local-file or restricted browsers can use native video playback. */ }
  }
}
const resize = () => {
  const {width,height} = frame.getBoundingClientRect();
  if (!width || !height) return;
  const fit = Math.min(width / 1920, height / 1080);
  frame.style.setProperty('--scale', fit);
  stage.style.setProperty('--art-zoom', Math.max(width / 1920, height / 1080) / fit);
  if (scene === 'loading') {
    clearTimeout(warmTimer);
    warmTimer = setTimeout(warmUpcomingVideos,350);
  }
};
new ResizeObserver(resize).observe(frame);
function playDownloadArt() {
  if (scene !== 'loading' || portraitDevice.matches) return;
  downloadArt.hidden = !loadingArtEnabled || reducedMotion.matches;
  if (downloadArt.hidden) {
    downloadArt.pause();
    return;
  }
  const source = rendition('downloading');
  if (downloadArt.getAttribute('src') !== source) downloadArt.src = source;
  else if (downloadArt.error) downloadArt.load();
  const ticket = generation;
  downloadArt.play().catch(error => {
    if (error.name !== 'AbortError' && scene === 'loading' && generation === ticket &&
        downloadArt.getAttribute('src') === source) downloadArt.hidden = true;
  });
}
// Keep the current decoder running throughout a window drag. CSS crops the
// wide master around the character. The next scene selects its own rendition.
const downloadFocus = ['65%', '59%', '45%', '41%', '65%'];
function frameDownloadArt() {
  const shot = Math.min(4, Math.floor(downloadArt.currentTime / 12));
  downloadArt.style.setProperty('--focus', downloadFocus[shot]);
}
for (const event of ['loadeddata', 'timeupdate', 'seeked']) downloadArt.addEventListener(event, frameDownloadArt);
downloadArt.addEventListener('playing', () => {
  if (scene !== 'loading' || reducedMotion.matches || portraitDevice.matches) { downloadArt.pause(); return; }
  // Resume on the current portrait if buffering or a motion preference change delayed playback.
  const elapsed = (performance.now() - loadingStartedAt) / 1000;
  const position = Math.min(elapsed, downloadArt.duration - 1 / 30);
  if (Number.isFinite(position) && Math.abs(downloadArt.currentTime - position) > 0.5) downloadArt.currentTime = position;
});
downloadArt.addEventListener('error', () => {
  if (scene !== 'loading' || !downloadArt.error) return;
  if (lowerRendition(downloadArt, 'downloading')) playDownloadArt();
  else downloadArt.hidden = true;
});
reducedMotion.addEventListener('change', playDownloadArt);
reducedMotion.addEventListener('change', warmUpcomingVideos);
function beginLoading() {
  clearTimeout(loadingTimer);
  const ticket = generation;
  loadingStartedAt = performance.now();
  const loader = downloadHud;
  const progress = loader.querySelector('[role="progressbar"]');
  const readout = byId('loading-percent');
  const detail = byId('download-detail');
  const start = loader.querySelector('.download-start');
  downloadReady = false;
  start.hidden = true;
  loader.removeAttribute('data-ready');
  loader.style.setProperty('--ready-at', readyToStartPercent + '%');
  showScene('loading');
  if (downloadArt.currentTime) downloadArt.currentTime = 0;
  playDownloadArt();
  warmUpcomingVideos();
  announce('Loading.');

  function tick() {
    if (ticket !== generation || scene !== 'loading' || portraitDevice.matches) return;
    const elapsed = performance.now() - loadingStartedAt;
    const next = downloadPercentAt.findIndex(time => time > elapsed);
    const percent = next < 0 ? 100 : Math.max(0, next - 1);
    progress.setAttribute('aria-valuenow', String(percent));
    progress.style.setProperty('--progress', percent / 100);
    readout.textContent = '(' + percent + '%)';
    const asset = downloadAssets[Math.min(downloadAssets.length - 1, Math.floor(percent / 100 * downloadAssets.length))];
    if (detail.textContent !== asset) detail.textContent = asset;

    if (percent === 100) {
      startTitle();
      return;
    }
    if (!downloadReady && percent >= readyToStartPercent) {
      downloadReady = true;
      loader.setAttribute('data-ready', '');
      start.hidden = false;
      announce('Ready to start. Choose Start for the title screen.');
    }
    const nextPercentAt = downloadPercentAt[percent + 1];
    loadingTimer = setTimeout(tick, Math.ceil(nextPercentAt - elapsed));
  }
  tickLoading = tick;
  tick();
}
function syncOrientation() {
  if (portraitDevice.matches) {
    if (rotateScreen.open) return;
    rotatedAt = performance.now();
    rotateScreen.showModal();
    clearTimeout(loadingTimer);
    downloadArt.pause();
    titleMovie.pause();
    resumeFilmOnRotate = Boolean(scenes[scene]) && !film.paused && !film.ended;
    film.pause();
    return;
  }
  if (!rotateScreen.open) return;
  const pausedFor = performance.now() - rotatedAt;
  rotateScreen.close();
  if (scene === 'loading') {
    loadingStartedAt += pausedFor;
    playDownloadArt();
    warmUpcomingVideos();
    tickLoading();
  } else if (scene === 'cover') {
    runTitle();
  } else if (scenes[scene] && resumeFilmOnRotate) {
    attemptPlay(generation);
  }
  resumeFilmOnRotate = false;
}
function syncFullscreenControl() {
  const active = !!(document.fullscreenElement || document.webkitFullscreenElement);
  const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
  fullscreenTools.hidden = scene !== 'loading' || (installed && !active);
  fullscreenToggle.toggleAttribute('data-active',active);
  const label = active ? 'Exit fullscreen' : 'Enter fullscreen';
  fullscreenToggle.setAttribute('aria-label',label);
  fullscreenToggle.title = label;
  fullscreenHelp.hidden = true;
}
async function enterFullscreen() {
  if (document.fullscreenElement || document.webkitFullscreenElement || navigator.standalone ||
      matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches) return true;
  const root = document.documentElement;
  const enter = root.requestFullscreen || root.webkitRequestFullscreen;
  if (!enter || !(document.fullscreenEnabled || document.webkitFullscreenEnabled)) return false;
  try { await enter.call(root); syncFullscreenControl(); return true; }
  catch { return false; }
}
fullscreenToggle.addEventListener('click', async () => {
  if (!fullscreenHelp.hidden) { fullscreenHelp.hidden = true; return; }
  if (document.fullscreenElement || document.webkitFullscreenElement) {
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    try { await exit.call(document); } catch { syncFullscreenControl(); }
    return;
  }
  if (await enterFullscreen()) return;
  fullscreenHelp.hidden = false;
});
for (const event of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(event,syncFullscreenControl);
document.addEventListener('pointerdown',event => {
  if (event.button !== 0) return;
  if (!fullscreenHelp.hidden && !fullscreenTools.contains(event.target)) fullscreenHelp.hidden = true;
});
document.addEventListener('contextmenu', event => event.preventDefault(), {capture:true});
// Block native drag ghosts and drag-to-select without interfering with sliders or scrolling.
document.addEventListener('dragstart', event => event.preventDefault());
document.addEventListener('selectstart', event => event.preventDefault());
rotateScreen.insertAdjacentHTML('afterbegin', scenery('settings'));
rotateScreen.addEventListener('cancel', event => event.preventDefault());
new ResizeObserver(([entry]) => {
  const {width, height} = entry.contentRect;
  if (width && height) rotateScreen.style.setProperty('--rotate-scale', Math.max(width / 1920, height / 1080));
}).observe(rotateScreen);
byId('x-share-link').insertAdjacentHTML('beforebegin', prompt('share', 'Pass it on', 'Y'));

async function boot() {
  videoWorker = connectVideoWorker().catch(() => null);
  if (location.protocol === 'file:') {
    for (const video of [downloadArt,titleMovie,film]) video.removeAttribute('crossorigin');
  }
  if (document.fonts) {
    try {
      await Promise.all(Array.from(document.fonts,face => face.load()));
      await document.fonts.ready;
    } catch {
      byId('font-error').hidden = false;
      window.addEventListener('online',() => location.reload(),{once:true});
      return;
    }
  }
  resize();
  applyPrefs();
  advancedSettings.bind();
  controllerInput.init(controllerCommand,() => {
    advancedSettings.updateInputStatus();
    syncCinemaButtons();
  },input => {
    if (input) releasePrompt(input);
    else if (heldPrompt?.input?.startsWith('pad-')) releasePrompt(heldPrompt.input,true);
  },scrollNotice);
  menuAudio.prepare();
  // The other artwork is already requested by the logo, video poster and responsive cover elements.
  const calibration = new Image();
  calibration.src = 'assets/calibration.svg';
  document.documentElement.classList.remove('loading-fonts');
  beginLoading();
  videoWorker.then(() => { loadingArtEnabled = true; playDownloadArt(); });
  portraitDevice.addEventListener('change',syncOrientation);
  syncOrientation();
}
// History restoration resumes the previous scene unless we start a fresh visit.
window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
boot();
