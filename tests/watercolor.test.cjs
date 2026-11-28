const { test } = require('node:test');
const assert = require('node:assert/strict');
const { wetnessAt } = require('../experiments/tidal-contours/watercolor.js');

test('a watercolor wake fades monotonically and expires', () => {
  assert.equal(wetnessAt(0), 1);
  assert.ok(wetnessAt(180) > wetnessAt(500));
  assert.ok(wetnessAt(500) > 0);
  assert.equal(wetnessAt(900), 0);
  assert.equal(wetnessAt(1200), 0);
});
