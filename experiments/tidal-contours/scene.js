'use strict';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const density = document.querySelector('#density');
const densityValue = document.querySelector('#density-value');
const reset = document.querySelector('#reset');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const isWatercolor = document.documentElement.dataset.edition === 'watercolor';
const paperGrain = isWatercolor && ctx ? createPaperGrain(ctx) : null;
const originalColors = {
  teal: ['#88dac496', '#cefff1d9'],
  blue: ['#91bafa61', '#bfd2f6a6'],
  gold: ['#f7ca9489', '#ffe0b6d4'],
};
const pointer = { x: 0, y: 0, strength: 0 };
const target = { x: 0, y: 0, strength: 0 };
const marks = [];
let width = 0;
let height = 0;
let pixelRatio = 1;
let backdrop;
let lines = [];
let frame = 0;
let previousTime = 0;

function rebuild() {
  const wide = width > 660;
  const fields = [
    { x: width * (wide ? 0.65 : 0.61), y: height * 0.45, rx: width * 0.51, ry: height * 0.72, phase: 1.1, color: 'teal' },
    { x: width * 0.04, y: height * 0.91, rx: width * 0.38, ry: height * 0.65, phase: 3.7, color: 'blue' },
    { x: width * 0.88, y: -height * 0.19, rx: width * 0.28, ry: height * 0.57, phase: 5.7, color: 'gold' },
  ];
  const count = Number(density.value);
  densityValue.value = String(count);
  lines = fields.flatMap((field, fieldIndex) => {
    const levels = fieldIndex === 0 ? count : Math.round(count * 0.54);
    return Array.from({ length: levels }, (_, index) => {
      const level = (index + 1) / levels;
      const points = Array.from({ length: 176 }, (_, vertex) =>
        contourPoint(field, level, vertex * Math.PI / 88));
      return { points, color: field.color, major: index % 5 === 0, wash: index % 4 === 2 };
    });
  });
  backdrop = ctx.createLinearGradient(0, height, width, 0);
  backdrop.addColorStop(0, isWatercolor ? '#e3d0ae' : '#192c44');
  backdrop.addColorStop(0.55, isWatercolor ? '#f5ecd9' : '#0d2839');
  backdrop.addColorStop(1, isWatercolor ? '#e8d6b6' : '#203a48');
}

function drawGrid() {
  ctx.beginPath();
  for (let x = 21; x < width; x += 42) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 21; y < height; y += 42) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#a7d7d71a';
  ctx.stroke();
}

function traceContour(points) {
  ctx.beginPath();
  for (const [index, point] of points.entries()) {
    const [x, y] = pointer.strength ? displacePoint(point, pointer) : point;
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawWash(now) {
  ctx.globalCompositeOperation = 'multiply';
  for (const { points, color, wash } of lines) {
    if (!wash) continue;
    traceContour(points);
    ctx.fillStyle = watercolorPigments[color].fill;
    ctx.globalAlpha = 0.105;
    ctx.fill();
    ctx.strokeStyle = watercolorPigments[color].fill;
    ctx.lineWidth = 3.5;
    ctx.globalAlpha = 0.07;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  paintWaterWake(ctx, marks, now);
  ctx.globalCompositeOperation = 'source-over';
}

function draw(now) {
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, width, height);
  if (isWatercolor) drawWash(now);
  else drawGrid();
  for (const { points, color, major } of lines) {
    traceContour(points);
    const colors = isWatercolor ? watercolorPigments[color].line : originalColors[color];
    ctx.strokeStyle = colors[Number(major)];
    ctx.lineWidth = major ? 1.25 : 0.7;
    ctx.stroke();
  }

  if (paperGrain) {
    ctx.fillStyle = paperGrain;
    ctx.fillRect(0, 0, width, height);
  }

  if (pointer.strength > 0.02) {
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, 7 + pointer.strength * 5, 0, Math.PI * 2);
    ctx.strokeStyle = isWatercolor ? '#795441' : '#ffe4a8';
    ctx.lineWidth = 1;
    ctx.globalAlpha = pointer.strength;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function animate(now) {
  frame = 0;
  const elapsed = previousTime ? Math.min(now - previousTime, 45) : 16;
  const step = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed / 85);
  previousTime = now;
  pointer.x += (target.x - pointer.x) * step;
  pointer.y += (target.y - pointer.y) * step;
  pointer.strength += (target.strength - pointer.strength) * step;
  if (Math.abs(target.strength - pointer.strength) < 0.008) pointer.strength = target.strength;
  if (reducedMotion.matches) marks.length = 0;
  while (marks.length && wetnessAt(now - marks[0].time) === 0) marks.shift();
  draw(now);
  if (pointer.strength !== target.strength
      || marks.length
      || (pointer.strength && Math.hypot(pointer.x - target.x, pointer.y - target.y) > 0.2)) {
    render();
  } else {
    previousTime = 0;
  }
}

function render() {
  if (!frame && backdrop) frame = requestAnimationFrame(animate);
}

function resize() {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  width = rect.width;
  height = rect.height;
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  marks.length = 0;
  rebuild();
  render();
}

function setPointer(x, y) {
  target.x = Math.max(0, Math.min(width, x));
  target.y = Math.max(0, Math.min(height, y));
  if (target.strength === 0) Object.assign(pointer, { x: target.x, y: target.y });
  target.strength = 1;
  if (isWatercolor && !reducedMotion.matches) {
    const last = marks.at(-1);
    if (!last || Math.hypot(target.x - last.x, target.y - last.y) >= 22) {
      if (marks.length === 12) marks.shift();
      marks.push({ x: target.x, y: target.y, time: performance.now() });
    }
  }
  render();
}

function clearPointer() {
  target.strength = 0;
  render();
}

if (ctx) {
  new ResizeObserver(resize).observe(canvas);
  window.addEventListener('resize', resize);
  canvas.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();
    setPointer(event.clientX - rect.left, event.clientY - rect.top);
  });
  canvas.addEventListener('pointerleave', clearPointer);
  canvas.addEventListener('pointercancel', clearPointer);
  canvas.addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse') clearPointer();
  });
  canvas.addEventListener('keydown', event => {
    const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (direction) {
      event.preventDefault();
      const x = target.strength ? target.x : width / 2;
      const y = target.strength ? target.y : height / 2;
      setPointer(x + direction[0] * 28, y + direction[1] * 28);
    } else if (event.key === 'Escape') {
      marks.length = 0;
      clearPointer();
    }
  });
  canvas.addEventListener('blur', clearPointer);
  density.addEventListener('input', () => {
    rebuild();
    render();
  });
  reset.addEventListener('click', () => {
    density.value = '36';
    marks.length = 0;
    rebuild();
    clearPointer();
  });
} else {
  canvas.hidden = true;
  document.querySelector('.controls').textContent = 'Canvas 2D is unavailable in this browser.';
}
