// The recording contains consecutive semitones starting at C4.
// Each 1.5-second performance is followed by 0.1 seconds of silence.
const noteDuration = 1.5;
const noteSpacing = 1.6;
let context;
let recording;
let output;
let volume = 1;
let voice;
let request = 0;

export function playbackContext() {
  context ??= new AudioContext();
  return context;
}

async function loadRecording() {
  const response = await fetch('./assets/flute-notes.mp3');
  if (!response.ok) throw new Error('Could not load flute recording');
  return context.decodeAudioData(await response.arrayBuffer());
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
  for (const source of voice.sources) source.stop(now + 0.05);
  voice = undefined;
}

function startVoice(sources, level, root, start) {
  const gain = context.createGain();
  const now = context.currentTime;
  if (!output) {
    output = context.createGain();
    output.gain.value = volume;
    output.connect(context.destination);
  }
  gain.connect(output);
  gain.gain.setValueAtTime(0, now);
  gain.gain.setTargetAtTime(level, now, 0.012);
  const current = { sources, gain, root };
  let remaining = sources.length;
  for (const source of sources) {
    source.connect(gain);
    source.onended = () => {
      source.disconnect();
      if (--remaining === 0) {
        gain.disconnect();
        if (voice === current) voice = undefined;
      }
    };
    start(source, now);
  }
  voice = current;
}

export async function playNote(index, mode, reference) {
  // Voice the drone in C3–B3 under the flute, independent of its register.
  const root = mode === 'drone' ? reference * 2 ** ((index % 12 - 21) / 12) : null;
  if (root !== null && voice?.root === root && context.state === 'running') return;
  stopPlayback();
  if (mode === 'off') return;
  const ticket = request;
  try {
    playbackContext();
    const resume = context.state === 'running' ? undefined : context.resume();
    if (mode === 'drone') {
      await resume;
      if (ticket !== request) return;
      const tones = [1, 1.5, 2].map(ratio => {
        const tone = context.createOscillator();
        tone.type = 'sine';
        tone.frequency.value = root * ratio;
        return tone;
      });
      startVoice(tones, 0.09, root, (tone, now) => tone.start(now));
    } else {
      recording ??= loadRecording().catch(error => {
        recording = undefined;
        throw error;
      });
      const [buffer] = await Promise.all([recording, resume]);
      if (ticket !== request) return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      startVoice([source], 1, null, (note, now) => note.start(now, index * noteSpacing, noteDuration));
    }
  } catch (error) {
    if (ticket === request) throw error;
  }
}
