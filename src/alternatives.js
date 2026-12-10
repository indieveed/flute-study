// Selected concert-flute alternatives from the Woodwind Fingering Guide.
// Each combination is a complete set of contacts, including its thumb and foot key.
const byPitch = {};
function add(pitches, pattern, label, tip, deLabel, deTip) {
  const fingering = { label, tip, de: { label: deLabel, tip: deTip }, keys: pattern.split(' ') };
  for (const pitch of pitches.split(' ')) (byPitch[pitch] ??= []).push(fingering);
}

add('F♯4 F♯5', 'thumb l1 l2 l3 r2 eb',
  'Middle-finger F♯', 'Use the right middle finger for a quick slur between E and F♯.',
  'Fis mit Mittelfinger', 'Für schnelle Bindungen zwischen E und Fis den rechten Mittelfinger verwenden.');
add('A4', 'thumb l1 l2 r1 r2 r3',
  'Slur with D', 'Keep the right-hand D fingering in place for a quick slur. This A tends to sound flat.',
  'Bindung mit D', 'Die rechte Hand bleibt beim Wechsel in der D-Griffposition. Dieses A klingt oft etwas zu tief.');
add('A4', 'thumb l1 l2 r1 eb',
  'Slur with F', 'Leave the right index down as you move between F and A.',
  'Bindung mit F', 'Beim Wechsel zwischen F und A den rechten Zeigefinger liegen lassen.');
add('A♯4 A♯5', 'thumbBb l1 eb',
  'Thumb B♭', 'Use the B♭ side of the left thumb key and lift the right index. This suits passages without B natural.',
  'B-Daumengriff', 'Die B-Daumenklappe drücken und den rechten Zeigefinger heben. Das eignet sich für Passagen ohne H.');
add('A♯4 A♯5', 'thumb l1 leverBb eb',
  'B♭ lever', 'Press the small B♭ lever with the right index to alternate quickly with B natural.',
  'B-Hebel', 'Für schnelle Wechsel mit H den kleinen B-Hebel mit dem rechten Zeigefinger drücken.');
add('B4', 'thumb l1 r3 eb',
  'Slur with F♯', 'Keep the right ring finger down when moving to or from F♯.',
  'Bindung mit Fis', 'Beim Wechsel zwischen H und Fis den rechten Ringfinger liegen lassen.');
add('C5', 'l1 r1 r2 r3',
  'Slur with D', 'Leave the three main right-hand keys down for a quick change to D.',
  'Bindung mit D', 'Für einen schnellen Wechsel zum D die drei Hauptklappen der rechten Hand gedrückt halten.');
add('C♯5', 'r1 r2 eb',
  'Slur with E', 'Keep the right index and middle fingers down as you slur between C♯ and E.',
  'Bindung mit E', 'Bei der Bindung zwischen Cis und E den rechten Zeige- und Mittelfinger liegen lassen.');
add('D5', 'thumb l1 l2 l3 r1 r2 r3',
  'D4 harmonic', 'Finger low D and direct the air stream into the next register.',
  'Oberton von d′', 'Das tiefe D greifen und in die nächste Oktave überblasen.');
add('E5', 'thumb l1 l2 l3 r1 r2 trillDs eb',
  'D♯ trill vent', 'Add the D♯ trill key with the right ring finger to help the note speak cleanly.',
  'Dis-Trillerklappe', 'Die Dis-Trillerklappe zusätzlich mit dem rechten Ringfinger drücken, damit das E leichter anspricht.');
add('G5', 'thumb l1 l2 l3 r1 r2 r3 lowc',
  'Low C harmonic', 'Use the low C fingering and overblow to G.',
  'Oberton von c′', 'Das tiefe C greifen und zum G überblasen.');
add('G♯5', 'thumb l1 l2 l3 gsharp r1 r2 r3 csharp',
  'Quiet harmonic', 'Use this low C♯-based fingering for a soft G♯. Keep the left little finger on G♯.',
  'Leiser Oberton', 'Für ein leises Gis vom tiefen Cis-Griff ausgehen. Der linke kleine Finger bleibt auf dem Gis-Hebel.');
add('A5', 'thumb l1 l2 r1 r2 r3',
  'Slur with D5', 'Keep the right-hand D shape for the slur and aim the air stream at A.',
  'Bindung mit d″', 'Beim Binden rechts den D-Griff beibehalten und den Luftstrom auf das A ausrichten.');
add('B5', 'thumb l1 l3 r1 r2 eb',
  'Soft harmonic', 'Try this E-based fingering for a quiet entrance on B.',
  'Leiser Einsatz', 'Für einen leisen Einsatz auf H diesen vom E abgeleiteten Griff ausprobieren.');
add('C6', 'thumb l1 l2 l3 r1 eb',
  'F4 harmonic', 'Overblow the low F fingering to reach C.',
  'Oberton von f′', 'Das tiefe F greifen und zum C überblasen.');
