// VELA DRIFT — sound: two small WebAudio cues, nothing more. One job: make
// a scan answer and a burn rumble, with no audio files and no network.

let audioCtx = null;

function ctx() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, gain) {
  const ac = ctx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // Sound is garnish: a blocked AudioContext never breaks the game.
  }
}

// A scan answers: two rising pings, like a sonar return.
export function playScanPing() {
  tone(880, 0.18, 'sine', 0.08);
  setTimeout(() => tone(1318, 0.26, 'sine', 0.06), 120);
}

// A burn rumbles: a low sawtooth swell under the thrust.
export function playBurnRumble() {
  tone(70, 0.7, 'sawtooth', 0.05);
  setTimeout(() => tone(110, 0.5, 'sawtooth', 0.04), 150);
}

// A discovery lands: a short major triad, quiet.
export function playDiscovery() {
  tone(523, 0.15, 'triangle', 0.06);
  setTimeout(() => tone(659, 0.15, 'triangle', 0.06), 90);
  setTimeout(() => tone(784, 0.3, 'triangle', 0.06), 180);
}
