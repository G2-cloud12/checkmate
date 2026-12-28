// Authentic wooden Chess.com-style sound synthesis via Web Audio API

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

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

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.012));
  }
  noiseBuffer = buffer;
  return buffer;
}

function playWoodTap(
  ctx: AudioContext,
  bodyStartHz: number,
  bodyEndHz: number,
  tapFilterHz: number,
  volume: number,
  duration: number
): void {
  const now = ctx.currentTime;

  // 1. Low wooden body thud
  const osc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(bodyStartHz, now);
  osc.frequency.exponentialRampToValueAtTime(bodyEndHz, now + duration);
  bodyGain.gain.setValueAtTime(volume, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.01);

  // 2. Crisp wood-on-wood transient click
  const noise = ctx.createBufferSource();
  noise.buffer = getNoiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(tapFilterHz, now);
  filter.Q.setValueAtTime(2.2, now);
  const tapGain = ctx.createGain();
  tapGain.gain.setValueAtTime(volume * 0.9, now);
  tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);
  noise.connect(filter);
  filter.connect(tapGain);
  tapGain.connect(ctx.destination);
  noise.start(now);
}

export function playChessSound(
  type: "move" | "capture" | "check" | "gameover"
): void {
  try {
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (type === "move") {
      playWoodTap(ctx, 165, 62, 920, 0.32, 0.055);
    } else if (type === "capture") {
      playWoodTap(ctx, 230, 75, 1450, 0.42, 0.075);
    } else if (type === "check") {
      playWoodTap(ctx, 185, 70, 1100, 0.28, 0.055);
      // Crisp alert chime
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.16);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } else {
      playWoodTap(ctx, 160, 60, 850, 0.25, 0.06);
      [440, 554.37].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + idx * 0.07;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.14, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.25);
      });
    }
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}
