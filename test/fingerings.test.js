import test from 'node:test';
import assert from 'node:assert/strict';
import { choiceIndex, contacts, fingeringText, notes, referenceFor } from '../src/fingerings.js';
import { displayPitch } from '../src/language.js';
import data from '../src/data/fingerings.json' with { type: 'json' };

test('the bundled chart covers the piano and supplies displayable, sourced choices', () => {
  assert.equal(data.schemaVersion, 1);
  assert.equal(notes.length, 37);
  const ids = new Set();
  for (const [index, note] of notes.entries()) {
    assert.equal(data.notes[index].midi, 60 + index);
    assert.equal(note.fingerings[0].variant, 'standard');
    const shapes = new Set();
    for (const [i, item] of note.fingerings.entries()) {
      assert.ok(item.id && !ids.has(item.id));
      ids.add(item.id);
      assert.equal(choiceIndex(note, item.id), i);
      const shape = [...item.keys].sort().join(' ');
      assert.ok(shape && !shapes.has(shape));
      shapes.add(shape);
      assert.ok(item.keys.every(key => Object.hasOwn(contacts, key)));
      assert.match(referenceFor(item), /^https:\/\/.+\.pdf#page=[1-9]\d*$/);
      assert.ok(item.location);
      for (const lang of ['en', 'de', 'it', 'ru']) {
        assert.ok(displayPitch(note, lang).title);
        const { label, tip } = fingeringText(item, lang);
        assert.ok(label.trim());
        assert.equal(Boolean(tip.trim()), i > 0);
      }
    }
  }
  assert.equal(ids.size, 81);
});

test('legacy captions resolve within their pitch and retired choices reset to standard', () => {
  const restore = (title, saved) => {
    const note = notes.find(n => n.title === title);
    return note.fingerings[choiceIndex(note, saved)].variant;
  };
  assert.equal(restore('G♯5', 'B♭ thumb position'), 'trill-ab');
  assert.equal(restore('G5', 'B♭ thumb position'), 'thumb-position');
  assert.equal(restore('A4', 'Slur with F'), 'trill-a');
  assert.equal(restore('A4', 'Slur with D'), 'standard');
  assert.equal(restore('F6', 'Lower the pitch'), 'trill-f');
  assert.equal(restore('B6', 'Lower the pitch'), 'standard');
  assert.equal(restore('A♯4', 'B♭ lever'), 'lever-bb');
  assert.equal(restore('C7', 'Extra support'), 'standard');
  assert.equal(restore('C4', null), 'standard');
});
