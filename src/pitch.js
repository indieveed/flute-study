// YIN's cumulative mean normalized difference rejects aperiodic breath and noise.
// Reuse the difference buffer for every frame of the microphone session.
export function createPitchDetector(sampleRate) {
  const maxLag = Math.ceil(sampleRate / 75);
  const minLag = Math.max(2, Math.floor(sampleRate / 4200));
  const windowSize = Math.ceil(sampleRate * 0.02);
  const difference = new Float64Array(maxLag + 1);
  const frameSize = 2 ** Math.ceil(Math.log2(windowSize + maxLag));

  function detect(frame) {
    const start = frame.length - windowSize - maxLag;
    let energy = 0;
    for (let i = start; i < frame.length; i++) energy += frame[i] * frame[i];
    if (energy < (frame.length - start) * 0.002 ** 2) return null;

    let total = 0;
    let previousScore = 1;
    for (let lag = 1; lag <= maxLag; lag++) {
      let sum = 0;
      for (let i = start; i < start + windowSize; i++) {
        const delta = frame[i] - frame[i + lag];
        sum += delta * delta;
      }
      difference[lag] = sum;
      total += sum;
      const score = total ? sum * lag / total : 1;
      if (lag > minLag && previousScore < 0.13 && score >= previousScore) {
        const left = difference[lag - 2], mid = difference[lag - 1];
        const curvature = left + sum - 2 * mid;
        const offset = curvature > 0 ? (left - sum) / (2 * curvature) : 0;
        return sampleRate / (lag - 1 + Math.max(-1, Math.min(1, offset)));
      }
      previousScore = score;
    }
    return null;
  }
  return { frameSize, detect };
}

// Pitch coordinates use the fingering chart's index: C4 = 0 and A4 = 9.
export function pitchIndex(hz, reference) {
  return 9 + 12 * Math.log2(hz / reference);
}

export function createNoteTracker() {
  let stable = null, candidate = null, since = 0;
  return function track(pitch, time, referenceChanged = false) {
    if (pitch === null) {
      stable = candidate = null;
      return null;
    }
    // A small margin around the semitone boundary avoids chatter on a long tone.
    const nearest = !referenceChanged && stable !== null && Math.abs(pitch - stable) <= 0.54
      ? stable : Math.round(pitch);
    if (candidate !== nearest) {
      candidate = nearest;
      since = time;
    }
    if (referenceChanged || time - since >= 65) stable = candidate;
    return stable;
  };
}
