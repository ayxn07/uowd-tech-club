import assert from "node:assert/strict";
import test from "node:test";
import { BARCODE_HEIGHT, barcodeBars } from "./eventBarcode.ts";

test("a slug always draws the same barcode, and different slugs differ", () => {
  assert.deepEqual(barcodeBars("ai-llms"), barcodeBars("ai-llms"));
  assert.notDeepEqual(barcodeBars("ai-llms"), barcodeBars("ai-101"));
});

test("the bars run down the strip without overlapping or spilling out", () => {
  for (const slug of ["vibe-coding", "git-github", "ai-llms", "ai-101", "python-basics", "prompt-engineering"]) {
    const bars = barcodeBars(slug);
    assert.ok(bars.length > 15, `${slug} has a full set of bars`);
    for (let index = 1; index < bars.length; index++) {
      assert.ok(bars[index].y > bars[index - 1].y + bars[index - 1].height);
    }
    const last = bars.at(-1);
    assert.ok(last.y + last.height <= BARCODE_HEIGHT);
    assert.ok(last.y + last.height > BARCODE_HEIGHT - 20, `${slug} reaches the bottom`);
  }
});
