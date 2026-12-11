import { createPitchDetector } from './pitch.js';

// The caller can stop a session even while the permission prompt is open.
export function listenToMicrophone(onReady, onPitch, onError) {
  let stopped = false, context, stream, timer;
  function stop() {
    stopped = true;
    clearInterval(timer);
    stream?.getTracks().forEach(track => track.stop());
    if (context && context.state !== 'closed') context.close().catch(() => {});
  }
  function fail(reason) {
    if (stopped) return;
    stop();
    onError(reason);
  }

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
      fail('unsupported');
      return;
    }
    // Resume during the gesture, including when a permission prompt takes time.
    context = new AudioContext();
    const resumed = context.resume().catch(() => fail('interrupted'));
    const input = await navigator.mediaDevices.getUserMedia({ audio: {
      channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false
    } });
    if (stopped) {
      input.getTracks().forEach(track => track.stop());
      return;
    }
    stream = input;
    const track = stream.getAudioTracks()[0];
    track.onended = track.onmute = () => fail('interrupted');
    await resumed;
    if (stopped) return;
    if (track.readyState === 'ended' || track.muted || context.state !== 'running') {
      fail('interrupted');
      return;
    }
    context.onstatechange = () => {
      if (context.state !== 'running') fail('interrupted');
    };
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    const detector = createPitchDetector(context.sampleRate);
    analyser.fftSize = detector.frameSize;
    const frame = new Float32Array(analyser.fftSize);
    source.connect(analyser);
    onReady();
    timer = setInterval(() => {
      analyser.getFloatTimeDomainData(frame);
      onPitch(detector.detect(frame), performance.now());
    }, 25);
  }

  start().catch(error => {
    const reasons = { NotAllowedError: 'denied', SecurityError: 'denied', NotFoundError: 'missing' };
    fail(reasons[error.name] || 'interrupted');
  });
  return stop;
}
