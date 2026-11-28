const { test } = require('node:test');
const assert = require('node:assert/strict');
const { contourPoint, displacePoint } = require('../experiments/tidal-contours/contours.js');

test('contours are closed and remain nested before displacement', () => {
  const field = { x: 100, y: 80, rx: 130, ry: 90, phase: 0.7 };
  for (let i = 0; i < 24; i += 1) {
    const angle = i * Math.PI / 12;
    const inner = contourPoint(field, 0.25, angle);
    const outer = contourPoint(field, 0.75, angle);
    const distance = ([x, y]) => Math.hypot(x - field.x, y - field.y);
    assert.ok(distance(outer) > distance(inner));
    const wrapped = contourPoint(field, 0.75, angle + Math.PI * 2);
    assert.ok(Math.hypot(outer[0] - wrapped[0], outer[1] - wrapped[1]) < 1e-9);
  }
});

test('pointer deformation is localized and resets to the original point', () => {
  const pointer = { x: 100, y: 100, strength: 1 };
  assert.deepEqual(displacePoint([300, 300], pointer), [300, 300]);
  assert.ok(displacePoint([130, 100], pointer)[0] < 130);
  assert.deepEqual(displacePoint([130, 100], { ...pointer, strength: 0 }), [130, 100]);
});
