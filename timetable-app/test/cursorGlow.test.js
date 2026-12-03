import test from 'node:test';
import assert from 'node:assert/strict';

// NOTE: These are logic-level unit tests derived from docs/TIME-28/requirements.md.
// They do not require a browser/DOM; instead they validate the core math and
// configuration rules used by the CursorGlow feature.

function lerp(current, target, smoothing) {
  return current + (target - current) * smoothing;
}

const COLORS = {
  teal: '118 171 174',
  purple: '168 85 247',
};

function resolveRgb(color) {
  if (typeof color === 'string' && Object.hasOwn(COLORS, color)) return COLORS[color];
  return typeof color === 'string' ? color : COLORS.teal;
}

test('TIME-28: smoothing (lerp) does not snap instantly for 0 < smoothing < 1', () => {
  const current = 0;
  const target = 100;
  const smoothing = 0.15;

  const next = lerp(current, target, smoothing);

  // Should move toward the target but not reach it in one step.
  assert.ok(next > current);
  assert.ok(next < target);
  assert.equal(next, 15);
});

test('TIME-28: repeated smoothing approaches the target monotonically', () => {
  let x = 0;
  const target = 100;
  const smoothing = 0.2;

  for (let i = 0; i < 10; i += 1) {
    const next = lerp(x, target, smoothing);
    assert.ok(next > x, `expected step ${i} to move forward`);
    assert.ok(next < target, `expected step ${i} to stay below target`);
    x = next;
  }

  // After multiple steps it should be closer to the target.
  assert.ok(target - x < 100);
  assert.ok(target - x < 20);
});

test('TIME-28: resolves configured colors teal and purple to expected rgb triplets', () => {
  assert.equal(resolveRgb('teal'), '118 171 174');
  assert.equal(resolveRgb('purple'), '168 85 247');
});

test('TIME-28: allows custom rgb triplet string and uses teal as default fallback', () => {
  assert.equal(resolveRgb('255 0 0'), '255 0 0');
  assert.equal(resolveRgb(undefined), '118 171 174');
  assert.equal(resolveRgb(null), '118 171 174');
});

import { randomBlobRadius, randomBlobTransform } from '../frontend/src/lib/blob.js';

test('TIME-28: randomBlobRadius yields 8 percentages within 30-70% and is not a circle', () => {
  for (let i = 0; i < 50; i += 1) {
    const value = randomBlobRadius();
    const nums = value.match(/\d+(?=%)/g).map(Number);
    assert.equal(nums.length, 8);
    assert.ok(nums.every((n) => n >= 30 && n <= 70), value);
    assert.match(value, / \/ /);
  }
  // Different calls give different shapes.
  const shapes = new Set(Array.from({ length: 20 }, () => randomBlobRadius()));
  assert.ok(shapes.size > 1);
});

test('TIME-28: randomBlobTransform stays within rotation and scale bounds', () => {
  for (let i = 0; i < 50; i += 1) {
    const { rotateDeg, scale } = randomBlobTransform();
    assert.ok(rotateDeg >= -60 && rotateDeg <= 60);
    assert.ok(scale >= 0.85 && scale <= 1.15);
  }
});
