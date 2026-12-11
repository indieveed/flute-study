import test from 'node:test';
import assert from 'node:assert/strict';
import { fillClick } from '../src/metronome.js';
import { createPitchDetector } from '../src/pitch.js';

test('ordinary and accented clicks remain unpitched as they cross tuner analysis frames', () => {
  for (const rate of [44100, 48000]) {
    const detector = createPitchDetector(rate);
    for (const accented of [false, true]) {
      const click = new Float32Array(Math.round(rate * 0.015));
      fillClick(click, rate, accented);
      assert.ok(click.some(sample => Math.abs(sample) > 0.1));
      const recording = new Float32Array(2 * detector.frameSize + click.length);
      recording.set(click, detector.frameSize);
      for (let start = 0; start + detector.frameSize <= recording.length; start += 13) {
        const frame = recording.subarray(start, start + detector.frameSize);
        assert.equal(detector.detect(frame), null);
      }
    }
  }
});
