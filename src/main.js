import { notes, contacts } from './fingerings.js';
import { showPitch, showKeyChart, keyPreview } from './notation.js';
import { playNote, setVolume, stopPlayback } from './audio.js';
import { bindPageTranslations, contactName, displayPitch, initialLanguage, messages, rememberLanguage } from './language.js';
import { createTuner } from './tuner.js';
import { setupMetronome } from './metronome.js';
import { createViewer } from './viewer.js';

const get = id => document.getElementById(id);
const translatePage = bindPageTranslations();
let language = initialLanguage();
let copy = messages[language];
let pitches;
let modelFailed = false;
let octaveCue = '';
const fingeringText = item => language === 'en' ? item : item[language];
let selected = 7;
let viewer;
const tuner = createTuner({ selection: () => selected, select, language: () => language, stopPlayback });
setupMetronome();
const choices = notes.map(() => 0);
const currentFingering = () => notes[selected].fingerings[choices[selected]];
const keys = [];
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
  if (second) fingeringRow.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
  updateScrollButtons();
}
get('scroll-back').onclick = () => scrollFingerings(-1);
get('scroll-forward').onclick = () => scrollFingerings(1);
fingeringRow.addEventListener('scroll', updateScrollButtons, { passive: true });
new ResizeObserver(updateScrollButtons).observe(fingeringRow);

let whiteCount = 0;
for (const [index,note] of notes.entries()) {
  const button = document.createElement('button');
  button.type = 'button';
  button.id = 'note-' + note.title;
  button.className = 'pkey ' + (note.alternate ? 'black' : 'white');
  if (note.alternate) button.style.left = (whiteCount / 22 * 100) + '%';
  else whiteCount++;
  button.onclick = () => selectAndPlay(index);
  button.onkeydown = event => {
    const next = { ArrowLeft:index-1, ArrowRight:index+1, Home:0, End:notes.length-1 }[event.key];
    if (next===undefined) return;
    event.preventDefault();
    selectAndPlay(Math.min(notes.length-1,Math.max(0,next)),true);
  };
  get('piano').append(button);keys.push(button);
}
function describeHand(keys, hand) {
  return keys.map(id => contacts[id])
    .filter(([side]) => side === hand)
    .map(([, finger, key]) => contactName(finger, language) + (key ? ' (' + contactName(key, language) + ')' : ''))
    .join(' · ') || copy.released;
}

// Overlay the alternatives in one grid cell to reserve their actual wrapped height.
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

function prepareDescriptions() {
  const fingerings = notes.flatMap(note => note.fingerings);
  get('hands').replaceChildren(...['Left', 'Right'].map(hand => {
    const group = document.createElement('div');
    group.className = 'hand';
    const title = document.createElement('b');
    const dot = document.createElement('i');
    dot.className = 'dot ' + hand.toLowerCase();
    title.append(dot, hand === 'Left' ? copy.left : copy.right);
    const stack = document.createElement('div');
    stack.className = 'text-stack hand-summary';
    const text = document.createElement('span');
    text.className = 'hand-description';
    text.dataset.hand = hand;
    reserveText(stack, text, fingerings.map(item => describeHand(item.keys, hand)));
    group.append(title, stack);
    return group;
  }));
}

function selectAndPlay(index, focus = false) {
  select(index, focus);
  if (!tuner.manualSelection(index)) playSelection();
}

function playSelection() {
  get('audio-status').hidden = true;
  playNote(selected, get('sound-mode').querySelector(':checked').value, tuner.reference).catch(() => {
    get('audio-status').hidden = false;
  });
}

function select(index, focus=false) {
  const previous = notes[selected], note = notes[index];
  const previousKeys = currentFingering().keys;
  const nextKeys = note.fingerings[choices[index]].keys;
  const shared = previous.octave !== note.octave && previousKeys.length === nextKeys.length && previousKeys.every(key => nextKeys.includes(key));
  octaveCue = shared ? (note.octave > previous.octave ? 'higher' : 'lower') : '';
  selected=index;
  renderNote(focus);
}

