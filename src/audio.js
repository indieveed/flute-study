// The recording contains consecutive semitones starting at C4.
// Each 1.5-second performance is followed by 0.1 seconds of silence.
const noteDuration = 1.5;
const noteSpacing = 1.6;
// One two-second performance per semitone, C2 through B3. Each sustain
// loops from its own phase-matched point (milliseconds) to the end of the take.
const celloSampleLength = 2;
const celloLoopStartMs = [
  776, 744, 786, 740, 798, 420, 605, 776, 584, 418, 747, 428,
  578, 809, 699, 573, 774, 808, 675, 678, 695, 673, 464, 453
];
let context;
const recordings = new Map();
let output;
let droneFilter;
let volume = 1;
let voice;
let request = 0;

export function playbackContext() {
  context ??= new AudioContext();
  return context;
}

async function loadRecording(file) {
  const response = await fetch('./assets/' + file);
  if (!response.ok) throw new Error('Could not load ' + file);
  return context.decodeAudioData(await response.arrayBuffer());
}

function recordingFor(file) {
  if (!recordings.has(file)) {
    recordings.set(file, loadRecording(file).catch(error => {
      recordings.delete(file);
      throw error;
    }));
  }
  return recordings.get(file);
}

function celloTone(buffer, note, rate) {
  const offset = note * celloSampleLength;
  const tone = context.createBufferSource();
  tone.buffer = buffer;
  tone.playbackRate.value = rate;
  tone.loop = true;
  tone.loopStart = offset + celloLoopStartMs[note] / 1000;
  tone.loopEnd = offset + celloSampleLength;
  return { source: tone, offset };
}

export function setVolume(value) {
  volume = value;
  if (output) output.gain.setTargetAtTime(volume, context.currentTime, 0.01);
}

export function stopPlayback() {
  request++;
  if (!voice) return;
  const now = context.currentTime;
  voice.gain.gain.setTargetAtTime(0, now, 0.008);
  for (const { source } of voice.tones) source.stop(now + 0.05);
  voice = undefined;
}

function startVoice(tones, level, root, duration) {
  const gain = context.createGain();
  const now = context.currentTime;
  if (!output) {
    output = context.createGain();
    output.gain.value = volume;
    output.connect(context.destination);
  }
  if (root !== null && !droneFilter) {
    droneFilter = context.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 3600;
    // Web Audio expresses low-pass Q in dB. A Butterworth response has no resonant peak.
    droneFilter.Q.value = -3.01;
    droneFilter.connect(output);
  }
  gain.connect(root === null ? output : droneFilter);
  gain.gain.setValueAtTime(0, now);
  gain.gain.setTargetAtTime(level, now, 0.012);
  const current = { tones, gain, root };
  let remaining = tones.length;
  for (const { source, offset } of tones) {
    source.connect(gain);
    source.onended = () => {
      source.disconnect();
      if (--remaining === 0) {
        gain.disconnect();
        if (voice === current) voice = undefined;
      }
    };
    source.start(now, offset, duration);
  }
  voice = current;
}

export async function playNote(index, mode, reference) {
  // C2 is 33 semitones below A4. Keep the bass in C2–B2 across flute registers.
  const root = mode === 'drone' ? reference * 2 ** ((index % 12 - 33) / 12) : null;
  if (root !== null && voice?.root === root && context.state === 'running') return;
  stopPlayback();
  if (mode === 'off') return;
  const ticket = request;
  try {
    playbackContext();
    const resume = context.state === 'running' ? undefined : context.resume();
    const file = mode === 'drone' ? 'cello-drone.flac' : 'flute-notes.mp3';
    const [buffer] = await Promise.all([recordingFor(file), resume]);
    if (ticket !== request) return;
    if (mode === 'drone') {
      const bass = index % 12;
      const rate = reference / 440;
      // Raise the recorded fifth by about two cents for a pure 3:2 interval.
      const fifthRate = rate * 1.5 / 2 ** (7 / 12);
      const tones = [
        celloTone(buffer, bass, rate),
        celloTone(buffer, bass + 7, fifthRate),
        celloTone(buffer, bass + 12, rate)
      ];
      startVoice(tones, 0.45, root);
    } else {
      const source = context.createBufferSource();
      source.buffer = buffer;
      startVoice([{ source, offset: index * noteSpacing }], 1, null, noteDuration);
    }
  } catch (error) {
    if (ticket === request) throw error;
  }
}
