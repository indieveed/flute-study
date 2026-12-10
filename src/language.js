// Canonical note IDs use scientific pitch notation in both languages.
const germanNotes = {
  C: 'c', 'C♯': 'cis', 'D♭': 'des', D: 'd', 'D♯': 'dis', 'E♭': 'es',
  E: 'e', F: 'f', 'F♯': 'fis', 'G♭': 'ges', G: 'g', 'G♯': 'gis',
  'A♭': 'as', A: 'a', 'A♯': 'ais', 'B♭': 'b', B: 'h'
};
const primes = ['′', '″', '‴', '⁗'];

export function displayPitch(note, language) {
  if (language === 'en') return note;
  // Lead with the familiar German B for the pitch also spelled Ais.
  const flatFirst = note.name === 'A♯';
  const name = germanNotes[flatFirst ? 'B♭' : note.name];
  const octave = primes[note.octave - 4];
  const other = flatFirst ? 'ais' : germanNotes[note.alternate?.slice(0, -1)];
  return { name, octave, title: name + octave, alternate: other && other + octave };
}

const deContacts = {
  Thumb: 'Daumen', Index: 'Zeigefinger', Middle: 'Mittelfinger', Ring: 'Ringfinger', Little: 'Kleiner Finger',
  'B thumb key': 'H-Daumenklappe', 'B♭ thumb key': 'B-Daumenklappe', 'B♭ lever': 'B-Hebel',
  'G♯ lever': 'Gis-Hebel', 'E♭ key': 'Es-Klappe', 'Low C roller': 'tiefe C-Rolle',
  'Low C♯ lever': 'tiefer Cis-Hebel', 'D trill': 'D-Trillerklappe', 'D♯ trill': 'Dis-Trillerklappe'
};

const shortFingers = { Index: 'Zeigef.', Middle: 'Mittelf.', Ring: 'Ringf.', Little: 'Kl. Finger' };

export function contactName(text, language, compact = false) {
  if (language === 'de' && compact && shortFingers[text]) return shortFingers[text];
  return language === 'de' ? deContacts[text] : text;
}

export function initialLanguage() {
  const valid = value => value === 'de' || value === 'en';
  const requested = new URLSearchParams(location.search).get('lang');
  if (valid(requested)) return requested;
  try {
    const saved = localStorage.getItem('flute-language');
    if (valid(saved)) return saved;
  } catch { /* Storage may be disabled in private sessions. */ }
  return navigator.language?.split('-')[0] === 'de' ? 'de' : 'en';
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
  for (const [data, attr] of [['data-de', null], ['data-de-label', 'aria-label'], ['data-de-title', 'title']]) {
    for (const el of document.querySelectorAll('[' + data + ']')) {
      fields.push({ el, attr, en: attr ? el.getAttribute(attr) : el.textContent, de: el.getAttribute(data) });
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