function renderNote(focus = false) {
  const index = selected;
  const note = notes[index];
  const pitch = pitches[index];
  get('step-pitch').textContent = pitch.title;
  get('choose-note').hash = keys[index].id;
  get('choose-note').setAttribute('aria-label', copy.choose + keys[index].getAttribute('aria-label'));
  get('pitch').replaceChildren(pitch.name);
  if (language === 'de') {
    get('pitch').append(pitch.octave);
  } else {
    const octave = document.createElement('sub');
    octave.textContent = pitch.octave;
    get('pitch').append(octave);
  }
  get('alternate').textContent=pitch.alternate ? '/ '+pitch.alternate : '';
  get('fingering-count').textContent = note.fingerings.length + ' ' + (note.fingerings.length === 1 ? copy.singular : copy.plural);
  fingeringRow.replaceChildren(...note.fingerings.map((item, i) => {
    const label = document.createElement('label');
    label.className = 'fingering-option';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'fingering';
    radio.value = String(i);
    radio.checked = i === choices[index];
    radio.setAttribute('aria-description', copy.left + ': ' + describeHand(item.keys, 'Left') + '. ' + copy.right + ': ' + describeHand(item.keys, 'Right') + '.');
    const caption = document.createElement('span');
    caption.className = 'choice-caption';
    caption.append(radio, fingeringText(item).label);
    label.append(caption, keyPreview(item.keys));
    return label;
  }));
  showPitch(note, pitch, copy);
  renderFingering();
  keys.forEach((key,i)=>{
    key.setAttribute('aria-pressed',String(i===index));key.tabIndex=i===index ? 0 : -1;
    const display = pitches[i];
    key.textContent = display.alternate ? (i === index ? display.name : '')
      : notes[i].name === 'C' || i === index ? display.title : display.name;
  });
  if (focus) keys[index].focus({preventScroll:true});
  const keyBounds=keys[index].getBoundingClientRect(),scrollBounds=pianoScroll.getBoundingClientRect();
  if (keyBounds.left<scrollBounds.left) pianoScroll.scrollLeft+=keyBounds.left-scrollBounds.left-5;
  if (keyBounds.right>scrollBounds.right) pianoScroll.scrollLeft+=keyBounds.right-scrollBounds.right+5;
  updatePianoEdges();
  get('previous').disabled=index===0;get('next').disabled=index===notes.length-1;
}
function renderFingering() {
  const item = currentFingering();
  const { keys, label } = item;
  const text = fingeringText(item);
  const card = fingeringRow.children[choices[selected]];
  const right = card.offsetLeft + card.offsetWidth;
  if (card.offsetLeft < fingeringRow.scrollLeft) fingeringRow.scrollLeft = card.offsetLeft;
  else if (right > fingeringRow.scrollLeft + fingeringRow.clientWidth) fingeringRow.scrollLeft = right - fingeringRow.clientWidth;
  updateScrollButtons();
  tipText.textContent = [copy[octaveCue], text.tip].filter(Boolean).join(' ');
  expandTip(false);
  fitTip();
  const chart = choices[selected] === 0 ? 'bas' : 'alt';
  const register = selected < 14 ? 1 : selected < 26 ? 2 : 3;
  const page = label === 'B♭ thumb position' ? 'fl_fing' : 'fl_' + chart + '_' + register;
  get('reference').href = 'https://www.wfg.woodwind.org/flute/' + page + '.html';
  get('thumb-state').textContent=keys.includes('thumbBb') ? copy.thumbBb : keys.includes('thumb') ? copy.thumb : copy.lifted;
  showKeyChart(pitches[selected].title + ', ' + text.label + copy.chart, keys);
  for (const text of get('hands').querySelectorAll('.hand-description')) {
    text.textContent = describeHand(keys, text.dataset.hand);
  }
  viewer?.setKeys(keys);
}
fingeringRow.onchange = event => {
  octaveCue = '';
  choices[selected] = Number(event.target.value);
  renderFingering();
};
get('sound-mode').onchange = event => {
  if (event.target.value === 'drone') playSelection();
  else {
    stopPlayback();
    get('audio-status').hidden = true;
  }
};
const volumeInput = get('volume');
function updateVolume() {
  setVolume(volumeInput.valueAsNumber / 100);
  const percent = volumeInput.value + '%';
  volumeInput.setAttribute('aria-valuetext', percent);
  get('volume-value').textContent = percent;
}
volumeInput.oninput = updateVolume;
updateVolume();
window.addEventListener('pagehide', stopPlayback);
get('previous').onclick=()=>selectAndPlay(selected-1);
get('next').onclick=()=>selectAndPlay(selected+1);
get('static-guide').hidden = true;
get('practice').hidden = false;
get('hand-legend').hidden = false;
function applyLanguage() {
  copy = messages[language];
  pitches = notes.map(note => displayPitch(note, language));
  translatePage(language);
  if (modelFailed) get('model-status').textContent = copy.modelError;
  for (const button of get('languages').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.lang === language));
  }
  keys.forEach((key, index) => {
    const { title, alternate } = pitches[index];
    key.title = [title, alternate].filter(Boolean).join(' / ');
    key.setAttribute('aria-label', key.title);
  });
  prepareDescriptions();
  renderNote();
  tuner.render();
}
get('languages').onclick = event => {
  const button = event.target.closest('button');
  if (!button || button.lang === language) return;
  language = button.lang;
  rememberLanguage(language);
  applyLanguage();
};
get('languages').hidden = false;
applyLanguage();
createViewer(currentFingering().keys, () => language).then(result=>{
  viewer=result;viewer.setKeys(currentFingering().keys);get('model-status').hidden=true;
  get('space').inert = false;
  get('view-tools').hidden = false;
}).catch(error=>{
  console.error(error);
  get('space').hidden = true;
  document.querySelector('.inset').hidden = true;
  modelFailed = true;
  get('model-status').textContent = copy.modelError;
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.warn);
