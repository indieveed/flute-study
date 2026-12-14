import { notes, contacts } from './fingerings.js';
import { showPitch, showKeyChart, keyPreview } from './notation.js';
import { playNote, setVolume, stopPlayback } from './audio.js';
import {
  bindPageTranslations,
  contactName,
  displayPitch,
  initialLanguage,
  messages,
  rememberLanguage
} from './language.js';
import { createTuner } from './tuner.js';
import { setupMetronome } from './metronome.js';
import { createViewer } from './viewer.js';
import { readPreference, savePreference } from './preferences.js';

const get = id => document.getElementById(id);
const translatePage = bindPageTranslations();
let language = initialLanguage();
let copy = messages[language];
let pitches;
const fingeringText = item => (language === 'en' ? item : item[language]);

const savedNote = readPreference('note');
const savedIndex = notes.findIndex(note => note.title === savedNote);
let selected = savedIndex >= 0 ? savedIndex : 7;
let modelFailed = false;
let viewer;

const tuner = createTuner({
  selection: () => selected,
  select,
  language: () => language,
  stopPlayback
});
setupMetronome();

const choices = notes.map(note => {
  const label = readPreference('fingering-' + note.title);
  const savedChoice = note.fingerings.findIndex(item => item.label === label);
  return Math.max(0, savedChoice);
});
const currentFingering = () => notes[selected].fingerings[choices[selected]];
const pianoKeys = [];
const pianoScroll = get('piano-scroll');

function updatePianoEdges() {
  const end = pianoScroll.scrollWidth - pianoScroll.clientWidth;
  const frame = pianoScroll.parentElement;
  frame.classList.toggle('more-left', pianoScroll.scrollLeft > 1);
  frame.classList.toggle('more-right', pianoScroll.scrollLeft < end - 1);
}

pianoScroll.addEventListener('scroll', updatePianoEdges, { passive: true });
const pianoResize = new ResizeObserver(updatePianoEdges);
pianoResize.observe(pianoScroll);
pianoResize.observe(get('piano'));

const fingeringRow = get('fingerings');

function updateScrollButtons() {
  const end = fingeringRow.scrollWidth - fingeringRow.clientWidth;
  get('fingering-scroll').hidden = end <= 1;
  get('scroll-back').disabled = fingeringRow.scrollLeft <= 1;
  get('scroll-forward').disabled = fingeringRow.scrollLeft >= end - 1;
}

function scrollFingerings(direction) {
  const [first, second] = fingeringRow.children;
  if (second) {
    const distance = second.offsetLeft - first.offsetLeft;
    fingeringRow.scrollBy({ left: direction * distance });
  }
  updateScrollButtons();
}

get('scroll-back').onclick = () => scrollFingerings(-1);
get('scroll-forward').onclick = () => scrollFingerings(1);
fingeringRow.addEventListener('scroll', updateScrollButtons, { passive: true });
new ResizeObserver(updateScrollButtons).observe(fingeringRow);

const whiteKeyCount = notes.filter(note => !note.alternate).length;
let whiteKeysPlaced = 0;
for (const [index, note] of notes.entries()) {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'note-' + note.title;
  button.className = note.alternate
    ? 'piano-key piano-key--black'
    : 'piano-key piano-key--white';
  if (note.alternate) {
    button.style.left = `${(whiteKeysPlaced / whiteKeyCount) * 100}%`;
  } else {
    whiteKeysPlaced++;
  }

  button.onclick = () => selectAndPlay(index);
  button.onkeydown = event => {
    const next = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: notes.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const nextIndex = Math.min(notes.length - 1, Math.max(0, next));
    selectAndPlay(nextIndex, true);
  };
  get('piano').append(button);
  pianoKeys.push(button);
}

function describeHand(pressedKeys, hand) {
  const fingers = pressedKeys
    .map(id => contacts[id])
    .filter(([side]) => side === hand)
    .map(([, finger, key]) => {
      const fingerName = contactName(finger, language);
      return key ? `${fingerName} (${contactName(key, language)})` : fingerName;
    });

  return fingers.join(' · ') || copy.released;
}

// Overlay the alternatives in one grid cell to reserve their rendered size.
function reserveText(stack, visible, alternatives) {
  const measures = [...new Set(alternatives)].filter(Boolean).map(text => {
    const measure = document.createElement('span');
    measure.className = 'text-measure';
    measure.setAttribute('aria-hidden', 'true');
    measure.textContent = text;
    return measure;
  });
  stack.replaceChildren(visible, ...measures);
}

const tipArea = get('tip-area');
const tipText = get('fingering-tip');
const tipToggle = get('tip-toggle');

function expandTip(open) {
  tipArea.classList.toggle('expanded', open);
  tipToggle.setAttribute('aria-expanded', String(open));
  tipToggle.firstElementChild.hidden = open;
  tipToggle.lastElementChild.hidden = !open;
}

