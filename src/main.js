import { notes, contacts } from './fingerings.js';
import { showPitch, showKeyChart, keyPreview } from './notation.js';
import { playPreview, stopPreview } from './audio.js';
import { createViewer } from './viewer.js';

const get = id => document.getElementById(id);
let selected = 7;
let viewer;
const choices = notes.map(() => 0);
const currentFingering = () => notes[selected].fingerings[choices[selected]];
const keys = [];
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
  button.setAttribute('aria-label', [note.title,note.alternate].filter(Boolean).join(' / '));
  button.title = button.getAttribute('aria-label');
  if (note.alternate) button.style.left = (whiteCount / 22 * 100) + '%';
  else { whiteCount++; button.textContent = note.name === 'C' ? note.title : note.name; }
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
    .map(([, finger, key]) => key ? finger + ' (' + key + ')' : finger)
    .join(' · ') || 'All keys released';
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

const higherOctaveCue = 'Same fingering. Focus a faster air stream for the higher octave.';
const lowerOctaveCue = 'Same fingering. Relax the air stream for the lower octave.';

function practiceTip(cue, tip) {
  return [cue, tip].filter(Boolean).join(' ');
}

function prepareDescriptions() {
  const fingerings = notes.flatMap(note => note.fingerings);
  const tips = fingerings.flatMap(({ tip }) => [
    practiceTip(higherOctaveCue, tip),
    practiceTip(lowerOctaveCue, tip)
  ]);
  reserveText(get('tip-area'), get('fingering-tip'), tips);
  get('hands').replaceChildren(...['Left', 'Right'].map(hand => {
    const group = document.createElement('div');
    group.className = 'hand';
    const title = document.createElement('b');
    const dot = document.createElement('i');
    dot.className = 'dot ' + hand.toLowerCase();
    title.append(dot, hand + ' hand');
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
  if (!get('play-sound').checked) return;
  get('audio-status').hidden = true;
  playPreview(index).catch(() => {
    get('audio-status').hidden = false;
  });
}

function select(index, focus=false) {
  const previous = notes[selected], note = notes[index];
  const previousKeys = currentFingering().keys;
  const nextKeys = note.fingerings[choices[index]].keys;
  const shared = previous.octave !== note.octave && previousKeys.length === nextKeys.length && previousKeys.every(key => nextKeys.includes(key));
  const octaveCue = shared ? (note.octave > previous.octave ? higherOctaveCue : lowerOctaveCue) : '';
  selected=index;
  get('choose-note').hash = keys[index].id;
  get('choose-note').setAttribute('aria-label', 'Choose note, currently ' + keys[index].getAttribute('aria-label'));
  get('pitch').replaceChildren(note.name);
  const octave=document.createElement('sub');octave.textContent=note.octave;get('pitch').append(octave);
  get('alternate').textContent=note.alternate ? '/ '+note.alternate : '';
  get('fingering-count').textContent = note.fingerings.length + (note.fingerings.length === 1 ? ' fingering' : ' fingerings');
  fingeringRow.replaceChildren(...note.fingerings.map((item, i) => {
    const label = document.createElement('label');
    label.className = 'fingering-option';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'fingering';
    radio.value = String(i);
    radio.checked = i === choices[index];
    radio.setAttribute('aria-description', 'Left hand: ' + describeHand(item.keys, 'Left') + '. Right hand: ' + describeHand(item.keys, 'Right') + '.');
    const caption = document.createElement('span');
    caption.className = 'choice-caption';
    caption.append(radio, item.label);
    label.append(caption, keyPreview(item.keys));
    return label;
  }));
  showPitch(note);
  renderFingering(octaveCue);
  keys.forEach((key,i)=>{
    key.setAttribute('aria-pressed',String(i===index));key.tabIndex=i===index ? 0 : -1;
    key.textContent=notes[i].alternate ? (i===index ? notes[i].name : '') : notes[i].name==='C' || i===index ? notes[i].title : notes[i].name;
  });
  if (focus) keys[index].focus({preventScroll:true});
  const scroller=get('piano').parentElement;
  const keyBounds=keys[index].getBoundingClientRect(),scrollBounds=scroller.getBoundingClientRect();
  if (keyBounds.left<scrollBounds.left) scroller.scrollLeft+=keyBounds.left-scrollBounds.left-5;
  if (keyBounds.right>scrollBounds.right) scroller.scrollLeft+=keyBounds.right-scrollBounds.right+5;
  get('previous').disabled=index===0;get('next').disabled=index===notes.length-1;
}
function renderFingering(octaveCue = '') {
  const { keys, tip, label } = currentFingering();
  const card = fingeringRow.children[choices[selected]];
  const right = card.offsetLeft + card.offsetWidth;
  if (card.offsetLeft < fingeringRow.scrollLeft) fingeringRow.scrollLeft = card.offsetLeft;
  else if (right > fingeringRow.scrollLeft + fingeringRow.clientWidth) fingeringRow.scrollLeft = right - fingeringRow.clientWidth;
  updateScrollButtons();
  get('fingering-tip').textContent = practiceTip(octaveCue, tip);
  const chart = choices[selected] === 0 ? 'bas' : 'alt';
  const register = selected < 14 ? 1 : selected < 26 ? 2 : 3;
  const page = label === 'B♭ thumb position' ? 'fl_fing' : 'fl_' + chart + '_' + register;
  get('reference').href = 'https://www.wfg.woodwind.org/flute/' + page + '.html';
  get('thumb-state').textContent=keys.includes('thumbBb') ? 'Thumb down · B♭ key' : keys.includes('thumb') ? 'Thumb down · B key' : 'Thumb lifted';
  showKeyChart(notes[selected].title, label, keys);
  for (const text of get('hands').querySelectorAll('.hand-description')) {
    text.textContent = describeHand(keys, text.dataset.hand);
  }
  viewer?.setKeys(keys);
}
fingeringRow.onchange = event => {
  choices[selected] = Number(event.target.value);
  renderFingering();
};
get('play-sound').onchange = () => {
  if (!get('play-sound').checked) stopPreview();
  get('audio-status').hidden = true;
};
get('previous').onclick=()=>selectAndPlay(selected-1);
get('next').onclick=()=>selectAndPlay(selected+1);
get('static-guide').hidden = true;
get('practice').hidden = false;
get('hand-legend').hidden = false;
prepareDescriptions();
select(selected);
createViewer(currentFingering().keys).then(result=>{
  viewer=result;viewer.setKeys(currentFingering().keys);get('model-status').hidden=true;
  get('space').inert = false;
  get('view-tools').hidden = false;
}).catch(error=>{
  console.error(error);
  get('space').hidden = true;
  document.querySelector('.inset').hidden = true;
  get('model-status').textContent='The 3D view could not load. The finger positions for each hand are listed below.';
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.warn);
