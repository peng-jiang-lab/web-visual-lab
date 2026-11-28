'use strict';

function contourPoint(field, level, angle) {
  const { x, y, rx, ry, phase } = field;
  const shape = 1 + 0.18 * Math.sin(3 * angle + phase)
    + 0.13 * Math.cos(2 * angle - phase)
    + 0.055 * Math.sin(7 * angle + 2 * phase);
  const radius = level * shape;
  return [
    x + rx * radius * Math.cos(angle + 0.34 * level),
    y + ry * radius * Math.sin(angle) + ry * 0.07 * level * Math.sin(4 * angle + phase),
  ];
}

function displacePoint(point, pointer) {
  const [x, y] = point;
  const dx = x - pointer.x;
  const dy = y - pointer.y;
  const falloff = Math.max(0, 1 - Math.hypot(dx, dy) / 145);
  const pull = pointer.strength * falloff ** 2;
  return [
    x + pull * (-0.7 * dx + 0.35 * dy),
    y + pull * (-0.7 * dy - 0.35 * dx),
  ];
}

// The same geometry runs as a plain browser script and in Node's test runner.
if (typeof module !== 'undefined') module.exports = { contourPoint, displacePoint };
