import { useState } from "react";
import { Star, Heart, Shield } from "lucide-react";
import type { Entry } from "./library";
import { Demo } from "./Demo";

const palettes: Record<string, string[]> = {
  complement: ["102D54", "215E9F", "79B8EB", "FFB650", "EB641F"],
  analog: ["0C5440", "218561", "47CAAE", "34A7BF", "2778A7"],
  pastel: ["FEBEBC", "FFE0BC", "FBF2B9", "BAE7CD", "C8BFF2"],
  muted: ["474957", "786B72", "B5958A", "CABDAA", "8DA3A1"],
  split: ["21204D", "554680", "A98091", "F3AB8D", "FFE6C9"],
  grade: ["062630", "105C65", "54938B", "DA926A", "F8D298"],
  triad: ["21358A", "4364DF", "FFE15B", "FA5958", "B32144"],
  single: ["2E1553", "502A91", "885CCC", "B794FF", "E2D3FF"],
};
function Interface({ id }: { id: string }) {
  let content = <span>Start game</span>;
  switch (id) {
    case "swiss":
      content = (
        <div>
          <strong>
            Form
            <br />
            und Farbe
          </strong>
          <small>01 — Zürich</small>
        </div>
      );
      break;
    case "bauhaus":
      content = (
        <div>
          <i />
          <i />
          <i />
        </div>
      );
      break;
    case "bento":
      content = (
        <div>
          <b>
            82%<small>Explored</small>
          </b>
          <i />
          <strong>16 quests</strong>
        </div>
      );
      break;
    case "hud":
      content = (
        <>
          <strong>♥ ♥ ♥</strong>
          <div>＋</div>
          <small>Find the beacon ◇</small>
        </>
      );
      break;
    case "diegetic":
      content = (
        <div>
          <small>POWER</small>
          <b>▰▰▰▱</b>
        </div>
      );
      break;
    case "hierarchy":
      content = (
        <div>
          <small>CHAPTER 03</small>
          <strong>Beyond the ridge</strong>
          <b>Continue →</b>
        </div>
      );
      break;
    case "serif":
    case "sans":
    case "monoType":
      content = (
        <div>
          Aa <em>Rr</em> 09
        </div>
      );
      break;
    case "lineIcon":
    case "solidIcon":
    case "dualIcon":
      content = (
        <div>
          <Heart />
          <Star />
          <Shield />
        </div>
      );
      break;
  }
  return <div className={"media ui " + id}>{content}</div>;
}
export function Visual({
  entry: e,
  expanded,
  copy,
}: {
  entry: Entry;
  expanded: boolean;
  copy: (hex: string) => void;
}) {
  const id = e.media;
  const [split, setSplit] = useState(50);
  if (e.group === "UI Styles") return <Interface id={id} />;
  const grading = id === "grade" || id === "split";
  if (e.group === "Color & Palette" && !grading)
    return (
      <>
        <div className="media palette">
          {palettes[id].map((c) => (
            <i style={{ background: "#" + c }} key={c} />
          ))}
        </div>
        {expanded && (
          <div className="swatches">
            {palettes[id].map((c) => (
              <button key={c} title="Copy HEX" onClick={() => copy("#" + c)}>
                #{c}
              </button>
            ))}
          </div>
        )}
      </>
    );
  if (
    !isNaN(Number(id)) &&
    !(expanded && ["18", "24", "25", "26"].includes(id))
  )
    return (
      <img
        loading="lazy"
        className="media"
        alt={e.name + " example"}
        src={import.meta.env.BASE_URL + id + ".webp"}
      />
    );

  const compare =
    expanded &&
    [
      "grade",
      "split",
      "18",
      "24",
      "25",
      "26",
      "rgb",
      "grain",
      "flare",
      "vignette",
      "crt",
      "hard",
      "softShadow",
      "keyLight",
      "fillLight",
      "ambientLight",
      "area",
      "outline",
      "fresnel",
      "normal",
      "bump",
      "flatShade",
      "displacement",
      "fog",
      "haze",
    ].includes(id);
  return (
    <>
      <Demo
        id={id}
        expanded={expanded}
        split={compare ? split : 0}
        name={e.name}
      />
      {compare && (
        <label className="compare">
          Before
          <input
            type="range"
            aria-label="Before and after"
            value={split}
            onChange={(event) => setSplit(+event.target.value)}
          />
          After
        </label>
      )}
      {grading && expanded && (
        <div className="swatches">
          {palettes[id].map((c) => (
            <button key={c} title="Copy HEX" onClick={() => copy("#" + c)}>
              #{c}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
