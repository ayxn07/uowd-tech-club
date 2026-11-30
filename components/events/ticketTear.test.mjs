import assert from "node:assert/strict";
import test from "node:test";
import { tearClips } from "./ticketTear.ts";

const points = (polygon) => polygon.slice("polygon(".length, -1).split(/,\s(?![^(]*\))/);

test("each outline is a polygon with teeth along the shared edge", () => {
  const { bodySide, stripSide, bodyStacked, stripStacked } = tearClips(10);
  const teeth = (polygon) => points(polygon).filter((point) => point.includes("var(--tear)")).length;
  for (const polygon of [bodySide, stripSide, bodyStacked, stripStacked]) assert.match(polygon, /^polygon\(.*\)$/);
  assert.equal(teeth(bodySide), 5);
  assert.equal(teeth(bodyStacked), 5);
  assert.equal(teeth(stripSide), 4);
  assert.equal(teeth(stripStacked), 4);
});

test("the shared edge starts and ends flush, so the outer corners stay square", () => {
  const { bodySide, stripSide, bodyStacked, stripStacked } = tearClips(10);
  assert.ok(bodySide.includes("100% 0.000%") && bodySide.includes("100% 100.000%"));
  assert.ok(stripSide.includes("0px 100.000%") && stripSide.includes("0px 0.000%"));
  assert.ok(bodyStacked.includes("100.000% 100%") && bodyStacked.includes("0.000% 100%"));
  assert.ok(stripStacked.includes("0.000% 0px") && stripStacked.includes("100.000% 0px"));
});

test("the teeth alternate between the two pieces, so the torn edges interlock", () => {
  const { bodySide, stripSide } = tearClips(4);
  assert.ok(bodySide.includes("calc(100% - var(--tear)) 25.000%"));
  assert.ok(bodySide.includes("100% 50.000%"));
  assert.ok(stripSide.includes("0px 25.000%"));
  assert.ok(stripSide.includes("var(--tear) 50.000%"));
});
