import { music, effect } from "./synthesis";
let context: AudioContext | undefined;
let room: ConvolverNode | undefined;
let current: AudioBufferSourceNode | undefined;
export function stop() {
  room?.disconnect();
  room = undefined;
  if (current) {
    current.onended = null;
    current.stop();
    current = undefined;
  }
}
const tau = 2 * Math.PI;
const sin = (cycles: number) => Math.sin(tau * cycles);
const scale = [262, 330, 392, 523, 392, 330, 262, 330];
export function play(
  key: string,
  done: () => void,
  dry = false,
  processing = false,
) {
  stop();
  const ctx = (context ??= new AudioContext());
  void ctx.resume();
  const rate = ctx.sampleRate;
  const duration = 2.4;
  const buffer = ctx.createBuffer(2, rate * duration, rate);
  const left = buffer.getChannelData(0),
    right = buffer.getChannelData(1);
  let filtered = 0;
  const processSample = effect(key, rate, dry);
  const variation = Array.from({ length: 7 }, () => Math.random());
  for (let i = 0; i < left.length; i++) {
    const t = i / rate,
      p = t * 220;
    const noise = Math.random() * 2 - 1;
    const attack = Math.min(1, t * 120);
    const swell = Math.sin((Math.PI * t) / duration);
    const pluck = (s: number) => (s < 0 ? 0 : sin(440 * s) * Math.exp(-8 * s));
    const saw = 2 * (p % 1) - 1;
    let sample = sin(p),
      pan = 0;
    switch (key) {
      case "sine":
        break;
      case "triangle":
        sample = 2 * Math.abs(saw) - 1;
        break;
      case "sawtooth":
        sample = saw * 0.65;
        break;
      case "square":
        sample = Math.sign(sample) * 0.52;
        break;
      case "noise":
        sample = noise * 0.42;
        break;
      case "pluck":
        sample = pluck(t) + pluck(t - 0.8) + pluck(t - 1.6);
        break;
      case "pad":
        sample = (swell * (sin(p) + sin(t * 330) + sin(t * 440.8))) / 3;
        break;
      case "impact":
        sample =
          (sin(65 * t - 9 * Math.exp(-20 * t)) + noise * Math.exp(-70 * t)) *
          Math.exp(-5 * t);
        break;
      case "rise":
        sample = (sin(100 * t + 150 * t * t) * t) / duration;
        break;
      case "coin":
        sample =
          t < 0.11
            ? sin(t * 660)
            : sin((t - 0.11) * 990) * Math.exp(-5 * (t - 0.11));
        break;
      case "fail":
        sample =
          Math.tanh(3 * sin(t < 0.23 ? t * 200 : t * 125)) * Math.exp(-3 * t);
        break;
      case "reverb":
        sample = pluck(t);
        break;
      case "delay":
        sample = dry ? pluck(t) : pluck(t % 0.3) * 0.65 ** Math.floor(t / 0.3);
        break;
      case "pan":
        pan = dry ? 0 : -Math.cos((Math.PI * t) / duration);
        break;
      case "drive":
        sample = dry ? sin(p) : Math.tanh(sin(p) * (1 + 10 * t)) * 0.65;
        break;
      case "filter":
        filtered += (saw - filtered) * 0.85 * Math.exp(-2.2 * t);
        sample = dry ? saw : filtered;
        break;
      case "vibrato":
        sample = dry ? sin(p) : sin(p + 0.16 * sin(5 * t));
        break;
      case "tremolo":
        sample *= dry ? 1 : 0.52 + 0.48 * sin(4 * t);
        break;
      case "detune":
        sample = dry ? sample : (sample + sin(223 * t)) / 2;
        break;
      case "ambient":
        sample = (swell * (sin(t * 110) + sin(t * 110.6) + sin(t * 165))) / 3;
        break;
      case "chip":
      case "arp": {
        const step = t / 0.24,
          index = Math.floor(step) % scale.length;
        const tone = sin(scale[index] * (t % 0.24));
        sample =
          key === "chip"
            ? Math.sign(tone) * 0.5 * Math.exp(-(step % 1) * 2)
            : tone * Math.exp(-(step % 1) * 3);
        break;
      }
      case "dissonance":
        sample = (sin(p) + sin(t * 233)) / 2;
        break;
      case "minor":
      case "major":
        sample =
          (sin(p) +
            sin(t * (key === "major" ? 277.18 : 261.63)) +
            sin(t * 329.63)) /
          3;
        break;
      default:
        sample = processing
          ? processSample(t)
          : music(key, t, noise, variation[Math.floor(t / 0.4)]);
        if (key === "spatial" && !dry) pan = Math.tanh((t - 1.2) * 2);
    }
    const volume = 0.17 * sample * attack * Math.min(1, (duration - t) * 10);
    left[i] = volume * Math.sqrt(1 - pan);
    right[i] = volume * Math.sqrt(1 + pan);
  }
  const source = (current = ctx.createBufferSource());
  source.buffer = buffer;
  source.connect(ctx.destination);
  if (!dry && key === "reverb") {
    room = ctx.createConvolver();
    const impulse = ctx.createBuffer(2, rate * 2, rate);
    for (let c = 0; c < 2; c++) {
      const data = impulse.getChannelData(c);
      for (let i = 0; i < data.length; i++)
        data[i] = (Math.random() * 2 - 1) * Math.exp((-3 * i) / rate);
    }
    room.buffer = impulse;
    source.connect(room).connect(ctx.destination);
  }
  source.onended = () => {
    if (current === source) {
      current = undefined;
      done();
    }
  };
  source.start();
}
