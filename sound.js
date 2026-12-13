// The sounds of the story's own things: the relay arm clicks, the dock bell rings, the clock
// ticks. Nothing else makes a sound: no sound for right or wrong, none for a finished challenge
// (docs/DECISOES.md, 2026-12-13). Made by the browser, no sound files. Each one follows a press.
const soundKey = 'computer-workshop:sound';
let context;
let enabled = readSound();

function readSound() {
  try { return globalThis.localStorage?.getItem(soundKey) !== 'off'; } catch { return true; }
}

export const soundOn = () => enabled;

export function setSound(on) {
  enabled = Boolean(on);
  try { globalThis.localStorage?.setItem(soundKey, enabled ? 'on' : 'off'); } catch { /* Kept for this visit. */ }
}

// Each note: [frequency, start, length, volume, wave], times in seconds.
export const notes = {
  click: [[190, 0, 0.035, 0.14, 'square']],
  bell: [[1320, 0, 0.7, 0.1], [2640, 0, 0.35, 0.03], [1320, 0.22, 0.6, 0.07]],
  tick: [[1760, 0, 0.06, 0.08, 'triangle']]
};

export function play(name) {
  const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!enabled || !Audio) return false;
  try {
    context ??= new Audio();
    if (context.state === 'suspended') context.resume();
    const now = context.currentTime;
    for (const [frequency, start, length, volume, wave = 'sine'] of notes[name]) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = wave;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(volume, now + start);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + length);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(now + start);
      oscillator.stop(now + start + length);
    }
    return true;
  } catch {
    return false; // The workshop works the same without sound.
  }
}
