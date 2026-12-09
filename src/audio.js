// The recording contains consecutive semitones starting at C4.
// Each 1.5-second performance is followed by 0.1 seconds of silence.
const noteDuration = 1.5;
const noteSpacing = 1.6;
let context;
let recording;
let voice;
let request = 0;

async function loadRecording() {
  const response = await fetch('./assets/flute-notes.mp3');
  if (!response.ok) throw new Error('Could not load flute recording');
  return context.decodeAudioData(await response.arrayBuffer());
}

export function stopPreview() {
  request++;
  if (!voice) return;
  const now = context.currentTime;
  voice.gain.gain.setValueAtTime(1, now);
  voice.gain.gain.linearRampToValueAtTime(0, now + 0.02);
  voice.source.stop(now + 0.02);
  voice = undefined;
}

export async function playPreview(index) {
  stopPreview();
  const ticket = request;
  context ??= new AudioContext();
  // Resume during the key press, before waiting for the first download.
  const resume = context.state === 'running' ? undefined : context.resume();
  recording ??= loadRecording().catch(error => {
    recording = undefined;
    throw error;
  });
  const [buffer] = await Promise.all([recording, resume]);
  if (ticket !== request) return;

  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  source.connect(gain).connect(context.destination);
  source.onended = () => {
    source.disconnect();
    gain.disconnect();
    if (voice?.source === source) voice = undefined;
  };
  voice = { source, gain };
  source.start(context.currentTime, index * noteSpacing, noteDuration);
}