add('C♯6', 'r1 r2 r3',
  'Lower the pitch', 'Press all three main right-hand keys and lift the little finger if the standard C♯ sounds sharp.',
  'Ton tiefer stimmen', 'Klingt Cis mit dem Standardgriff zu hoch, rechts alle drei Hauptklappen drücken und den kleinen Finger heben.');
add('D6', 'thumb l1 l2 l3 eb',
  'G4 harmonic', 'Finger low G and overblow to D.',
  'Oberton von g′', 'Das tiefe G greifen und zum D überblasen.');
add('D♯6', 'thumb l2 l3 gsharp eb',
  'Slur from D6', 'Add the left little finger to the standard high D shape. Check the pitch, which tends to fall.',
  'Bindung von d‴', 'Zum Griff für das hohe D den linken kleinen Finger hinzunehmen. Auf die Intonation achten: Der Ton wird oft zu tief.');
add('E6', 'thumb l1 l2 r1 r2',
  'Firm attack', 'Release the E♭ key for a firm entrance. Listen for a flatter pitch.',
  'Deutlicher Ansatz', 'Für einen deutlichen Einsatz die Es-Klappe loslassen. Der Ton kann dadurch tiefer werden.');
add('F6', 'thumb l1 l3 r1 r3 eb',
  'Lower the pitch', 'Add the right ring finger to lower a sharp F.',
  'Ton tiefer stimmen', 'Klingt das F zu hoch, zusätzlich den rechten Ringfinger aufsetzen.');
add('F♯6', 'thumb l1 l3 r2 eb',
  'Slur with E6', 'Use the right middle finger for the F♯ and keep the thumb on B natural.',
  'Bindung mit e‴', 'Das Fis mit dem rechten Mittelfinger greifen. Der Daumen bleibt auf der H-Daumenklappe.');
add('G6', 'l1 eb',
  'C5 harmonic', 'Overblow the middle C fingering to reach G. Watch for a flat pitch.',
  'Oberton von c″', 'Das mittlere C greifen und zum G überblasen. Darauf achten, dass das G nicht zu tief klingt.');
add('G♯6', 'l2 l3 gsharp r2 r3 eb',
  'Loud passage', 'Add the right middle and ring fingers to lower the pitch when playing loudly.',
  'Laute Passage', 'Beim lauten Spiel zusätzlich den rechten Mittel- und Ringfinger aufsetzen, um den Ton zu senken.');
add('A6', 'thumb l2 r1 r3 csharp',
  'Slur to F or F♯', 'Use the low C♯ lever and the right ring finger for the change.',
  'Bindung zu F oder Fis', 'Für den Wechsel den Hebel für das tiefe Cis und den rechten Ringfinger verwenden.');
add('A♯6', 'thumb l1 r1 trillD',
  'Slur with F or A', 'Add the left index finger to the usual D-trill fingering.',
  'Bindung mit F oder A', 'Zum üblichen Griff mit der D-Trillerklappe den linken Zeigefinger hinzunehmen.');
add('B6', 'thumb r1 trillD trillDs',
  'Lower the pitch', 'Use both trill keys with the right index on its main key. Check the resulting pitch.',
  'Ton tiefer stimmen', 'Beide Trillerklappen drücken. Der rechte Zeigefinger bleibt auf seiner Hauptklappe. Die Tonhöhe prüfen.');
add('C7', 'l1 l2 l3 gsharp r1 r3',
  'Extra support', 'Keep the right ring finger down to help balance the flute.',
  'Mehr Halt', 'Den rechten Ringfinger aufgesetzt lassen, um die Flöte zu stabilisieren.');
add('C7', 'thumb l1 l2 l3 gsharp r1',
  'Add B thumb', 'The B thumb key can improve the pitch, though the tone may feel less open.',
  'Daumen auf H', 'Die H-Daumenklappe kann die Intonation verbessern. Der Klang kann dabei etwas gedeckter werden.');

export function fingeringsFor(title, keys) {
  const options = [{ label: 'Standard', keys, tip: '', de: { label: 'Standardgriff', tip: '' } }, ...(byPitch[title] ?? [])];
  // The guide's T symbol permits either thumb key where another finger already
  // closes the B-flat pad. Keep the dedicated thumb-only B-flat shape above.
  if (!title.startsWith('A♯') && keys.includes('thumb') && (keys.includes('l2') || keys.includes('r1'))) {
    options.push({ label: 'B♭ thumb position', tip: 'You can leave your thumb on B♭ through this note in a B♭ passage.',
      de: { label: 'Daumen auf B', tip: 'In einer Passage mit B kann der Daumen bei diesem Ton auf der B-Daumenklappe bleiben.' },
      keys: keys.map(key => key === 'thumb' ? 'thumbBb' : key) });
  }
  return options;
}