function fitTip() {
  tipArea.classList.add('measure-tip');
  tipToggle.hidden = tipText.getBoundingClientRect().width <= tipArea.clientWidth;
  tipArea.classList.remove('measure-tip');
  if (tipToggle.hidden) expandTip(false);
}

tipToggle.onclick = () => expandTip(tipToggle.getAttribute('aria-expanded') === 'false');
new ResizeObserver(fitTip).observe(tipArea);
document.fonts.ready.then(fitTip);
document.fonts.addEventListener('loadingdone', fitTip);

function prepareDescriptions() {
  const fingerings = notes.flatMap(note => note.fingerings);
  const descriptions = ['Left', 'Right'].map(hand => {
    const group = document.createElement('div');
    group.className = 'hand';
    const title = document.createElement('b');
    title.textContent = hand === 'Left' ? copy.left : copy.right;
    const stack = document.createElement('div');
    stack.className = 'text-stack hand-summary';
    const text = document.createElement('span');
    text.className = 'hand-description';
    text.dataset.hand = hand;
    const alternatives = fingerings.map(item => describeHand(item.keys, hand));
    reserveText(stack, text, alternatives);
    group.append(title, stack);
    return group;
  });
  get('hands').replaceChildren(...descriptions);
}

function selectAndPlay(index, focus = false) {
  select(index, focus);
  if (!tuner.manualSelection(index)) playSelection();
}

function playSelection() {
  get('audio-status').hidden = true;
  const mode = soundMode.querySelector(':checked').value;
  playNote(selected, mode, tuner.reference).catch(() => {
    get('audio-status').hidden = false;
  });
}

function select(index, focus = false) {
  const previous = notes[selected];
  const note = notes[index];
  const previousKeys = currentFingering().keys;
  const nextKeys = note.fingerings[choices[index]].keys;
  const animateRegister =
    previous.octave !== note.octave &&
    previousKeys.length === nextKeys.length &&
    previousKeys.every(key => nextKeys.includes(key));
  selected = index;
  if (note !== previous) savePreference('note', note.title);
  renderNote(focus, animateRegister);
}

function renderReadout(pitch, pianoKey) {
  const chooseNote = get('choose-note');
  chooseNote.hash = pianoKey.id;
  chooseNote.setAttribute('aria-label', copy.choose + pianoKey.getAttribute('aria-label'));
  get('step-pitch').textContent = pitch.title;

  const pitchLabel = get('pitch');
  pitchLabel.replaceChildren(pitch.name);
  if (language === 'de') {
    pitchLabel.append(pitch.octave);
  } else {
    const octave = document.createElement('sub');
    octave.textContent = pitch.octave;
    pitchLabel.append(octave);
  }
  get('alternate').textContent = pitch.alternate ? `/ ${pitch.alternate}` : '';
}

function createFingeringOption(item, index) {
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'fingering';
  radio.value = String(index);
  radio.checked = index === choices[selected];

  const leftHand = describeHand(item.keys, 'Left');
  const rightHand = describeHand(item.keys, 'Right');
  radio.setAttribute(
    'aria-description',
    `${copy.left}: ${leftHand}. ${copy.right}: ${rightHand}.`
  );

  const caption = document.createElement('span');
  caption.className = 'choice-caption';
  caption.append(radio, fingeringText(item).label);

  const label = document.createElement('label');
  label.className = 'fingering-option';
  label.append(caption, keyPreview(item.keys));
  return label;
}

function updateKeyboard(focus) {
  pianoKeys.forEach((key, index) => {
    const isSelected = index === selected;
    const pitch = pitches[index];
    key.setAttribute('aria-pressed', String(isSelected));
    key.tabIndex = isSelected ? 0 : -1;

    if (pitch.alternate) {
      key.textContent = isSelected ? pitch.name : '';
    } else {
      key.textContent = notes[index].name === 'C' || isSelected ? pitch.title : pitch.name;
    }
  });

  const selectedKey = pianoKeys[selected];
  if (focus) selectedKey.focus({ preventScroll: true });
  const keyBounds = selectedKey.getBoundingClientRect();
  const scrollBounds = pianoScroll.getBoundingClientRect();
  if (keyBounds.left < scrollBounds.left) {
    pianoScroll.scrollLeft += keyBounds.left - scrollBounds.left - 5;
  }
  if (keyBounds.right > scrollBounds.right) {
    pianoScroll.scrollLeft += keyBounds.right - scrollBounds.right + 5;
  }
  updatePianoEdges();
  get('previous').disabled = selected === 0;
  get('next').disabled = selected === notes.length - 1;
}

function renderNote(focus = false, animateRegister = false) {
  const note = notes[selected];
  const pitch = pitches[selected];
  renderReadout(pitch, pianoKeys[selected]);

  const count = note.fingerings.length;
  get('fingering-count').textContent = copy.fingeringCount(count);
  fingeringRow.replaceChildren(...note.fingerings.map(createFingeringOption));

  showPitch(note, pitch, copy, animateRegister);
  renderFingering();
  updateKeyboard(focus);
}

