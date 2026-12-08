import test from "node:test";
import assert from "node:assert/strict";
import { fitArtwork, engraveSvg } from "../src/artwork.ts";
test("position endpoints preserve the 10 mm inset for offset glyph bounds", () => {
  const box = { x1: -6, y1: -84, x2: 319, y2: 18 };
  for (const n of [0, 50, 100]) {
    const a = fitArtwork(445, 335, box, 65, n, n);
    assert.ok(
      box.x1 * a.scale + a.tx >= 9.999 && box.x2 * a.scale + a.tx <= 435.001,
    );
    assert.ok(
      box.y1 * a.scale + a.ty >= 9.999 && box.y2 * a.scale + a.ty <= 325.001,
    );
    if (n === 100) assert.ok(Math.abs(box.x2 * a.scale + a.tx - 435) < 1e-8);
  }
});
test("SVG carries physical board dimensions and the exact preview transform", () => {
  const a = fitArtwork(300, 200, { x1: 0, y1: 0, x2: 100, y2: 40 }, 50, 0, 0);
  const svg = engraveSvg("M0 0L10 10Z", a);
  assert.match(svg, /width="300mm" height="200mm"/);
  assert.ok(svg.includes("translate(10 10) scale(1.4)"));
  assert.ok(!svg.includes("<text"));
});
