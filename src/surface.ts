import type { Layout } from "./artwork";
export function makeSurface(path: string, layout: Layout, finish: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = Math.round((canvas.width * layout.height) / layout.width);
  const ctx = canvas.getContext("2d")!;
  const { width: w, height: h } = canvas;
  let seed = 721;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const palette =
    finish === "Walnut"
      ? ["#8c6048", "#95694e", "#825a43", "#916249"]
      : ["#cc9867", "#bd875a", "#d5a577", "#c99564"];
  const count = 8;
  for (let i = 0; i < count; i++) {
    const start = (i * h) / count,
      end = ((i + 1) * h) / count;
    ctx.fillStyle = palette[i % 4];
    ctx.fillRect(0, start, w, end - start + 1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, start, w, end - start);
    ctx.clip();
    for (let line = 0; line < 115; line++) {
      const base = start + random() * (end - start),
        phase = random() * 6,
        amp = random() * 5,
        frequency = 1 + random() * 2;
      ctx.strokeStyle =
        random() > 0.45 ? "rgba(66,30,12,.10)" : "rgba(255,236,195,.16)";
      ctx.lineWidth = 0.4 + random();
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const y =
          base +
          Math.sin((x / w) * 6 * frequency + phase) * amp +
          Math.sin(x / 83 + phase) * 1.6;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.save();
  ctx.scale(w / layout.width, h / layout.height);
  ctx.translate(layout.tx, layout.ty);
  ctx.scale(layout.scale, layout.scale);
  ctx.fillStyle = "#39251b";
  ctx.fill(new Path2D(path));
  ctx.restore();
  return canvas;
}
