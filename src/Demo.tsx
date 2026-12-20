import { useEffect, useRef, useState } from "react";
import { motion, moving } from "./motion";
import { materials, defaults, surface } from "./surface";
import { photos, scene } from "./scenes";

const animated = [
  ...moving,
  "parallax",
  "distort",
  "dynamic",
  "rain",
  "snow",
  "dust",
  "cycle",
];
const durations: Record<string, number> = {
  cycle: 9,
  snow: 8,
  rain: 3,
  dust: 16,
  parallax: 5,
  dynamic: 5,
};
export function Demo({
  id,
  name,
  expanded,
  split,
}: {
  id: string;
  name: string;
  expanded: boolean;
  split: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [running, setRunning] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [values, setValues] = useState(() => defaults(id));
  const progress = useRef(
    id === "impactFrame" || id === "flash" || id === "hitstop" ? 0.43 : 0.34,
  );
  const canMove = animated.includes(id);
  const compare = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let frame = 0,
      previous = 0,
      visible = false,
      ready = !(id in photos);
    const img = id in photos ? new Image() : undefined;
    function draw(time: number) {
      if (!visible || !ready) return;
      const live = canMove && running;
      if (live && previous && time - previous < (id === "dynamic" ? 65 : 30)) {
        frame = requestAnimationFrame(draw);
        return;
      }
      if (live && previous)
        progress.current =
          (progress.current +
            Math.min(time - previous, 100) / 1000 / (durations[id] ?? 2)) %
          1;
      previous = time;
      ctx.save();
      if (moving.includes(id)) motion(ctx, id, progress.current);
      else if (img || id === "aa" || id === "24")
        scene(ctx, id, progress.current, img);
      else surface(ctx, id, values, progress.current);
      ctx.restore();
      if (split > 0) {
        if (!compare.current) {
          const before = document.createElement("canvas");
          before.width = 640;
          before.height = 320;
          const c = before.getContext("2d")!;
          if (img || id === "24") scene(c, id, 0, img, true);
          else
            surface(
              c,
              (
                {
                  "18": "before",
                  fillLight: "keyLight",
                  softShadow: "hard",
                  keyLight: "ambientLight",
                  flatShade: "smoothShade",
                } as Record<string, string>
              )[id] ?? "plain",
              values,
              0,
            );
          compare.current = before;
        }
        const x = 6.4 * split;
        ctx.drawImage(compare.current, 0, 0, x, 320, 0, 0, x, 320);
        ctx.fillStyle = "white";
        ctx.fillRect(x - 1, 0, 2, 320);
      }
      if (live) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      previous = 0;
      if (visible) draw(performance.now());
    });
    observer.observe(canvas);
    if (img) {
      img.onload = () => {
        ready = true;
        draw(performance.now());
      };
      img.src = import.meta.env.BASE_URL + photos[id] + ".webp";
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      if (img) img.onload = null;
    };
  }, [id, canMove, values, split, running]);
  return (
    <>
      <canvas
        ref={ref}
        width={640}
        height={320}
        className="media sim"
        aria-label={name + " demonstration"}
      />
      {expanded && (
        <div className="controls">
          {canMove && (
            <button onClick={() => setRunning(!running)}>
              {running ? "Pause" : "Play"} animation
            </button>
          )}
          {materials.includes(id) &&
            ["Roughness", "Metallic", "Reflectivity"].map((label, i) => (
              <label key={label}>
                <span>{label}</span>
                <input
                  type="range"
                  aria-label={label}
                  value={values[i]}
                  onChange={(event) =>
                    setValues(
                      values.map((v, j) => (j === i ? +event.target.value : v)),
                    )
                  }
                />
                {values[i]}%
              </label>
            ))}
        </div>
      )}
    </>
  );
}
