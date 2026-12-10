/**
 * Synthesizes a gentle celesta / music-box winter chord arpeggio using Web Audio API.
 * Requires zero external audio assets and respects browser autoplay policies.
 */
export function playFestiveChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Warm C-major 9th winter celesta arpeggio: C5, E5, G5, B5, D6, G6
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];

    notes.forEach((freq, idx) => {
      const startTime = now + idx * 0.11;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overtoneGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, startTime);

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.065, startTime + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.6);

      overtoneGain.gain.setValueAtTime(0.0001, startTime);
      overtoneGain.gain.exponentialRampToValueAtTime(0.015, startTime + 0.015);
      overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.65);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      overtone.start(startTime);
      osc.stop(startTime + 1.65);
      overtone.stop(startTime + 0.7);
    });

    setTimeout(() => {
      if (ctx.state !== 'closed') {
        void ctx.close();
      }
    }, 2600);
  } catch {
    // Gracefully ignore if Web Audio is unavailable or blocked
  }
}
