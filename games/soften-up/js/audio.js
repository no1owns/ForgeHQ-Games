// A single procedural confirmation tone — no audio files, nothing to load.
let audioCtx = null;

export function beep(enabled) {
  if (!enabled) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const a = audioCtx.createGain();
    o.connect(a);
    a.connect(audioCtx.destination);
    o.type = 'sine';
    o.frequency.setValueAtTime(440, audioCtx.currentTime);
    o.frequency.exponentialRampToValueAtTime(660, audioCtx.currentTime + 0.12);
    a.gain.setValueAtTime(0.07, audioCtx.currentTime);
    a.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.22);
    o.start();
    o.stop(audioCtx.currentTime + 0.23);
  } catch (e) {
    // WebAudio can be unavailable or blocked (autoplay policy, older
    // browsers) — sound is a nice-to-have, never a hard requirement.
  }
}
