const { sin, cos, PI } = Math;
export const photos: Record<string, number> = {
  grade: 12,
  split: 12,
  rgb: 32,
  vignette: 36,
  flare: 57,
  grain: 57,
  crt: 0,
  fog: 52,
  haze: 1,
  rain: 5,
  snow: 1,
  dust: 21,
  cycle: 52,
  distort: 32,
  ssr: 32,
  texture: 0,
  25: 1,
  26: 57,
  parallax: 7,
};
export function scene(
  c: CanvasRenderingContext2D,
  id: string,
  t: number,
  img: HTMLImageElement | undefined,
  before = false,
) {
  const rect = (color: string, x = 0, y = 0, w = 640, h = 320) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const photo = () => {
    if (img) c.drawImage(img, 0, 0, 640, 320);
  };
  if (id === "aa" || id === "texture") {
    const small = document.createElement("canvas");
    small.width = 48;
    small.height = 48;
    const brush = small.getContext("2d")!;
    if (img) brush.drawImage(img, 0, 0, 48, 48);
    else {
      brush.fillStyle = "#252441";
      brush.fillRect(0, 0, 48, 48);
      brush.fillStyle = "#86e7d8";
      brush.beginPath();
      brush.moveTo(6, 37);
      brush.lineTo(27, 8);
      brush.lineTo(42, 37);
      brush.fill();
    }
    c.imageSmoothingEnabled = false;
    c.drawImage(small, 0, 0, 320, 320);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.drawImage(small, 320, 0, 320, 320);
    rect("#fff", 319, 0, 2, 320);
    return;
  }
  if (id === "24") {
    rect("#190c24");
    c.strokeStyle = "#ff70de";
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(320, 48);
    c.lineTo(444, 257);
    c.lineTo(196, 257);
    c.closePath();
    if (!before) {
      c.shadowColor = "#ff05bc";
      for (const blur of [65, 34, 14]) {
        c.shadowBlur = blur;
        c.stroke();
      }
    }
    c.strokeStyle = "#ffe1fa";
    c.stroke();
    return;
  }
  if (id === "25" || id === "26") {
    if (!before) c.filter = id === "25" ? "blur(9px)" : "blur(3px)";
    photo();
    if (!before && id === "26" && img) {
      c.globalAlpha = 0.12;
      for (let x = -90; x <= 90; x += 5) c.drawImage(img, x, 0, 640, 320);
      c.globalAlpha = 1;
    }
    c.filter = "none";
    if (id === "25") {
      c.fillStyle = "#f9e3be";
      c.beginPath();
      c.ellipse(335, 231, 32, 93, -0.14, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#da4837";
      c.beginPath();
      c.ellipse(320, 151, 108, 87, 0, PI, 2 * PI);
      c.fill();
      for (const [x, y] of [
        [302, 92],
        [250, 132],
        [343, 123],
        [382, 106],
      ]) {
        c.fillStyle = "white";
        c.beginPath();
        c.arc(x, y, 10, 0, PI * 2);
        c.fill();
      }
    } else {
      rect("#ee7542", 227, 182, 193, 45);
      rect("#743934", 278, 150, 99, 36);
      for (const x of [266, 384]) {
        c.fillStyle = "#10101f";
        c.beginPath();
        c.arc(x, 230, 25, 0, 2 * PI);
        c.fill();
      }
    }
    return;
  }
  photo();
  if (before || !img) return;
  switch (id) {
    case "grade":
    case "split": {
      const pixels = c.getImageData(0, 0, 640, 320),
        data = pixels.data;
      const shadow = id === "grade" ? [6, 38, 48] : [33, 32, 77];
      const light = id === "grade" ? [248, 210, 152] : [255, 230, 201];
      for (let i = 0; i < data.length; i += 4) {
        const l =
          (data[i] * 0.21 + data[i + 1] * 0.72 + data[i + 2] * 0.07) / 255;
        const v = id === "grade" ? l * l * (3 - 2 * l) : l;
        for (let k = 0; k < 3; k++) {
          data[i + k] =
            0.35 * data[i + k] + 0.65 * (shadow[k] * (1 - v) + light[k] * v);
        }
      }
      c.putImageData(pixels, 0, 0);
      break;
    }
    case "ssr":
      c.drawImage(img, 0, 0, 640, 196);
      c.translate(0, 393);
      c.scale(1, -1);
      c.drawImage(img, 0, 0, 640, 196);
      rect("#1f2c466e", 0, 0, 640, 196);
      break;
    case "parallax": {
      const offset = sin(PI * 2 * t);
      rect("#482c30");
      for (let row = 0; row < 8; row++)
        for (let col = -1; col < 9; col++) {
          const x = col * 96 + (row % 2) * 48;
          rect("#723e36", x, 40 * row, 91, 34);
          rect("#a25b46", x + offset * 11, 40 * row, 91, 34);
          rect("#ce895d", x + offset * 11, 40 * row, 91, 4);
          rect(
            "#834438",
            x + offset * 11 + 45 + offset * 8,
            40 * row + 11,
            8,
            12,
          );
        }
      break;
    }
    case "distort":
      for (let y = 0; y < 320; y += 2)
        c.drawImage(
          img,
          0,
          (y * img.height) / 320,
          img.width,
          (2 * img.height) / 320,
          12 * sin(y * 0.08 + t * PI * 2),
          y,
          640,
          2,
        );
      break;
    case "rgb":
    case "grain": {
      const pixels = c.getImageData(0, 0, 640, 320),
        d = pixels.data;
      for (let i = 0; i < d.length; i += 4) {
        if (id === "grain") {
          const v = (Math.random() - 0.5) * 95;
          d[i] += v;
          d[i + 1] += v;
          d[i + 2] += v;
        } else {
          const x = (i / 4) % 640;
          const step = Math.round((x - 320) * 0.027);
          if (x + step >= 0 && x + step < 640) d[i] = d[i + step * 4];
        }
      }
      c.putImageData(pixels, 0, 0);
      break;
    }
    case "crt":
    case "vignette": {
      if (id === "crt")
        for (let y = 0; y < 320; y += 4) rect("#09202c95", 0, y, 640, 2);
      const shade = c.createRadialGradient(320, 160, 63, 320, 160, 350);
      shade.addColorStop(0, "transparent");
      shade.addColorStop(1, "#080616f5");
      c.fillStyle = shade;
      c.fillRect(0, 0, 640, 320);
      break;
    }
    case "flare": {
      c.globalCompositeOperation = "screen";
      for (let i = 0; i < 6; i++) {
        const x = 160 + 73 * i,
          y = 100 + i * 24;
        const gradient = c.createRadialGradient(
          x,
          y,
          0,
          x,
          y,
          i ? 23 + i * 3 : 88,
        );
        gradient.addColorStop(0, i ? "#ea856555" : "white");
        gradient.addColorStop(0.8, "#ff994555");
        gradient.addColorStop(1, "transparent");
        c.fillStyle = gradient;
        c.fillRect(0, 0, 640, 320);
      }
      rect("#ffb26299", 0, 98, 440, 4);
      break;
    }
    case "fog":
    case "haze": {
      const fog = c.createLinearGradient(0, 0, 0, 320);
      fog.addColorStop(0, "#e1f3ff88");
      fog.addColorStop(0.48, id === "fog" ? "#dce4ecf7" : "#d0e6ffba");
      fog.addColorStop(1, "transparent");
      c.fillStyle = fog;
      c.fillRect(0, 0, 640, 320);
      break;
    }
    case "cycle":
      rect("rgba(10,15,66," + (0.43 - 0.42 * cos(2 * PI * t)) + ")");
      rect("rgba(244,111,12," + 0.28 * sin(2 * PI * t) ** 2 + ")");
      break;
    case "rain":
    case "snow":
    case "dust": {
      if (id !== "dust") rect("#19346065");
      for (let i = 1; i <= 128; i++) {
        const size = (i % 4) + 1;
        const x = (i * 127.31 + sin(2 * PI * t + i) * 14) % 640;
        const y = (i * 99.87 + t * size * 320) % 320;
        if (id === "rain") {
          c.strokeStyle = "#bcdbff96";
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x - 6, y + 24);
          c.stroke();
        } else {
          c.fillStyle = id === "snow" ? "#fff" : "#ffe798bb";
          c.beginPath();
          c.arc(
            x,
            id === "snow" ? y : 320 - y,
            size * (id === "snow" ? 1 : 0.6),
            0,
            2 * PI,
          );
          c.fill();
        }
      }
    }
  }
}
