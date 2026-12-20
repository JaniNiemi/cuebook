const { sin, cos, PI, max, min, exp } = Math;
const teal = "#74ecd5",
  gold = "#ffd379",
  violet = "#ac94fc";
export const moving = [
  "ease",
  "tween",
  "squash",
  "anticipate",
  "overshoot",
  "spring",
  "arc",
  "particles",
  "trail",
  "shock",
  "dissolve",
  "flash",
  "hitstop",
  "screen",
  "recoil",
  "juice",
  "impactFrame",
  "damage",
  "follow",
  "shake",
];
export function motion(c: CanvasRenderingContext2D, id: string, t: number) {
  const bg = c.createLinearGradient(0, 0, 600, 320);
  bg.addColorStop(0, "#262143");
  bg.addColorStop(1, "#111830");
  c.fillStyle = bg;
  c.fillRect(0, 0, 640, 320);
  const rect = (
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    r = 0,
  ) => {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  const orb = (x: number, y: number, r: number, color = teal) => {
    c.shadowColor = color;
    c.shadowBlur = 20;
    rect(x - r, y - r, r * 2, r * 2, color, r);
    c.shadowBlur = 0;
  };
  const burst = (x: number, y: number, p: number) => {
    c.globalAlpha = max(0, 1 - p);
    for (let i = 0; i < 36; i++) {
      const a = i * 2.4,
        d = p * (120 + ((i * 53) % 140));
      orb(
        x + cos(a) * d,
        y + sin(a) * d + 100 * p * p,
        2 + (i % 5),
        [teal, gold, violet][i % 3],
      );
    }
    c.globalAlpha = 1;
  };
  const h = max(0, t - 0.4);
  const jolt = sin(110 * h) * exp(-10 * h) * 22;
  c.save();
  if (id === "screen" || id === "shake") c.translate(jolt, -jolt * 0.6);
  if (id === "follow") c.translate(-t * 630, 0);
  for (let i = 0; i < 34; i++) {
    rect(i * 42 - 50, 0, 1, 320, "#ffffff14");
    rect(0, i * 42 - 10, 640, 1, "#ffffff14");
  }
  if (id === "follow" || id === "shake") {
    for (let i = 0; i < 16; i++) {
      const x = i * 100,
        height = 40 + ((i * 71) % 130);
      rect(x, 250 - height, 80, height, "#454177", 6);
      for (let j = 0; j < 3; j++)
        rect(x + 10 + 20 * j, 264 - height, 9, 12, gold);
    }
    rect(-30, 248, 1500, 100, "#101427");
    rect(250 + 710 * t, 205 - absBounce(t) * 32, 38, 43, teal, 8);
    c.restore();
    return;
  }
  const p = min(1, t / 0.8);
  if (
    [
      "ease",
      "tween",
      "overshoot",
      "spring",
      "anticipate",
      "arc",
      "squash",
    ].includes(id)
  ) {
    rect(98, 227, 444, 4, "#615981", 2);
    for (const x of [98, 542]) rect(x, 82, 2, 146, "#857da8");
    let progress = p;
    if (id === "ease") progress = p * p * (3 - 2 * p);
    if (id === "overshoot")
      progress = 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2;
    if (id === "spring") progress = 1 - exp(-6 * p) * cos(16 * p);
    if (id === "anticipate")
      progress =
        p < 0.28
          ? -0.09 * sin(((p / 0.28) * PI) / 2)
          : -0.09 + 1.09 * sin((((p - 0.28) / 0.72) * PI) / 2) ** 2;
    if (id === "squash") {
      const bounce = absBounce(t);
      const stretch = 0.68 + min(1, bounce * 4) * 0.52;
      c.translate(320, 227 - bounce * 130 - 29 * stretch);
      c.scale(1 / stretch, stretch);
      orb(0, 0, 29, gold);
    } else {
      const y = (s: number) => (id === "arc" ? 192 - 520 * s * (1 - s) : 157);
      for (let i = 0; i < 12; i++)
        rect(98 + i * 40, y(i / 11), 5, 5, "#786ca0", 2);
      orb(98 + 444 * progress, y(progress), 29);
    }
  } else if (id === "particles" || id === "juice") {
    burst(320, 160, t);
    if (id === "juice") {
      orb(320, 160, 40 + exp(-9 * t) * 23 * sin(t * 24), gold);
      c.font = "bold 34px sans-serif";
      c.fillStyle = "white";
      c.fillText("+100", 278, 108 - 65 * t);
    }
  } else if (id === "shock") {
    for (let i = 0; i < 3; i++) {
      const f = (t + i / 3) % 1;
      c.globalAlpha = 1 - f;
      c.strokeStyle = teal;
      c.lineWidth = 12 * (1 - f);
      c.beginPath();
      c.arc(320, 160, 230 * f, 0, PI * 2);
      c.stroke();
    }
  } else if (id === "trail") {
    for (let i = 38; i >= 0; i--) {
      const a = 2 * PI * (t - i * 0.005);
      c.globalAlpha = 1 - i / 39;
      orb(
        320 + 199 * cos(a),
        160 + 88 * sin(2 * a),
        20 - i / 2,
        i === 0 ? "white" : teal,
      );
    }
  } else if (id === "dissolve") {
    for (let i = 0; i < 22; i++)
      for (let j = 0; j < 22; j++) {
        const limit = 0.55 + 0.45 * sin(i * 271 + j * 55);
        if (limit > t)
          rect(232 + i * 8, 72 + j * 8, 8, 8, limit - t < 0.1 ? gold : violet);
      }
  } else {
    const contact = id === "hitstop" ? 0.53 : 0.4;
    const age = max(0, t - contact);
    const recoil = id === "recoil" ? 80 * exp(-9 * t) * sin(16 * t) : 0;
    rect(70 - recoil, 143, 89, 48, violet, 10);
    rect(90 - recoil, 182, 32, 37, violet, 5);
    if (t < contact) orb(160 + min(1, t / 0.4) * 242, 165, 14, gold);
    const hit = t >= 0.4 && t < 0.46;
    const x = 416 + sin(age * 12) * exp(-age * 7) * 70;
    rect(x, 117, 86, 96, hit && id === "flash" ? "white" : "#ed758f", 16);
    rect(x + 18, 143, 10, 14, "#291f38", 4);
    rect(x + 57, 143, 10, 14, "#291f38", 4);
    if (t >= 0.4) burst(416, 165, min(age * 3, 1));
    if (hit && id === "impactFrame") {
      rect(235, 50, 298, 220, "#0c0b17");
      c.fillStyle = "#ffeca6";
      c.beginPath();
      for (let n = 0; n < 24; n++) {
        const d = n % 2 ? 34 : 108;
        c.lineTo(384 + d * cos((n * PI) / 12), 160 + d * sin((n * PI) / 12));
      }
      c.fill();
    }
  }
  c.restore();
  if (id === "damage" || id === "screen") {
    rect(30, 26, 166, 12, "#534755", 6);
    rect(30, 26, 166 - min(1, h * 4) * 64, 12, teal, 6);
    if (id === "damage" && t > 0.4) {
      c.fillStyle = "#ff93a5";
      c.font = "bold 36px sans-serif";
      c.fillText("−38", 423, 106 - h * 106);
    }
  }
}
function absBounce(t: number) {
  return Math.abs(sin(PI * 2 * t));
}
