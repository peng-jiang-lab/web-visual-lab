'use strict';

const watercolorPigments = {
  teal: { fill: '#447c79', line: ['#385b5570', '#284c47b0'] },
  blue: { fill: '#5a718f', line: ['#4b5e7470', '#3848609b'] },
  gold: { fill: '#a96847', line: ['#90604470', '#71442f9c'] },
};

function wetnessAt(age) {
  return Math.max(0, 1 - Math.max(0, age) / 900) ** 2;
}

function createPaperGrain(ctx) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 257;
  const surface = tile.getContext('2d');
  const grain = surface.createImageData(tile.width, tile.height);
  let seed = 2159;
  for (let i = 0; i < grain.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const light = (seed >>> 24) > 130;
    grain.data[i] = light ? 255 : 88;
    grain.data[i + 1] = light ? 251 : 67;
    grain.data[i + 2] = light ? 229 : 43;
    grain.data[i + 3] = (seed >>> 18) & 31;
  }
  surface.putImageData(grain, 0, 0);
  return ctx.createPattern(tile, 'repeat');
}

function paintWaterWake(ctx, marks, now) {
  for (const { x, y, time } of marks) {
    const wetness = wetnessAt(now - time);
    const radius = 56 + (1 - wetness) * 23;
    const stain = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stain.addColorStop(0, `rgba(51, 94, 91, ${0.19 * wetness})`);
    stain.addColorStop(0.65, `rgba(56, 107, 96, ${0.09 * wetness})`);
    stain.addColorStop(1, 'rgba(56, 107, 96, 0)');
    ctx.fillStyle = stain;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
}

if (typeof module !== 'undefined') module.exports = { wetnessAt };
