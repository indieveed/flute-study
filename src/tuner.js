import { displayPitch, russianCount } from './language.js';
import { notes } from './fingerings.js';
import { createNoteTracker, pitchIndex } from './pitch.js';
import { listenToMicrophone } from './microphone.js';
import { readPreference, savePreference } from './preferences.js';

const messages = {
  en: {
    waiting: 'Waiting for microphone access…', ready: 'Listening…', inTune: 'In tune',
    deviation: (n, flat) => n + (flat ? ' cents flat' : ' cents sharp'), outside: 'Outside fingering range', fingering: 'Fingering',
    denied: 'Allow microphone access in your browser settings, then retry.',
    missing: 'Connect a microphone, then retry.', interrupted: 'Microphone interrupted. Try again.',
    unsupported: 'Microphone access requires a supported browser and HTTPS or localhost.'
  },
  de: {
    waiting: 'Warte auf Mikrofonzugriff…', ready: 'Hört zu…', inTune: 'Richtig gestimmt',
    deviation: (n, flat) => n + (flat ? ' Cent zu tief' : ' Cent zu hoch'), outside: 'Außerhalb des Griffbereichs', fingering: 'Griff',
    denied: 'Erlaube den Mikrofonzugriff in den Browsereinstellungen und versuche es erneut.',
    missing: 'Schließe ein Mikrofon an und versuche es erneut.', interrupted: 'Mikrofon unterbrochen. Versuche es erneut.',
    unsupported: 'Der Mikrofonzugriff erfordert einen unterstützten Browser und HTTPS oder localhost.'
  },
  it: {
    waiting: 'In attesa del microfono…', ready: 'In ascolto…', inTune: 'Intonato',
    deviation: (n, flat) => n + (flat ? ' cent calante' : ' cent crescente'), outside: 'Fuori dall’estensione delle diteggiature', fingering: 'Diteggiatura',
    denied: 'Consenti l’accesso al microfono nelle impostazioni del browser e riprova.',
    missing: 'Collega un microfono e riprova.', interrupted: 'Microfono interrotto. Riprova.',
    unsupported: 'Il microfono richiede un browser compatibile e HTTPS o localhost.'
  },
  ru: {
    waiting: 'Ожидание доступа к микрофону…', ready: 'Слушаю…', inTune: 'Точно',
    deviation: (n, flat) => (flat ? 'Ниже на ' : 'Выше на ') + russianCount(n, { one: 'цент', few: 'цента', many: 'центов' }),
    outside: 'Нота вне диапазона аппликатур', fingering: 'Аппликатура',
    denied: 'Разрешите доступ к микрофону в настройках браузера и попробуйте снова.',
    missing: 'Подключите микрофон и попробуйте снова.', interrupted: 'Связь с микрофоном прервалась. Попробуйте снова.',
    unsupported: 'Для доступа к микрофону нужен совместимый браузер и подключение по HTTPS или через localhost.'
  }
};
const storageKey = 'flute-tuner-reference';
const validReference = hz => Number.isInteger(hz) && hz >= 415 && hz <= 466;
const inRange = index => index >= 0 && index < notes.length;

function pitchName(index, language) {
  if (inRange(index)) return displayPitch(notes[index], language).title;
  const { name } = notes[(index % 12 + 12) % 12];
  const octave = 4 + Math.floor(index / 12);
  return displayPitch({ name, octave, title: name + octave }, language).title;
}

