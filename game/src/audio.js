// Tiny WebAudio bleeps — no audio files, everything is an oscillator blip.
let ctx = null;
function ensureContext() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } } return ctx; }
export function playBlip(freq = 660, seconds = 0.08, type = 'sine', gainValue = 0.05) {
  const ac = ensureContext(); if (!ac) return;
  const osc = ac.createOscillator(); const gain = ac.createGain();
  osc.type = type; osc.frequency.value = freq; gain.gain.value = gainValue;
  osc.connect(gain); gain.connect(ac.destination); osc.start();
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds); osc.stop(ac.currentTime + seconds);
}
export function playDiscoveryChime() { playBlip(740, 0.1); setTimeout(() => playBlip(988, 0.14), 70); }
export function playWarningBuzz() { playBlip(160, 0.16, 'sawtooth', 0.06); }
