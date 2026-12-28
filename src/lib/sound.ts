// Realistic wooden chess piece acoustics modeled in Web Audio API (no synth pitch sweeps)

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

/**
 * Generates a short wooden impact impulse buffer:
 * - sharp 2ms wood-on-wood contact transient
 * - dual-mode hollow board resonance (low ~175Hz + mid ~420Hz)
 */
function createWoodHitBuffer(
  ctx: AudioContext,
  options: {
    lowFreq: number;
    midFreq: number;
    durationSec: number;
    clickBright: number;
  }
): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * options.durationSec);
  const buffer = ctx.createBuffer(1, len, sr);
  const data = buffer.getChannelData(0);

  let lp = 0;
  for (let i = 0; i < len; i++) {
    const t = i / sr;
    // Fast initial contact click (first ~3ms)
    const clickEnv = Math.exp(-t / 0.0018);
    const white = Math.random() * 2 - 1;
    lp = lp * 0.55 + white * 0.45;
    const click = (white * options.clickBright + lp * 0.5) * clickEnv;

    // Two fixed wooden resonance modes (no pitch sweep)
    const lowMode =
      Math.sin(2 * Math.PI * options.lowFreq * t) * Math.exp(-t / 0.018);
    const midMode =
      Math.sin(2 * Math.PI * options.midFreq * t) * Math.exp(-t / 0.009);

    const sample = click * 0.45 + lowMode * 0.52 + midMode * 0.25;
    data[i] = Math.max(-1, Math.min(1, sample));
  }

  return buffer;
}

function playBufferAt(
  ctx: AudioContext,
  buffer: AudioBuffer,
  delaySec: number,
  gainVal: number
): void {
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(2600, ctx.currentTime + delaySec);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainVal, ctx.currentTime + delaySec);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(ctx.currentTime + delaySec);
}

export function playChessSound(
  type: "move" | "capture" | "castle" | "check" | "gameover"
): void {
  try {
    const ctx = getContext();
    if (!ctx) return;

    if (type === "move") {
      const buf = createWoodHitBuffer(ctx, {
        lowFreq: 168,
        midFreq: 410,
        durationSec: 0.075,
        clickBright: 0.65,
      });
      playBufferAt(ctx, buf, 0, 0.7);
    } else if (type === "capture") {
      const hit1 = createWoodHitBuffer(ctx, {
        lowFreq: 210,
        midFreq: 540,
        durationSec: 0.08,
        clickBright: 0.95,
      });
      const hit2 = createWoodHitBuffer(ctx, {
        lowFreq: 155,
        midFreq: 380,
        durationSec: 0.06,
        clickBright: 0.5,
      });
      playBufferAt(ctx, hit1, 0, 0.8);
      playBufferAt(ctx, hit2, 0.022, 0.42);
    } else if (type === "castle") {
      const tap1 = createWoodHitBuffer(ctx, {
        lowFreq: 168,
        midFreq: 410,
        durationSec: 0.07,
        clickBright: 0.65,
      });
      const tap2 = createWoodHitBuffer(ctx, {
        lowFreq: 185,
        midFreq: 440,
        durationSec: 0.07,
        clickBright: 0.65,
      });
      playBufferAt(ctx, tap1, 0, 0.65);
      playBufferAt(ctx, tap2, 0.095, 0.65);
    } else if (type === "check") {
      const wood = createWoodHitBuffer(ctx, {
        lowFreq: 185,
        midFreq: 460,
        durationSec: 0.075,
        clickBright: 0.75,
      });
      playBufferAt(ctx, wood, 0, 0.7);

      // Subtle, crisp check alert harmonic
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(740, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } else {
      const wood = createWoodHitBuffer(ctx, {
        lowFreq: 160,
        midFreq: 390,
        durationSec: 0.08,
        clickBright: 0.6,
      });
      playBufferAt(ctx, wood, 0, 0.6);

      const now = ctx.currentTime;
      [440, 554.37].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + 0.04 + i * 0.08;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.11, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.26);
      });
    }
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}
