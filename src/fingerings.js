import { fingeringsFor } from './alternatives.js';

// One primary fingering per pitch, with the B-natural thumb and the C-foot high C.
// Reference: https://www.wfg.woodwind.org/flute/fl_bas_1.html through fl_bas_3.html.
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

const first = [
  'thumb l1 l2 l3 r1 r2 r3 lowc',
  'thumb l1 l2 l3 r1 r2 r3 csharp',
  'thumb l1 l2 l3 r1 r2 r3',
  'thumb l1 l2 l3 r1 r2 r3 eb',
  'thumb l1 l2 l3 r1 r2 eb',
  'thumb l1 l2 l3 r1 eb',
  'thumb l1 l2 l3 r3 eb',
  'thumb l1 l2 l3 eb',
  'thumb l1 l2 l3 gsharp eb',
  'thumb l1 l2 eb',
  'thumb l1 r1 eb',
  'thumb l1 eb'
];
const second = ['l1 eb', 'eb', 'thumb l2 l3 r1 r2 r3', 'thumb l2 l3 r1 r2 r3 eb', ...first.slice(4)];
const third = [
  'l1 eb', 'eb', 'thumb l2 l3 eb', 'thumb l1 l2 l3 gsharp r1 r2 r3 eb',
  'thumb l1 l2 r1 r2 eb', 'thumb l1 l3 r1 eb', 'thumb l1 l3 r3 eb', 'l1 l2 l3 eb',
  'l2 l3 gsharp eb', 'thumb l2 r1 eb', 'thumb r1 trillD', 'thumb l1 l3 trillDs',
  'l1 l2 l3 gsharp r1'
];
const names = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B'];
export const notes = [...first, ...second, ...third].map((pattern, index) => {
  const octave = 4 + Math.floor(index / 12);
  const [name, alternate] = names[index % 12].split('/');
  const title = name + octave;
  const keys = pattern.split(' ');
  return { name, title, octave, alternate: alternate && alternate + octave, fingerings: fingeringsFor(title, keys) };
});
