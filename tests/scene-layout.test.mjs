import assert from "node:assert/strict";
import { test } from "node:test";

import { NODES, fitDistance, focusFor, layoutFor } from "../lib/scene-layout.ts";

const end = { a: "ec2a", b: "ec2b", s3: "s3" };

for (const portrait of [false, true]) {
  const { positions, routes } = layoutFor(portrait);
  test(`routes run from the visitor to their destination (portrait ${portrait})`, () => {
    for (const route of routes) {
      assert.deepEqual(route.points[0], positions.user);
      assert.deepEqual(route.points.at(-1), positions[end[route.id]]);
    }
  });
}

test("the phone layout is taller than wide, with every part inside it", () => {
  const { positions, center, halfW, halfH } = layoutFor(true);
  assert.ok(halfH > halfW);
  for (const [x, y] of Object.values(positions)) {
    assert.ok(Math.abs(x - center[0]) < halfW && Math.abs(y - center[1]) < halfH);
  }
});

test("nothing lit shows the whole diagram", () => {
  assert.deepEqual(focusFor([]), { x: layoutFor(false).center[0], y: 0, zoom: 1 });
});

test("one lit part zooms in on it without going closer than the limit", () => {
  const f = focusFor(["lb"]);
  assert.equal(f.x, NODES.lb.position[0]);
  assert.equal(f.y, NODES.lb.position[1]);
  assert.equal(f.zoom, 0.72);
});

test("parts far apart stay zoomed out on the whole diagram", () => {
  const f = focusFor(["user", "ec2a"]);
  assert.equal(f.x, layoutFor(false).center[0]);
  assert.ok(f.zoom > 0.8 && f.zoom <= 1);
});

test("the camera backs away on narrow screens so the width still fits", () => {
  assert.ok(fitDistance(8, 4, 35, 0.8) > fitDistance(8, 4, 35, 1.8));
});

test("zooming on an edge part never pans past the drawing", () => {
  const { center, halfW } = layoutFor(false);
  const f = focusFor(["user"]);
  assert.ok(f.x - halfW * f.zoom >= center[0] - halfW - 1e-9);
});
