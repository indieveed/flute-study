import data from './data/fingerings.json' with { type: 'json' };

export const contacts = {
  thumb: ['Left', 'Thumb', 'B thumb key'], thumbBb: ['Left', 'Thumb', 'B♭ thumb key'],
  leverBb: ['Right', 'Index', 'B♭ lever'],
  l1: ['Left', 'Index'], l2: ['Left', 'Middle'], l3: ['Left', 'Ring'],
  gsharp: ['Left', 'Little', 'G♯ lever'],
  r1: ['Right', 'Index'], r2: ['Right', 'Middle'], r3: ['Right', 'Ring'],
  eb: ['Right', 'Little', 'E♭ key'], lowc: ['Right', 'Little', 'Low C roller'],
  csharp: ['Right', 'Little', 'Low C♯ lever'],
  trillD: ['Right', 'Middle', 'D trill'], trillDs: ['Right', 'Ring', 'D♯ trill']
};

const flats = { 'C♯': 'D♭', 'D♯': 'E♭', 'F♯': 'G♭', 'G♯': 'A♭', 'A♯': 'B♭' };

export const notes = data.notes.map(({ pitch: title, fingerings }) => {
  const name = title.slice(0, -1);
  const octave = Number(title.at(-1));
  const alternate = flats[name] && flats[name] + octave;
  return { name, title, octave, alternate, fingerings };
});

export const bibliography = 'https://github.com/indieveed/flute-data/tree/v' + data.version + '#sources';

export function referenceFor(item) {
  return data.sources[item.source].pdf + '#page=' + item.page;
}

export function fingeringText(item, language) {
  return data.translations[item.variant][language];
}

// Earlier versions stored English captions. Resolve them only within the saved
// pitch so a removed option never selects a different fingering with that label.
const previousLabels = {
  'trill-e': 'Middle-finger F♯',
  'trill-ab': 'B♭ thumb position',
  'trill-a': 'Slur with F',
  'hold-ring': 'Slur with F♯',
  'hold-d': 'Slur with D',
  'tremolo-e': 'Slur with E',
  'trill-d': 'D4 harmonic',
  'soft-ab': 'Quiet harmonic',
  'trill-eb': 'Slur from D6',
  'attack-e': 'Firm attack',
  'trill-f': 'Lower the pitch',
  'middle-fs': 'Slur with E6',
  'forte-ab': 'Loud passage'
};

export function choiceIndex(note, saved) {
  const index = note.fingerings.findIndex(item =>
    item.id === saved || (previousLabels[item.variant] ?? fingeringText(item, 'en').label) === saved
  );
  return Math.max(0, index);
}