function renderFingering() {
  const item = currentFingering();
  const { keys: pressedKeys, label } = item;
  const description = fingeringText(item);
  const card = fingeringRow.children[choices[selected]];
  const right = card.offsetLeft + card.offsetWidth;
  if (card.offsetLeft < fingeringRow.scrollLeft) {
    fingeringRow.scrollLeft = card.offsetLeft;
  } else if (right > fingeringRow.scrollLeft + fingeringRow.clientWidth) {
    fingeringRow.scrollLeft = right - fingeringRow.clientWidth;
  }
  updateScrollButtons();

  tipText.textContent = description.tip;
  expandTip(false);
  fitTip();

  const chart = choices[selected] === 0 ? 'bas' : 'alt';
  // The reference chart pages start at C4, D5, and D6.
  const register = selected < 14 ? 1 : selected < 26 ? 2 : 3;
  const page = label === 'B♭ thumb position' ? 'fl_fing' : 'fl_' + chart + '_' + register;
  get('reference').href = 'https://www.wfg.woodwind.org/flute/' + page + '.html';

  const thumbState = get('thumb-state');
  if (pressedKeys.includes('thumbBb')) {
    thumbState.textContent = copy.thumbBb;
  } else {
    thumbState.textContent = pressedKeys.includes('thumb') ? copy.thumb : copy.lifted;
  }
  showKeyChart(`${pitches[selected].title}, ${description.label}${copy.chart}`, pressedKeys);
  for (const text of get('hands').querySelectorAll('.hand-description')) {
    text.textContent = describeHand(pressedKeys, text.dataset.hand);
  }
  viewer?.setKeys(pressedKeys);
}

fingeringRow.onchange = event => {
  choices[selected] = Number(event.target.value);
  savePreference('fingering-' + notes[selected].title, currentFingering().label);
  renderFingering();
};

const soundMode = get('sound-mode');
const savedMode = readPreference('sound-mode');
for (const radio of soundMode.querySelectorAll('input')) {
  if (radio.value === savedMode) radio.checked = true;
}

soundMode.onchange = event => {
  savePreference('sound-mode', event.target.value);
  if (event.target.value === 'drone') {
    playSelection();
  } else {
    stopPlayback();
    get('audio-status').hidden = true;
  }
};

const volumeInput = get('volume');
const savedVolume = readPreference('volume');
if (Number.isInteger(savedVolume) && savedVolume >= 0 && savedVolume <= 100) {
  volumeInput.value = savedVolume;
}

function updateVolume() {
  setVolume(volumeInput.valueAsNumber / 100);
  const percent = volumeInput.value + '%';
  volumeInput.setAttribute('aria-valuetext', percent);
  get('volume-value').textContent = percent;
}

volumeInput.oninput = () => {
  updateVolume();
  savePreference('volume', volumeInput.valueAsNumber);
};
updateVolume();
window.addEventListener('pagehide', stopPlayback);
get('previous').onclick = () => selectAndPlay(selected - 1);
get('next').onclick = () => selectAndPlay(selected + 1);
get('static-guide').hidden = true;
get('practice').hidden = false;

const languageButtons = get('languages').querySelectorAll('button');
const languageChoice = get('language-choice');
for (const button of languageButtons) {
  const option = new Option(button.getAttribute('aria-label'), button.lang);
  option.lang = button.lang;
  languageChoice.add(option);
}

function applyLanguage() {
  copy = messages[language];
  pitches = notes.map(note => displayPitch(note, language));
  const stepPitch = get('step-pitch');
  reserveText(stepPitch.parentElement, stepPitch, pitches.map(pitch => pitch.title));
  translatePage(language);
  if (modelFailed) get('model-status').textContent = copy.modelError;
  languageChoice.value = language;
  get('language-code').textContent = language.toUpperCase();
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.lang === language));
  }
  pianoKeys.forEach((key, index) => {
    const { title, alternate } = pitches[index];
    key.title = [title, alternate].filter(Boolean).join(' / ');
    key.setAttribute('aria-label', key.title);
  });
  prepareDescriptions();
  renderNote();
  tuner.render();
}

function changeLanguage(next) {
  if (next === language) return;
  language = next;
  rememberLanguage(language);
  applyLanguage();
}

get('languages').onclick = event => {
  const button = event.target.closest('button');
  if (button) changeLanguage(button.lang);
};
languageChoice.onchange = () => changeLanguage(languageChoice.value);
get('languages').hidden = false;
applyLanguage();
createViewer(
  () => currentFingering().keys,
  () => language
)
  .then(result => {
    viewer = result;
    get('model-status').hidden = true;
    get('space').inert = false;
    get('view-tools').hidden = false;
  })
  .catch(error => {
    console.error(error);
    get('space').hidden = true;
    document.querySelector('.inset').hidden = true;
    modelFailed = true;
    get('model-status').textContent = copy.modelError;
  });
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(console.warn);
}
