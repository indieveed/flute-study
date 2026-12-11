import { playbackContext } from './audio.js';

const storageKey = 'flute-metronome';
const inRange = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;

function readSettings() {
  const settings = { tempo: 80, meter: 4, volume: 65, accent: true };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (inRange(saved?.tempo, 30, 240)) settings.tempo = saved.tempo;
    if ([3, 4].includes(saved?.meter)) settings.meter = saved.meter;
    if (inRange(saved?.volume, 0, 100)) settings.volume = saved.volume;
    if (typeof saved?.accent === 'boolean') settings.accent = saved.accent;
  } catch { /* Defaults also work when storage is unavailable. */ }
  return settings;
}

// A short noise burst gives the click an attack without a pitch for the tuner
// to lock onto. The seeded noise keeps the percussion sound consistent.
export function fillClick(samples, sampleRate, accented) {
  let seed = 12345678, filtered = 0;
  for (let i = 0; i < samples.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    filtered += (accented ? 0.8 : 0.48) * (noise - filtered);
    const envelope = Math.min(i / (0.001 * sampleRate), 1) * Math.exp(-6 * i / samples.length);
    samples[i] = filtered * envelope * (accented ? 1 : 0.7);
  }
}

function clickBuffer(context, accented) {
  const buffer = context.createBuffer(1, Math.round(0.015 * context.sampleRate), context.sampleRate);
  fillClick(buffer.getChannelData(0), context.sampleRate, accented);
  return buffer;
}

