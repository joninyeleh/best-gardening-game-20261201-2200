// Tiny WebAudio bleeps for plant / water / harvest / coin.
// Synthesised at runtime — no audio files, no network.

let audioContext = null;
let muted = false;

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (muted) return null;
  try {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') void audioContext.resume();
    return audioContext;
  } catch {
    return null;
  }
}

export function playTone(frequency, durationMs, type = 'sine', volume = 0.08) {
  const ctx = ensureContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationMs / 1000);
  } catch {
    // Sound is garnish; a blocked AudioContext must never break the game.
  }
}

export const soundPlant = () => playTone(520, 120, 'triangle');
export const soundWater = () => { playTone(300, 160, 'sine', 0.06); setTimeout(() => playTone(240, 160, 'sine', 0.05), 90); };
export const soundHarvest = () => { playTone(660, 100, 'triangle'); setTimeout(() => playTone(880, 140, 'triangle'), 90); };
export const soundCoin = () => { playTone(990, 90, 'square', 0.05); setTimeout(() => playTone(1320, 160, 'square', 0.05), 80); };
export const soundSeason = () => { playTone(440, 140, 'sine'); setTimeout(() => playTone(554, 140, 'sine'), 120); setTimeout(() => playTone(659, 200, 'sine'), 240); };