export function createTuner({ selection, select, language, stopPlayback }) {
  const get = id => document.getElementById(id);
  const panel = get('tuner-panel'), toggle = get('tuner-toggle');
  const referenceInput = get('calibration'), pointer = get('arc-pointer');
  let reference = 440;
  try {
    const saved = Number(localStorage.getItem(storageKey));
    if (validReference(saved)) reference = saved;
  } catch { /* The tuner also works without storage. */ }
  referenceInput.value = reference;

  // This is the quadratic used by the SVG arc, parameterized from -50 to +50.
  function point(cents) {
    return [200 + 3.84 * cents, 13 + 28 * (cents / 50) ** 2];
  }
  const ticks = [];
  for (let cents = -50; cents <= 50; cents += 5) {
    if (cents === 0) continue;
    const [x, y] = point(cents);
    ticks.push('M' + x + ' ' + y + 'v' + (cents % 10 === 0 ? 6 : 3));
  }
  get('arc-ticks').setAttribute('d', ticks.join(' '));

  let state = 'off', held = null;
  let mode = readPreference('tuner-mode') === 'stay' ? 'stay' : 'follow';
  let hz = null, detected = null, stopMic;
  const track = createNoteTracker();
  function setText(id, text) {
    const element = get(id);
    if (element.textContent !== text) element.textContent = text;
  }
  function render() {
    const copy = messages[language()];
    const target = mode === 'stay' ? held : detected;
    const index = target ?? selection();
    const outside = !inRange(index);
    const cents = hz !== null && target !== null ? (pitchIndex(hz, reference) - target) * 100 : null;
    const inTune = cents !== null && Math.abs(cents) <= 5;
    panel.classList.toggle('in-tune', inTune);
    const error = !['off', 'waiting', 'ready'].includes(state);
    get('guide-pitch').hidden = outside;
    get('outside-pitch').hidden = !outside;
    if (outside) setText('outside-pitch', pitchName(index, language()));
    let reading = '';
    if (cents !== null) {
      reading = inTune ? copy.inTune : copy.deviation(Math.round(Math.abs(cents)), cents < 0);
      const [x, y] = point(Math.max(-50, Math.min(50, cents)));
      const angle = Math.abs(cents) > 50 ? Math.sign(cents) * -90 : 0;
      pointer.setAttribute('transform', 'translate(' + x + ' ' + y + ') rotate(' + angle + ')');
    }
    pointer.setAttribute('visibility', cents === null ? 'hidden' : 'visible');
    setText('tuner-reading', reading);
    setText('tuner-listening', state === 'ready' && !outside && !reading ? copy.ready : '');
    const status = error || state === 'waiting' ? copy[state] : outside ? copy.outside : '';
    setText('tuner-status', status);
    panel.classList.toggle('needs-access', error || state === 'waiting');
    get('retained-fingering').hidden = !outside || state === 'off';
    if (outside) setText('retained-fingering', copy.fingering + ' · ' + pitchName(selection(), language()));
    get('tuner-retry').hidden = !error;
    get('follow').setAttribute('aria-pressed', mode === 'follow');
    get('stay').setAttribute('aria-pressed', mode === 'stay');
  }

  function updatePitch(frequency, now, referenceChanged = false) {
    hz = frequency;
    detected = track(hz === null ? null : pitchIndex(hz, reference), now, referenceChanged);
    if (mode === 'follow' && detected !== null && inRange(detected) && selection() !== detected) {
      select(detected);
    }
    render();
  }

  function start() {
    stopMic?.();
    stopPlayback();
    if (mode === 'stay' && held === null) held = selection();
    state = 'waiting';
    get('sound-mode').disabled = true;
    get('audio-status').hidden = true;
    panel.hidden = false;
    toggle.setAttribute('aria-pressed', 'true');
    updatePitch(null, 0);
    stopMic = listenToMicrophone(
      () => { state = 'ready'; render(); },
      updatePitch,
      reason => {
        state = reason;
        get('sound-mode').disabled = false;
        updatePitch(null, 0);
      }
    );
  }
  function close() {
    stopMic?.();
    stopMic = null;
    state = 'off';
    held = null;
    updatePitch(null, 0);
    panel.hidden = true;
    get('sound-mode').disabled = false;
    toggle.setAttribute('aria-pressed', 'false');
  }
  function setMode(next, target) {
    if (mode !== next) savePreference('tuner-mode', next);
    mode = next;
    held = target;
    updatePitch(hz, performance.now());
  }
  toggle.hidden = false;
  toggle.onclick = () => state === 'off' ? start() : close();
  get('tuner-retry').onclick = start;
  get('stay').onclick = () => { if (mode !== 'stay') setMode('stay', detected ?? selection()); };
  get('follow').onclick = () => setMode('follow', null);
  referenceInput.oninput = () => {
    const value = referenceInput.valueAsNumber;
    if (!validReference(value)) return;
    reference = value;
    try { localStorage.setItem(storageKey, String(value)); } catch { /* Session-only fallback. */ }
    updatePitch(hz, performance.now(), true);
  };
  referenceInput.onblur = () => { referenceInput.value = reference; };
  window.addEventListener('pagehide', close);
  return {
    render,
    get reference() { return reference; },
    manualSelection(index) {
      if (state === 'off') return false;
      if (state !== 'ready' && state !== 'waiting') {
        if (mode === 'stay') held = index;
        render();
        return false;
      }
      setMode('stay', index);
      return true;
    }
  };
}
