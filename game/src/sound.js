// All sound is synthesised with WebAudio oscillators: no audio files,
// no network, nothing to load. Each effect is one short envelope.

export function createSound() {
  let context = null;

  function ensure() {
    if (context === null) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  }

  /** One oscillator blip: frequency slides from `from` to `to` over `seconds`. */
  function blip(from, to, seconds, type, gainValue) {
    const audio = ensure();
    if (audio === null) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), now + seconds);
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  }

  /** Two-note chime, a little higher each time it is called in a row. */
  let chimeStep = 0;
  function chime() {
    const base = 520 + chimeStep * 40;
    chimeStep = (chimeStep + 1) % 4;
    blip(base, base, 0.12, 'sine', 0.12);
    window.setTimeout(() => blip(base * 1.5, base * 1.5, 0.18, 'sine', 0.12), 90);
  }

  return {
    /** A soft click for buttons and footsteps between scenes. */
    click() {
      blip(660, 520, 0.06, 'triangle', 0.08);
    },
    /** Picking something up. */
    pickup() {
      chime();
    },
    /** A puzzle solved: a rising three-note arpeggio. */
    solve() {
      blip(392, 392, 0.12, 'sine', 0.12);
      window.setTimeout(() => blip(523, 523, 0.12, 'sine', 0.12), 110);
      window.setTimeout(() => blip(659, 659, 0.22, 'sine', 0.12), 220);
    },
    /** A dull thud for a wrong item or a locked door. */
    deny() {
      blip(180, 90, 0.16, 'square', 0.05);
    },
    /** The beacon lights: a warm swell, then the win arpeggio. */
    win() {
      blip(220, 880, 0.7, 'sine', 0.1);
      window.setTimeout(() => blip(523, 523, 0.16, 'sine', 0.12), 500);
      window.setTimeout(() => blip(659, 659, 0.16, 'sine', 0.12), 640);
      window.setTimeout(() => blip(784, 784, 0.3, 'sine', 0.12), 780);
    },
  };
}
