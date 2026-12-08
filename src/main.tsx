import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createRoot } from "react-dom/client";
import { parse, type Font } from "opentype.js";
import { fitArtwork, engraveSvg } from "./artwork";
import { makeSurface } from "./surface";
import { Scene } from "./Scene";
import "./style.css";
function FlatProof({ surface }: { surface: HTMLCanvasElement }) {
  return (
    <div className="fallback">
      <img src={surface.toDataURL()} alt="Flat engraving proof" />
      <small>Flat proof · 3D unavailable</small>
    </div>
  );
}
class PreviewBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}
function Slider({
  label,
  value,
  set,
  min,
  max,
  unit,
}: {
  label: string;
  value: number;
  set: (n: number) => void;
  min: number;
  max: number;
  unit: string;
}) {
  return (
    <label className="slider">
      <span>
        {label}
        <b>
          {value}
          {unit}
        </b>
      </span>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
      />
    </label>
  );
}
function Studio({ font }: { font: Font }) {
  const [name, rename] = useState("The Sunday Table"),
    [finish, setFinish] = useState("Teak"),
    [size, resize] = useState("445"),
    [coverage, scale] = useState(65),
    [x, moveX] = useState(50),
    [y, moveY] = useState(50),
    [reset, recenter] = useState(0),
    [status, notify] = useState("");
  const viewport = useRef<HTMLDivElement>(null);
  const width = Number(size),
    height = width === 445 ? 335 : width === 360 ? 240 : 200,
    depth = width === 445 ? 30 : 20;
  const valid =
    !!name.trim() &&
    Array.from(name.trim()).every((c) => font.charToGlyphIndex(c) > 0);
  const path = useMemo(
    () => font.getPath(valid ? name.trim() : "", 0, 0, 100),
    [font, name, valid],
  );
  const data = path.toPathData(3),
    layout = fitArtwork(
      width,
      height,
      valid ? path.getBoundingBox() : { x1: 0, y1: 0, x2: 1, y2: 1 },
      coverage,
      x,
      y,
    );
  const surface = useMemo(
    () => makeSurface(data, layout, finish),
    [data, width, height, coverage, x, y, finish],
  );
  const flat = <FlatProof surface={surface} />;
  function png() {
    const canvas = viewport.current?.querySelector("canvas") ?? surface;
    canvas.toBlob((blob) => {
      if (blob) {
        download(blob, "grain-studio-preview.png");
        notify("PNG preview exported.");
      }
    }, "image/png");
  }
  return (
    <>
      <header>
        <b>
          <i>≋</i> Grain Studio
        </b>
        <span>Engraving workshop</span>
      </header>
      <main>
        <small>PRODUCT CONFIGURATOR</small>
        <h1>Board workshop</h1>
        <div className="workspace">
          <section className="stage">
            <div className="stagehead">
              <b>Product preview</b>
              <button onClick={() => recenter(reset + 1)}>Reset view</button>
            </div>
            <div className="viewport" ref={viewport}>
              <PreviewBoundary fallback={flat}>
                <Scene
                  surface={surface}
                  width={width}
                  height={height}
                  depth={depth}
                  finish={finish}
                  reset={reset}
                />
              </PreviewBoundary>
            </div>
            <footer>
              <b>{finish} serving board</b>
              <span>
                {width} × {height} × {depth} mm
              </span>
            </footer>
            <p>Drag to rotate · Scroll to zoom</p>
          </section>
          <section className="panel">
            <h2>Personalize your board</h2>
            <label>
              Board size
              <select value={size} onChange={(e) => resize(e.target.value)}>
                <option value="445">Classic · 445 × 335 mm</option>
                <option value="360">Serving · 360 × 240 mm</option>
                <option value="300">Compact · 300 × 200 mm</option>
              </select>
            </label>
            <label>
              Wood finish
              <select
                value={finish}
                onChange={(e) => setFinish(e.target.value)}
              >
                <option>Teak</option>
                <option>Walnut</option>
              </select>
            </label>
            <label>
              Engraving text
              <input
                maxLength={48}
                value={name}
                onChange={(e) => rename(e.target.value)}
              />
            </label>
            {!valid && (
              <p role="alert">Enter text using supported Latin characters.</p>
            )}
            <Slider
              label="Engraving width"
              value={coverage}
              set={scale}
              min={20}
              max={95}
              unit="%"
            />
            <Slider
              label="Horizontal position"
              value={x}
              set={moveX}
              min={0}
              max={100}
              unit="%"
            />
            <Slider
              label="Vertical position"
              value={y}
              set={moveY}
              min={0}
              max={100}
              unit="%"
            />
            <div className="exports">
              <button
                disabled={!valid}
                onClick={() => {
                  download(
                    new Blob([engraveSvg(data, layout)], {
                      type: "image/svg+xml",
                    }),
                    "grain-studio-engraving.svg",
                  );
                  notify("SVG engraving exported.");
                }}
              >
                Export SVG
              </button>
              <button disabled={!valid} onClick={png}>
                Save PNG
              </button>
            </div>
            <small role="status">{status}</small>
          </section>
        </div>
      </main>
    </>
  );
}
function App() {
  const [font, setFont] = useState<Font | null>(null),
    [error, fail] = useState(false);
  useEffect(() => {
    fetch("./studio-serif.ttf")
      .then((r) => {
        if (!r.ok) throw Error();
        return r.arrayBuffer();
      })
      .then((b) => setFont(parse(b)))
      .catch(() => fail(true));
  }, []);
  return font ? (
    <Studio font={font} />
  ) : (
    <main role="status">
      {error ? "Font unavailable. Reload the workshop." : "Opening workshop…"}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
