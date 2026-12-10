import test from 'node:test';
import assert from 'node:assert/strict';
import { createNoteTracker, createPitchDetector, pitchIndex } from '../src/pitch.js';

test('flute pitches resolve to the fundamental across registers and reference tunings', () => {
  for (const rate of [44100, 48000, 96000]) {
    const { frameSize, detect } = createPitchDetector(rate);
    for (const reference of [415, 440, 442, 466]) {
      for (const note of [-1, 0, 9, 21, 33, 36, 37]) {
        const cents = -12;
        const hz = reference * 2 ** ((note - 9 + cents / 100) / 12);
        const frame = Float32Array.from({ length: frameSize }, (_, i) => {
          const phase = 2 * Math.PI * hz * i / rate;
          return 0.1 * Math.sin(phase) + 0.12 * Math.sin(2 * phase);
        });
        const measured = detect(frame);
        assert.ok(measured > 0);
        const error = (pitchIndex(measured, reference) - note) * 100 - cents;
        assert.ok(Math.abs(error) < 1, 'Expected sub-cent accuracy for ' + hz + ' Hz');
      }
    }
  }
});

test('silence and unpitched noise clear the reading', () => {
  const { frameSize, detect } = createPitchDetector(48000);
  assert.equal(detect(new Float32Array(frameSize)), null);
  let seed = 1;
  const noise = Float32Array.from({ length: frameSize }, () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return (seed / 2 ** 32 - 0.5) * 0.1;
  });
  assert.equal(detect(noise), null);
});

test('Follow waits for a steady note and responds immediately to recalibration', () => {
  const track = createNoteTracker();
  assert.equal(track(9, 0), null);
  assert.equal(track(9, 75), 9);
  assert.equal(track(9.51, 100), 9);
  assert.equal(track(9.52, 200), 9);
  assert.equal(track(10, 225), 9);
  assert.equal(track(10, 300), 10);
  assert.equal(track(9, 301, true), 9);
  assert.equal(track(null, 325), null);
  assert.equal(track(12, 350), null);
});