export function setupMetronome() {
  const get = id => document.getElementById(id);
  const toggle = get('metronome-toggle'), strip = get('metronome-strip');
  const disclosure = get('metronome-settings-toggle'), panel = get('metronome-settings');
  const tempo = get('tempo'), meter = get('meter'), volume = get('click-volume'), accent = get('accent');
  const markers = Array.from(get('measure').children);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const settings = readSettings();
  let session;

  function showBeat(beat, beatsPerBar) {
    markers.forEach((marker, index) => {
      marker.hidden = index >= beatsPerBar;
      marker.classList.toggle('upcoming-beat', beat > 0 && index === beat % beatsPerBar);
      if (index + 1 === beat) marker.setAttribute('aria-current', 'step');
      else marker.removeAttribute('aria-current');
    });
  }

  function advance(run, beat) {
    run.beat = beat.number;
    run.beatsPerBar = beat.meter;
    run.lastTime = beat.time;
    run.nextTime = beat.time + 60 / settings.tempo;
    run.displayQueue.push({ number: beat.number, meter: beat.meter, time: beat.onset ?? beat.time });
  }

  // Keep at most one future click queued so edits can still replace it.
  function tick(run) {
    const now = run.context.currentTime;
    if (run.pending && run.pending.time <= now) {
      advance(run, run.pending);
      run.pending = null;
    }
    if (run.pending) return;
    while (run.nextTime <= now + 0.12) {
      const number = run.beat % run.beatsPerBar + 1;
      const beat = { time: run.nextTime, number, meter: number === 1 ? settings.meter : run.beatsPerBar };
      // After a stalled main thread, skip missed clicks without shifting the bar line.
      if (beat.time >= now - 0.05) {
        const click = run.context.createBufferSource();
        click.buffer = settings.accent && number === 1 ? run.downbeat : run.click;
        click.connect(run.output);
        click.onended = () => click.disconnect();
        beat.onset = Math.max(now, beat.time);
        click.start(beat.onset);
        beat.click = click;
      }
      if (beat.time > now) {
        run.pending = beat;
        return;
      }
      advance(run, beat);
    }
  }

  function renderBeat(run) {
    const context = run.context;
    const stamp = context.getOutputTimestamp?.();
    // Map the frame to the sample reaching the output, including device latency.
    const now = stamp?.performanceTime > 0
      ? Math.min(context.currentTime, stamp.contextTime + (performance.now() - stamp.performanceTime) / 1000)
      : context.currentTime;
    const queue = run.displayQueue;
    let current = run.displayBeat;
    while (queue.length && queue[0].time <= now) current = queue.shift();
    if (!current) return;
    if (current !== run.displayBeat) {
      showBeat(current.number, current.meter);
      run.displayBeat = current;
    }
    if (reducedMotion.matches || document.hidden) return;
    const end = queue[0]?.time ?? run.nextTime;
    const fraction = Math.max(0, Math.min(1, (now - current.time) / (end - current.time)));
    markers[current.number % current.meter].style.setProperty('--beat-sweep', fraction + 'turn');
  }

  function frame(run) {
    // A paint can fall between scheduler ticks, directly on a beat boundary.
    if (run.nextTime <= run.context.currentTime) tick(run);
    renderBeat(run);
    run.frame = requestAnimationFrame(() => frame(run));
  }

  function stop(paused = false) {
    if (session) {
      clearInterval(session.timer);
      cancelAnimationFrame(session.frame);
      session.context.removeEventListener('statechange', session.onStateChange);
      session.output.disconnect();
      session = undefined;
    }
    toggle.setAttribute('aria-pressed', 'false');
    strip.hidden = panel.hidden = true;
    disclosure.setAttribute('aria-expanded', 'false');
    get('metronome-paused').hidden = !paused;
    showBeat(0, settings.meter);
  }

  async function start() {
    let run;
    try {
      const context = playbackContext();
      const output = context.createGain();
      output.gain.value = settings.volume / 100;
      output.connect(context.destination);
      run = { context, output, beat: 0, beatsPerBar: settings.meter, displayQueue: [] };
      run.click = clickBuffer(context, false);
      run.downbeat = clickBuffer(context, true);
      session = run;
      run.onStateChange = () => {
        if (session === run && context.state !== 'running' && (run.timer || context.state !== 'suspended')) stop(true);
      };
      context.addEventListener('statechange', run.onStateChange);
      toggle.setAttribute('aria-pressed', 'true');
      get('metronome-paused').hidden = true;
      if (context.state !== 'running') await context.resume();
      if (session !== run) return;
      if (context.state !== 'running') { stop(true); return; }
      strip.hidden = false;
      run.nextTime = context.currentTime;
      frame(run);
      run.timer = setInterval(() => {
        tick(run);
        if (document.hidden) renderBeat(run);
      }, 20);
    } catch {
      if (session === run) stop(true);
    }
  }

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(settings)); } catch { /* Session-only settings. */ }
  }

  function updateTiming(key, value) {
    if (settings[key] === value) return;
    const run = session;
    if (run?.timer) {
      // Commit any beat already heard before replacing a queued beat.
      tick(run);
      if (run.pending) {
        run.pending.click.stop();
        run.pending = null;
      }
      if (key === 'tempo') run.nextTime = Math.max(run.context.currentTime, run.lastTime + 60 / value);
    }
    settings[key] = value;
    if (run?.timer) tick(run);
    save();
  }

  function setTempo(value) {
    if (!inRange(value, 30, 240)) return;
    updateTiming('tempo', value);
    get('tempo-down').disabled = value === 30;
    get('tempo-up').disabled = value === 240;
  }
  tempo.value = settings.tempo;
  setTempo(settings.tempo);
  tempo.oninput = () => setTempo(tempo.valueAsNumber);
  tempo.onblur = () => { tempo.value = settings.tempo; };
  for (const [id, delta] of [['tempo-down', -1], ['tempo-up', 1]]) {
    get(id).onclick = () => {
      setTempo(settings.tempo + delta);
      tempo.value = settings.tempo;
    };
  }
  meter.value = settings.meter;
  meter.onchange = () => updateTiming('meter', Number(meter.value));
  accent.checked = settings.accent;
  accent.onchange = () => updateTiming('accent', accent.checked);
  function displayVolume() {
    const percent = settings.volume + '%';
    volume.setAttribute('aria-valuetext', percent);
    get('click-percent').textContent = percent;
  }
  volume.value = settings.volume;
  displayVolume();
  volume.oninput = () => {
    settings.volume = volume.valueAsNumber;
    if (session) session.output.gain.value = settings.volume / 100;
    displayVolume();
    save();
  };
  disclosure.onclick = () => {
    panel.hidden = !panel.hidden;
    disclosure.setAttribute('aria-expanded', String(!panel.hidden));
  };
  toggle.hidden = false;
  toggle.onclick = () => session ? stop() : start();
  window.addEventListener('pagehide', () => stop());
}
