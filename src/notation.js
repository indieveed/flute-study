const svgNamespace = 'http://www.w3.org/2000/svg';
const glyphs = { head: '\uE0A4', '♯': '\uE262', '♭': '\uE260' };
const letters = 'CDEFGAB';

function line(x1, y1, x2, y2) {
  const path = document.createElementNS(svgNamespace, 'path');
  path.setAttribute('d', `M${x1} ${y1}L${x2} ${y2}`);
  path.setAttribute('class', 'staff-lines');
  return path;
}

function textAt(x, y, text, className) {
  const symbol = document.createElementNS(svgNamespace, 'text');
  symbol.setAttribute('x', x);
  symbol.setAttribute('y', y);
  symbol.setAttribute('class', className);
  symbol.textContent = text;
  return symbol;
}

export function showPitch(note, display, copy) {
  const staff = document.getElementById('staff');
  const pitches = [note.title, note.alternate].filter(Boolean);
  if (note.name === 'A♯' && display.name === 'b') pitches.reverse();
  staff.setAttribute('aria-label', copy.staff + [display.title, display.alternate].filter(Boolean).join(copy.or));
  const symbols = document.getElementById('staff-pitches');
  symbols.replaceChildren();
  const ottava = note.octave === 7 || (note.octave === 6 && ['A', 'B'].includes(note.name[0]));
  if (ottava) {
    symbols.append(textAt(54, 15, '8va', 'ottava'), line(76, 11, 130, 11), line(130, 11, 130, 16));
  }
  for (const [i, pitch] of pitches.entries()) {
    // E4 is the bottom line. Each letter moves half a staff space (4 units).
    const octave = Number(pitch.at(-1)) - Number(ottava);
    const step = (octave - 4) * 7 + letters.indexOf(pitch[0]) - letters.indexOf('E');
    const y = 79 - 4 * step;
    const x = pitches.length === 1 ? 80 : 62 + 48 * i;
    for (let ledger = 10; ledger <= step; ledger += 2) symbols.append(line(x - 4, 79 - 4 * ledger, x + 14, 79 - 4 * ledger));
    for (let ledger = -2; ledger >= step; ledger -= 2) symbols.append(line(x - 4, 79 - 4 * ledger, x + 14, 79 - 4 * ledger));
    if (glyphs[pitch[1]]) symbols.append(textAt(x - 11, y, glyphs[pitch[1]], 'music-symbol accidental'));
    symbols.append(textAt(x, y, glyphs.head, 'music-symbol notehead'));
    const up = step < 4;
    const stemX = up ? x + 9.2 : x + .6;
    symbols.append(line(stemX, y + (up ? -1 : 1), stemX, y + (up ? -28 : 28)));
  }
}

function fillKeys(chart, pressedKeys) {
  for (const shape of chart.querySelectorAll('[data-key]')) {
    shape.classList.toggle('pressed', pressedKeys.includes(shape.dataset.key));
  }
}

export function keyPreview(pressedKeys) {
  const preview = document.getElementById('key-chart').cloneNode(true);
  preview.removeAttribute('id');
  preview.removeAttribute('aria-label');
  preview.setAttribute('aria-hidden', 'true');
  preview.setAttribute('class', 'key-preview');
  fillKeys(preview, pressedKeys);
  return preview;
}

export function showKeyChart(description, pressedKeys) {
  const chart = document.getElementById('key-chart');
  chart.setAttribute('aria-label', description);
  fillKeys(chart, pressedKeys);
}
