export type Bounds = { x1: number; y1: number; x2: number; y2: number };
export type Layout = {
  width: number;
  height: number;
  scale: number;
  tx: number;
  ty: number;
};
export function fitArtwork(
  width: number,
  height: number,
  box: Bounds,
  coverage: number,
  x: number,
  y: number,
): Layout {
  const scale = Math.min(
    ((width - 20) * coverage) / 100 / Math.max(1, box.x2 - box.x1),
    (height - 20) / Math.max(1, box.y2 - box.y1),
  );
  const remainingX = width - 20 - (box.x2 - box.x1) * scale;
  const remainingY = height - 20 - (box.y2 - box.y1) * scale;
  return {
    width,
    height,
    scale,
    tx: 10 + (remainingX * x) / 100 - box.x1 * scale,
    ty: 10 + (remainingY * y) / 100 - box.y1 * scale,
  };
}
export function engraveSvg(path: string, a: Layout) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    a.width +
    'mm" height="' +
    a.height +
    'mm" viewBox="0 0 ' +
    a.width +
    " " +
    a.height +
    '"><path fill="black" transform="translate(' +
    a.tx +
    " " +
    a.ty +
    ") scale(" +
    a.scale +
    ')" d="' +
    path +
    '"/></svg>'
  );
}
