// Selected concert-flute alternatives from the Woodwind Fingering Guide.
// Each combination is a complete set of contacts, including its thumb and foot key.
const byPitch = {};
function add(pitches, label, tip, pattern) {
  const fingering = { label, tip, keys: pattern.split(' ') };
  for (const pitch of pitches.split(' ')) (byPitch[pitch] ??= []).push(fingering);
}

add('F♯4 F♯5', 'Middle-finger F♯', 'Use the right middle finger for a quick slur between E and F♯.', 'thumb l1 l2 l3 r2 eb');
add('A4', 'Slur with D', 'Keep the right-hand D fingering in place for a quick slur. This A tends to sound flat.', 'thumb l1 l2 r1 r2 r3');
add('A4', 'Slur with F', 'Leave the right index down as you move between F and A.', 'thumb l1 l2 r1 eb');
add('A♯4 A♯5', 'Thumb B♭', 'Use the B♭ side of the left thumb key and lift the right index. This suits passages without B natural.', 'thumbBb l1 eb');
add('A♯4 A♯5', 'B♭ lever', 'Press the small B♭ lever with the right index to alternate quickly with B natural.', 'thumb l1 leverBb eb');
add('B4', 'Slur with F♯', 'Keep the right ring finger down when moving to or from F♯.', 'thumb l1 r3 eb');
add('C5', 'Slur with D', 'Leave the three main right-hand keys down for a quick change to D.', 'l1 r1 r2 r3');
add('C♯5', 'Slur with E', 'Keep the right index and middle fingers down as you slur between C♯ and E.', 'r1 r2 eb');
add('D5', 'D4 harmonic', 'Finger low D and direct the air stream into the next register.', 'thumb l1 l2 l3 r1 r2 r3');
add('E5', 'D♯ trill vent', 'Add the D♯ trill key with the right ring finger to help the note speak cleanly.', 'thumb l1 l2 l3 r1 r2 trillDs eb');
add('G5', 'Low C harmonic', 'Use the low C fingering and overblow to G.', 'thumb l1 l2 l3 r1 r2 r3 lowc');
add('G♯5', 'Quiet harmonic', 'Use this low C♯-based fingering for a soft G♯. Keep the left little finger on G♯.', 'thumb l1 l2 l3 gsharp r1 r2 r3 csharp');
add('A5', 'Slur with D5', 'Keep the right-hand D shape for the slur and aim the air stream at A.', 'thumb l1 l2 r1 r2 r3');
add('B5', 'Soft harmonic', 'Try this E-based fingering for a quiet entrance on B.', 'thumb l1 l3 r1 r2 eb');
add('C6', 'F4 harmonic', 'Overblow the low F fingering to reach C.', 'thumb l1 l2 l3 r1 eb');
add('C♯6', 'Lower the pitch', 'Press all three main right-hand keys and lift the little finger if the standard C♯ sounds sharp.', 'r1 r2 r3');
add('D6', 'G4 harmonic', 'Finger low G and overblow to D.', 'thumb l1 l2 l3 eb');
add('D♯6', 'Slur from D6', 'Add the left little finger to the standard high D shape. Check the pitch, which tends to fall.', 'thumb l2 l3 gsharp eb');
add('E6', 'Firm attack', 'Release the E♭ key for a firm entrance. Listen for a flatter pitch.', 'thumb l1 l2 r1 r2');
add('F6', 'Lower the pitch', 'Add the right ring finger to lower a sharp F.', 'thumb l1 l3 r1 r3 eb');
add('F♯6', 'Slur with E6', 'Use the right middle finger for the F♯ and keep the thumb on B natural.', 'thumb l1 l3 r2 eb');
add('G6', 'C5 harmonic', 'Overblow the middle C fingering to reach G. Watch for a flat pitch.', 'l1 eb');
add('G♯6', 'Loud passage', 'Add the right middle and ring fingers to lower the pitch when playing loudly.', 'l2 l3 gsharp r2 r3 eb');
add('A6', 'Slur to F or F♯', 'Use the low C♯ lever and the right ring finger for the change.', 'thumb l2 r1 r3 csharp');
add('A♯6', 'Slur with F or A', 'Add the left index finger to the usual D-trill fingering.', 'thumb l1 r1 trillD');
add('B6', 'Lower the pitch', 'Use both trill keys with the right index on its main key. Check the resulting pitch.', 'thumb r1 trillD trillDs');
add('C7', 'Extra support', 'Keep the right ring finger down to help balance the flute.', 'l1 l2 l3 gsharp r1 r3');
add('C7', 'Add B thumb', 'The B thumb key can improve the pitch, though the tone may feel less open.', 'thumb l1 l2 l3 gsharp r1');

export function fingeringsFor(title, keys) {
  const options = [{ label: 'Standard', keys, tip: '' }, ...(byPitch[title] ?? [])];
  // The guide's T symbol permits either thumb key where another finger already
  // closes the B-flat pad. Keep the dedicated thumb-only B-flat shape above.
  if (!title.startsWith('A♯') && keys.includes('thumb') && (keys.includes('l2') || keys.includes('r1'))) {
    options.push({ label: 'B♭ thumb position', tip: 'You can leave your thumb on B♭ through this note in a B♭ passage.',
      keys: keys.map(key => key === 'thumb' ? 'thumbBb' : key) });
  }
  return options;
}
