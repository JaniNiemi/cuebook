export const materials = [
  "pbr",
  "roughness",
  "metallic",
  "matte",
  "glossy",
  "brushed",
  "frost",
  "iris",
];
export function defaults(id: string) {
  return [
    (
      {
        glossy: 10,
        matte: 95,
        brushed: 38,
        frost: 65,
        iris: 22,
        pbr: 25,
      } as Record<string, number>
    )[id] ?? 42,
    ["brushed", "pbr"].includes(id) ? 100 : 0,
    id === "matte" ? 12 : 70,
  ];
}
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const { sin, cos, sqrt, exp, pow } = Math;
// Illustrative sphere shader. Sample the front hemisphere under a warm key and blue rim.
export function surface(
  c: CanvasRenderingContext2D,
  id: string,
  values: number[],
  phase: number,
) {
  const [rough, metal, reflection] = values.map((v) => v / 100);
  const frame = c.createImageData(640, 320);
  const light = id === "dynamic" ? sin(phase * Math.PI * 2) * 0.82 : -0.55;
  const soft = ["area", "softShadow", "ambientLight"].includes(id);
  const casting = ["hard", "softShadow", "area", "baked", "dynamic"].includes(
    id,
  );
  for (let row = 0; row < 320; row++) {
    const y = (146 - row) / 114;
    for (let col = 0; col < 640; col++) {
      const x = (col - 320) / 114;
      const index = 4 * (row * 640 + col);
      const radius = Math.hypot(x, y);
      const angle = Math.atan2(y, x);
      const edge = id === "displacement" ? 1 + 0.065 * cos(19 * angle) : 1;
      const floor = clamp((row - 180) / 90);
      let b = 26 + floor * 42 + 24 * exp(-radius * radius * 0.58);
      if (casting) {
        const distance = Math.hypot((x + light * 1.15) / 1.07, (y + 1) / 0.22);
        b *= 1 - 0.76 * clamp((1 - distance) / (soft ? 0.9 : 0.05) + 0.3);
      } else if (id === "18")
        b *= 1 - 0.85 * exp(-x * x * 2 - (y + 1) ** 2 * 58);
      else if (id !== "before")
        b *= 1 - 0.65 * exp(-x * x * 1.35 - (y + 1) ** 2 * 35);
      let r = b * 0.8,
        g = b * 0.87,
        blue = b * 1.24;
      if (id === "frost") {
        const stripe = sin(x * 6 + y * 4) > 0;
        r = stripe ? 184 : 50;
        g = stripe ? 107 : 105;
        blue = stripe ? 120 : 185;
      }
      if (radius <= edge) {
        let nx = x / edge,
          ny = y / edge;
        const z = sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        let nz = z;
        if (id === "flatShade") {
          nx = Math.round(nx * 4) / 4;
          ny = Math.round(ny * 4) / 4;
          nz = Math.round(nz * 4) / 4;
        }
        if (id === "normal" || id === "bump" || id === "displacement") {
          const freq = id === "bump" ? 58 : 18;
          nx += 0.25 * cos(x * freq) * sin(y * freq);
          ny += 0.25 * sin(x * freq) * cos(y * freq);
        }
        const lit = clamp(
          (nx * light + ny * 0.68 + nz * 0.48) / Math.hypot(light, 0.68, 0.48),
        );
        const fill = clamp(nx * 0.9 + ny * 0.1 + nz * 0.35);
        const texture = sin(8 * x + sin(y * 15)) * cos(y * 9);
        const m = id === "metallic" && texture > 0 ? 1 : metal;
        const a =
          id === "roughness" ? clamp(rough + 0.46 * sin(x * 9 + y * 3)) : rough;
        const diffuse =
          id === "ambientLight"
            ? 0.42 + 0.5 * lit
            : 0.1 + 0.78 * lit + (id === "fillLight" ? 0.38 * fill : 0);
        const rim = pow(1 - z, 3);
        const spec = pow(
          clamp(-0.36 * nx + 0.4 * ny + 0.84 * nz),
          2 + 60 * (1 - a) ** 3,
        );
        const studio = exp(
          -pow((nx + 0.45) / (a * 0.47 + 0.07), 2) - pow((ny - 0.3) / 0.52, 6),
        );
        const shine =
          reflection * (studio * (1 - a) * 170 + spec * 105 + rim * 112);
        r = diffuse * 112;
        g = diffuse * 122;
        blue = diffuse * 240;
        if (id === "area") {
          const highlight =
            80 * exp(-pow((nx + 0.34) / 0.32, 6) - pow((ny - 0.42) / 0.14, 6));
          r += highlight;
          g += highlight;
          blue += highlight;
        }
        if (materials.includes(id)) {
          const grain =
            id === "brushed"
              ? sin(row * 724) * 12 + cos(row * 37 + x * 4) * 7
              : 0;
          const band = clamp(0.5 + (ny + 0.13) / (a * 0.7 + 0.02));
          const base = diffuse * (1 - m) + m * (0.14 + 0.7 * band + 0.17 * ny);
          r = base * 217 + grain;
          g = base * 115 + grain;
          blue = base * 63 + grain;
          if (id === "brushed") {
            r = base * 195 + grain;
            g = r + 6;
            blue = r + 22;
          }
          if (id === "iris") {
            r = 75 + 65 * sin(9 * z + ny) + base * 60;
            g = 98 + 76 * sin(10 * z + 2) + base * 50;
            blue = 158 + 70 * sin(12 * z + 3) + base * 44;
          }
          if (id === "frost") {
            const stripe =
              Math.tanh(sin(x * 6 + y * 4) / (a + 0.02)) *
              (1 - a * 0.85) *
              (1 - m);
            r = 140 + 70 * stripe + 42 * base;
            g = 128 + 36 * base;
            blue = 175 - 40 * stripe + 52 * base;
          }
          r += shine;
          g += shine;
          blue += shine;
        }
        if (id === "fresnel") {
          g += 220 * rim;
          blue += 255 * rim;
          r += 180 * rim;
        }
        if (id === "outline" && radius > 0.925) {
          r = 9;
          g = 9;
          blue = 22;
        }
        if (id === "18" || id === "before") {
          r = g = blue = 194 + lit * 58;
          if (id === "18") r = g = blue = r * (1 - 0.65 * pow(clamp(-y), 5));
        }
      }
      if (id === "18" || id === "before") {
        if (radius > 1)
          r =
            g =
            blue =
              225 *
              (id === "18"
                ? 1 - 0.8 * exp(-x * x * 1.6 - (y + 1) ** 2 * 48)
                : 1);
      }
      frame.data[index] = r;
      frame.data[index + 1] = g;
      frame.data[index + 2] = blue;
      frame.data[index + 3] = 255;
    }
  }
  c.putImageData(frame, 0, 0);
}
