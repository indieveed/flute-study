// Canonical note IDs use scientific pitch notation in every language.
const germanNotes = {
  C: 'c', 'C♯': 'cis', 'D♭': 'des', D: 'd', 'D♯': 'dis', 'E♭': 'es',
  E: 'e', F: 'f', 'F♯': 'fis', 'G♭': 'ges', G: 'g', 'G♯': 'gis',
  'A♭': 'as', A: 'a', 'A♯': 'ais', 'B♭': 'b', B: 'h'
};
const italianNotes = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
const primes = ['', '′', '″', '‴', '⁗'];

export function displayPitch(note, language) {
  if (language === 'en') return note;
  // Lead with B in German and Si♭ in Italian for the pitch also spelled A♯.
  const flatFirst = note.name === 'A♯';
  if (language === 'it') {
    const solfege = spelling => italianNotes[spelling[0]] + spelling.slice(1);
    const name = solfege(flatFirst ? 'B♭' : note.name);
    const other = note.alternate && solfege(flatFirst ? note.name : note.alternate.slice(0, -1));
    return { name, octave: note.octave, title: name + note.octave, alternate: other && other + note.octave, flatFirst };
  }
  const spelling = germanNotes[flatFirst ? 'B♭' : note.name];
  const name = note.octave < 3 ? spelling[0].toUpperCase() + spelling.slice(1) : spelling;
  const octave = note.octave < 3 ? ','.repeat(Math.max(0, 2 - note.octave))
    : primes[note.octave - 3] ?? '′'.repeat(note.octave - 3);
  const other = flatFirst ? 'ais' : germanNotes[note.alternate?.slice(0, -1)];
  return { name, octave, title: name + octave, alternate: other && other + octave, flatFirst };
}

const deContacts = {
  Thumb: 'Daumen', Index: 'Zeigefinger', Middle: 'Mittelfinger', Ring: 'Ringfinger', Little: 'Kleiner Finger',
  'B thumb key': 'H-Daumenklappe', 'B♭ thumb key': 'B-Daumenklappe', 'B♭ lever': 'B-Hebel',
  'G♯ lever': 'Gis-Hebel', 'E♭ key': 'Es-Klappe', 'Low C roller': 'tiefe C-Rolle',
  'Low C♯ lever': 'tiefer Cis-Hebel', 'D trill': 'D-Trillerklappe', 'D♯ trill': 'Dis-Trillerklappe'
};

const itContacts = {
  Thumb: 'Pollice', Index: 'Indice', Middle: 'Medio', Ring: 'Anulare', Little: 'Mignolo',
  'B thumb key': 'chiave del Si', 'B♭ thumb key': 'chiave del Si♭', 'B♭ lever': 'leva del Si♭',
  'G♯ lever': 'leva del Sol♯', 'E♭ key': 'chiave del Mi♭', 'Low C roller': 'rullo del Do grave',
  'Low C♯ lever': 'leva del Do♯ grave', 'D trill': 'trillo del Re', 'D♯ trill': 'trillo del Re♯'
};

const shortFingers = { Index: 'Zeigef.', Middle: 'Mittelf.', Ring: 'Ringf.', Little: 'Kl. Finger' };

export function contactName(text, language, compact = false) {
  if (language === 'de' && compact && shortFingers[text]) return shortFingers[text];
  if (language === 'it') return itContacts[text];
  return language === 'de' ? deContacts[text] : text;
}

export function initialLanguage() {
  const valid = value => Object.hasOwn(messages, value);
  const requested = new URLSearchParams(location.search).get('lang');
  if (valid(requested)) return requested;
  try {
    const saved = localStorage.getItem('flute-language');
    if (valid(saved)) return saved;
  } catch { /* Storage may be disabled in private sessions. */ }
  const browserLanguage = navigator.language?.split('-')[0];
  return valid(browserLanguage) ? browserLanguage : 'en';
}

export function rememberLanguage(language) {
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  history.replaceState(history.state, '', url);
  try { localStorage.setItem('flute-language', language); } catch { /* The URL retains the preference. */ }
}

// Capture the original English once, including accessible names and tooltips.
export function bindPageTranslations() {
  const fields = [];
  for (const [suffix, attr] of [['', null], ['-label', 'aria-label'], ['-title', 'title']]) {
    const data = 'data-de' + suffix;
    for (const el of document.querySelectorAll('[' + data + ']')) {
      fields.push({ el, attr, en: attr ? el.getAttribute(attr) : el.textContent, de: el.getAttribute(data), it: el.getAttribute('data-it' + suffix) });
    }
  }
  return language => {
    document.documentElement.lang = language;
    for (const field of fields) {
      if (field.attr) field.el.setAttribute(field.attr, field[language]);
      else field.el.textContent = field[language];
    }
  };
}

export const messages = {
  en: {
    left: 'Left hand', right: 'Right hand', released: 'All keys released',
    choose: 'Choose note, currently ', singular: 'fingering', plural: 'fingerings',
    higher: 'Same fingering. Focus a faster air stream for the higher octave.',
    lower: 'Same fingering. Relax the air stream for the lower octave.',
    thumbBb: 'Thumb down · B♭ key', thumb: 'Thumb down · B key', lifted: 'Thumb lifted',
    modelError: 'The 3D view could not load. The finger positions for each hand are listed below.',
    staff: 'Treble staff: ', or: ' or ', chart: ' flute fingering. Finger positions follow.'
  },
  it: {
    left: 'Mano sinistra', right: 'Mano destra', released: 'Tutte le dita sollevate',
    choose: 'Scegli una nota, nota attuale ', singular: 'diteggiatura', plural: 'diteggiature',
    higher: 'Stessa diteggiatura. Per salire di ottava, aumenta la velocità del soffio.',
    lower: 'Stessa diteggiatura. Per scendere di ottava, riduci la velocità del soffio.',
    thumbBb: 'Pollice sul Si♭', thumb: 'Pollice sul Si', lifted: 'Pollice sollevato',
    modelError: 'Impossibile caricare la vista 3D. Le posizioni delle dita sono indicate nello schema di diteggiatura.',
    staff: 'Chiave di violino: ', or: ' oppure ', chart: '. Seguono le posizioni delle dita.'
  },
  de: {
    left: 'Linke Hand', right: 'Rechte Hand', released: 'Alle Finger angehoben',
    choose: 'Ton wählen, aktuell ', singular: 'Griff', plural: 'Griffe',
    higher: 'Gleicher Griff. Für die höhere Oktave den Luftstrom beschleunigen.',
    lower: 'Gleicher Griff. Für die tiefere Oktave den Luftstrom entspannen.',
    thumbBb: 'Daumen auf B-Klappe', thumb: 'Daumen auf H-Klappe', lifted: 'Daumen angehoben',
    modelError: 'Die 3D-Ansicht konnte nicht geladen werden. Die Fingerpositionen stehen unter dem Griffbild.',
    staff: 'Violinschlüssel: ', or: ' oder ', chart: '. Die Fingerpositionen folgen.'
  }
};
