const wave = (x: number) => Math.sin(Math.PI * 2 * x);
const saw = (x: number) => 2 * (x - Math.floor(x)) - 1;
const chord = [220, 261.63, 329.63, 392];
const pitches = [262, 330, 392, 523, 392, 330, 294, 330];
const bassline = [110, 130.81, 146.83, 98];
const strings = [110, 165, 220, 262, 330];
const ring = (freq: number, t: number) =>
  t < 0
    ? 0
    : Math.exp(-4 * t) * (wave(freq * t) + 0.36 * wave(2.01 * freq * t));
export function music(
  key: string,
  t: number,
  noise: number,
  variation: number,
) {
  const beat = Math.floor(t / 0.4),
    u = t % 0.4,
    v = t % 0.2;
  const note = pitches[beat % 8],
    bass = bassline[beat % 4];
  const kick = wave(60 * u - 4 * Math.exp(-32 * u)) * Math.exp(-13 * u);
  const kit =
    (beat % 2 === 0 ? kick : noise * Math.exp(-18 * u)) +
    0.38 * noise * Math.exp(-65 * v);
  const pad = chord.reduce((sum, f) => sum + wave(f * t), 0) / 4;
  const swell = Math.sin((Math.PI * t) / 2.4);
  const bow =
    chord.reduce(
      (sum, f) => sum + saw(f * t + 0.07 * wave(5 * t)) + saw((f + 1) * t),
      0,
    ) / 6;
  switch (key) {
    case "adsr":
      return (
        wave(330 * t) *
        (t < 0.22
          ? t / 0.22
          : t < 0.52
            ? 1 - (t - 0.22) * 1.8
            : t < 1.4
              ? 0.46
              : 0.46 * (2.4 - t))
      );
    case "foley":
      return (
        (noise * 0.55 + wave((95 + (beat % 2) * 21) * u)) * Math.exp(-24 * u) +
        noise * 0.3 * Math.exp(-15 * Math.abs(u - 0.08))
      );
    case "procedural":
      return (
        ring(note * (1 + variation * 0.3), u) * Math.exp(-variation * 9 * u) +
        variation * 0.23 * ring(note * 2, u)
      );
    case "adaptive":
      return (
        pad * 0.7 +
        (t > 0.8 ? 0.55 * kit : 0) +
        (t > 1.6 ? 0.46 * ring(pitches[Math.floor(t / 0.2) % 8] * 2, v) : 0)
      );
    case "motif":
      return ring(pitches[beat % 3] * (beat < 3 ? 1 : 2), u) * 0.7;
    case "electro":
      return (
        0.75 * kick +
        0.38 * saw(bass * t) * Math.exp(-6 * u) +
        (u > 0.2 ? 0.42 * saw(note * t) : 0)
      );
    case "orchestral":
      return (
        bow * swell +
        0.45 * Math.tanh(wave(bass * u) * 3) * Math.sin((Math.PI * u) / 0.4)
      );
    case "lofi":
      return pad * 0.7 + 0.4 * kit + 0.04 * noise + 0.35 * wave(110 * t);
    case "jazz":
      return (
        pad * 0.65 +
        0.55 * ring(bass, u) +
        0.33 * ring(note * 2, u - 0.264) +
        noise * 0.14 * Math.exp(-26 * u)
      );
    case "rock":
      return (
        0.52 * kit +
        0.54 *
          Math.tanh(4 * (wave(bass * u) + wave(bass * 1.5 * u))) *
          Math.exp(-2 * u)
      );
    case "piano":
      return (
        ring(note, u) * 0.64 + 0.23 * ring(note * 3, u) * Math.exp(-15 * u)
      );
    case "strings":
      return bow * swell;
    case "brass":
      return (
        Math.tanh(2.8 * wave(note * u)) *
        0.75 *
        Math.min(1, u * 19, (0.4 - u) * 22)
      );
    case "flute":
      return (
        (0.75 * wave(note * 2 * t + 0.06 * wave(t * 5)) + 0.07 * noise) *
        Math.sin((Math.PI * u) / 0.4)
      );
    case "drums":
      return kit;
    case "bass":
      return 0.83 * Math.tanh(1.7 * wave(bass * u)) * Math.exp(-4 * u);
    case "guitar":
      return (
        strings.reduce((sum, f, i) => sum + ring(f, (t % 1.2) - i * 0.032), 0) /
        3
      );
    default:
      throw Error("Missing synthesis for " + key);
  }
}

// Each bypass uses the same source, rhythm and duration as the processed cue.
export function effect(key: string, rate: number, dry: boolean) {
  let low = 0,
    mid = 0;
  const stages = new Float32Array(6);
  const tone = (t: number) =>
    0.6 * saw(165 * t) + 0.3 * wave(220 * t) + 0.1 * saw(660 * t);
  return (t: number) => {
    const clean = tone(t);
    const u = t % 0.4;
    low += (clean - low) * (1 - Math.exp((-2 * Math.PI * 320) / rate));
    mid += (clean - mid) * (1 - Math.exp((-2 * Math.PI * 1400) / rate));
    switch (key) {
      case "eq":
        return dry
          ? clean
          : low * 0.25 + (mid - low) * 1.55 + (clean - mid) * 0.75;
      case "highpass":
        return dry ? clean : clean - mid;
      case "bandpass":
        return dry ? clean : (mid - low) * 1.6;
      case "occlude":
        return dry || t < 0.65 || t > 1.9 ? clean : low * 0.4;
      case "compress":
      case "limit": {
        const level = (t % 0.8 < 0.4 ? 0.25 : 1) * Math.exp(-3 * u);
        const gain = dry
          ? level
          : key === "limit"
            ? Math.min(level, 0.37)
            : Math.min(level, 0.25 + Math.max(0, level - 0.25) * 0.21) * 1.6;
        return gain * wave(330 * u);
      }
      case "duck":
        return (
          0.48 * wave(70 * u) * Math.exp(-14 * u) +
          clean * (dry ? 1 : 1 - 0.96 * Math.exp(-9 * u))
        );
      case "crush":
        return dry ? clean : Math.round(clean * 4) / 4;
      case "pitch":
        return dry ? clean : tone(2 * t);
      case "chorus":
        return dry
          ? clean
          : (clean +
              tone(t - 0.022 + 0.002 * wave(t * 0.7)) +
              tone(t - 0.014 + 0.003 * wave(t * 1.1))) /
              3;
      case "flanger":
        return dry
          ? clean
          : (clean + tone(t - 0.0025 - 0.0024 * wave(0.55 * t))) / 2;
      case "phaser": {
        if (dry) return clean;
        const f = Math.tan((Math.PI * (900 + 760 * wave(t * 0.56))) / rate);
        const a = (1 - f) / (1 + f);
        let x = clean;
        for (let j = 0; j < stages.length; j++) {
          const y = stages[j] - a * x;
          stages[j] = x + a * y;
          x = y;
        }
        return (clean + x) * 0.5;
      }
      case "spatial":
        return dry ? clean : clean / (1 + Math.pow(1.7 * (t - 1.2), 2));
      default:
        throw Error("Missing effect " + key);
    }
  };
}
