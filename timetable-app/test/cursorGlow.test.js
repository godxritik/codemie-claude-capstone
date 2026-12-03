import test from 'node:test';
import assert from 'node:assert/strict';

import { DEFAULT_GLOW_COLOR, lerpStep, resolveGlowRgb } from '../frontend/src/lib/glow.js';
import { randomBlobRadius, randomBlobTransform } from '../frontend/src/lib/blob.js';

// Unit tests for the real cursor glow logic (TIME-28, R1/R3). No DOM needed.

const PURPLE = '168 85 247';
const TEAL = '118 171 174';

test('TIME-28: resolves purple and teal to their rgb triplets', () => {
  assert.equal(resolveGlowRgb('purple'), PURPLE);
  assert.equal(resolveGlowRgb('teal'), TEAL);
});

test('TIME-28: default glow colour is purple', () => {
  assert.equal(DEFAULT_GLOW_COLOR, 'purple');
  assert.equal(resolveGlowRgb(DEFAULT_GLOW_COLOR), PURPLE);
});

test('TIME-28: removed or arbitrary colours fall back to purple', () => {
  for (const value of ['green', '255 0 0', 'rgb(1,2,3)', 'Purple', 'TEAL']) {
    assert.equal(resolveGlowRgb(value), PURPLE, `value ${value}`);
  }
});

test('TIME-28: empty and non-string colours fall back to purple', () => {
  for (const value of ['', undefined, null, 0, 42, {}, [], true]) {
    assert.equal(resolveGlowRgb(value), PURPLE, `value ${String(value)}`);
  }
});

test('TIME-28: prototype keys do not resolve as colours', () => {
  for (const value of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    assert.equal(resolveGlowRgb(value), PURPLE, `value ${value}`);
  }
});

test('TIME-28: lerpStep does not snap for 0 < smoothing < 1', () => {
  const next = lerpStep(0, 100, 0.14, 1);
  assert.ok(next > 0);
  assert.ok(next < 100);
  assert.ok(Math.abs(next - 14) < 1e-9);
});

test('TIME-28: lerpStep with zero frames stays at the current position', () => {
  assert.equal(lerpStep(10, 100, 0.14, 0), 10);
});

test('TIME-28: repeated lerpStep approaches the target monotonically', () => {
  let x = 0;
  const target = 100;
  for (let i = 0; i < 20; i += 1) {
    const next = lerpStep(x, target, 0.14, 1);
    assert.ok(next > x, `expected step ${i} to move forward`);
    assert.ok(next < target, `expected step ${i} to stay below target`);
    x = next;
  }
  assert.ok(target - x < 10);
});

test('TIME-28: two 60 Hz frames equal one two-frame step', () => {
  const a = lerpStep(lerpStep(0, 100, 0.14, 1), 100, 0.14, 1);
  const b = lerpStep(0, 100, 0.14, 2);
  assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
});

test('TIME-28: 120 Hz and 60 Hz reach the same position over equal time', () => {
  let at60 = 0;
  let at120 = 0;
  for (let i = 0; i < 30; i += 1) at60 = lerpStep(at60, 500, 0.14, 1);
  for (let i = 0; i < 60; i += 1) at120 = lerpStep(at120, 500, 0.14, 0.5);
  assert.ok(Math.abs(at60 - at120) < 1e-6, `${at60} vs ${at120}`);
});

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
