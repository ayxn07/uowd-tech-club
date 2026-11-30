import assert from "node:assert/strict";
import test from "node:test";
import { FAN_SIZE, depthOf, fanPose, fanWidth, spreadFor, stepBetween, wrapsDuringMove } from "./eventDeckLayout.ts";

test("the deck lists the upcoming events after the top card, round the loop", () => {
  // AI & LLMs on top, then AI 101, Vibe Coding, Git & GitHub, as in the design.
  assert.deepEqual([2, 3, 0, 1].map((index) => depthOf(index, 2, 4)), [0, 1, 2, 3]);
});

test("moves take the short way round", () => {
  assert.equal(stepBetween(0, 1, 4), 1);
  assert.equal(stepBetween(0, 3, 4), -1);
  assert.equal(stepBetween(3, 0, 4), 1);
  assert.equal(stepBetween(1, 3, 4), 2);
  assert.equal(stepBetween(2, 2, 4), 0);
});

test("going forward deals the front cards to the back; going back brings the back ones round", () => {
  // Next: only the old top card wraps.
  assert.deepEqual([0, 1, 2, 3].map((depth) => wrapsDuringMove(depth, 1, 4)), [true, false, false, false]);
  // Previous: only the card at the back wraps.
  assert.deepEqual([0, 1, 2, 3].map((depth) => wrapsDuringMove(depth, -1, 4)), [false, false, false, true]);
  // Jumping two ahead wraps the two cards in front.
  assert.deepEqual([0, 1, 2, 3].map((depth) => wrapsDuringMove(depth, 2, 4)), [true, true, false, false]);
  assert.equal(wrapsDuringMove(0, 0, 4), false);
});

test("cards further back sit right, smaller, turned and darker", () => {
  const spread = spreadFor(false);
  const poses = [0, 1, 2, 3, 4, 5].map((depth) => fanPose(depth, spread));
  for (let depth = 1; depth < poses.length; depth++) {
    assert.ok(poses[depth].x > poses[depth - 1].x);
    assert.ok(poses[depth].scale < poses[depth - 1].scale);
    assert.ok(poses[depth].rotate > poses[depth - 1].rotate);
    assert.ok(poses[depth].shade > poses[depth - 1].shade);
  }
  assert.deepEqual(poses[0], { x: 0, scale: 1, rotate: 0, shade: 0, shown: true });
});

test("every card behind the top one still shows a strip, and the fan fits its width", () => {
  for (const compact of [false, true]) {
    const spread = spreadFor(compact);
    const width = fanWidth(6, spread);
    for (let depth = 1; depth < 6; depth++) {
      const behind = fanPose(depth, spread);
      const front = fanPose(depth - 1, spread);
      assert.ok(behind.x + behind.scale > front.x + front.scale, `card ${depth} peeks out (compact ${compact})`);
      assert.ok(behind.x + behind.scale <= width + 1e-9);
    }
  }
});

test("all six upcoming events show in the fan; any more wait hidden behind the last", () => {
  const spread = spreadFor(false);
  assert.equal(FAN_SIZE, 6);
  for (let depth = 0; depth < 6; depth++) assert.equal(fanPose(depth, spread).shown, true);
  const last = fanPose(5, spread);
  for (const depth of [6, 7]) {
    const pose = fanPose(depth, spread);
    assert.equal(pose.shown, false);
    assert.equal(pose.x, last.x);
    assert.equal(pose.scale, last.scale);
  }
  assert.equal(fanWidth(8, spread), fanWidth(6, spread));
});

test("the top card leads: each card behind is clearly smaller, down to about half size", () => {
  const spread = spreadFor(false);
  assert.ok(fanPose(1, spread).scale <= 0.9);
  const last = fanPose(5, spread).scale;
  assert.ok(last > 0.45 && last < 0.6);
});

test("six cards fan out within about two card widths, so the cards stay large", () => {
  assert.ok(fanWidth(6, spreadFor(false)) < 2.2);
  assert.ok(fanWidth(6, spreadFor(true)) < 1.8);
});
