export interface ParticleTier {
  count: number;
  label: string;
}

/**
 * Determines optimal grain count across desktop/GPU tiers with graceful fallback.
 * Desktop high-tier renders 120,000 grains of light.
 */
export function detectParticleTier(): ParticleTier {
  if (typeof window === 'undefined') {
    return { count: 120000, label: '120,000 GRAINS' };
  }
  const width = window.innerWidth;
  const cores = navigator.hardwareConcurrency || 4;
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    return { count: 32000, label: '32,000 GRAINS' };
  }
  if (width < 640) {
    return { count: 44000, label: '44,000 GRAINS' };
  }
  if (width < 1024 || cores <= 2) {
    return { count: 72000, label: '72,000 GRAINS' };
  }
  return { count: 120000, label: '120,000 GRAINS' };
}

export interface ParticleTitleBuffers {
  positions: Float32Array;
  scatterTargets: Float32Array;
  seeds: Float32Array;
  shades: Float32Array;
  count: number;
}

/**
 * Rasterizes "Tushar Suryawanshi" left-aligned in large Cormorant Garamond
 * and samples `count` crisp 3D grain positions with minimal GC overhead.
 */
export function buildParticleTitleBuffers(count: number): ParticleTitleBuffers {
  const cw = 2400;
  const ch = 680;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  const positions = new Float32Array(count * 3);
  const scatterTargets = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  const shades = new Float32Array(count);

  let packedCoords = new Int32Array(0);
  let sampleLen = 0;

  if (ctx) {
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const leftPad = 110;
    ctx.font = '600 264px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Tushar', leftPad, ch * 0.30);

    ctx.font = '500 238px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Suryawanshi', leftPad, ch * 0.70);

    const img = ctx.getImageData(0, 0, cw, ch).data;
    let hits = 0;
    for (let y = 0; y < ch; y += 2) {
      const rowOffset = y * cw;
      for (let x = 0; x < cw; x += 2) {
        if (img[(rowOffset + x) * 4 + 3] > 64) hits++;
      }
    }

    packedCoords = new Int32Array(hits);
    let idx = 0;
    for (let y = 0; y < ch; y += 2) {
      const rowOffset = y * cw;
      for (let x = 0; x < cw; x += 2) {
        if (img[(rowOffset + x) * 4 + 3] > 64) {
          packedCoords[idx++] = x | (y << 12);
        }
      }
    }
    sampleLen = hits;
  }

  // Larger dramatic editorial scale
  const worldWidth = 10.6;
  const worldHeight = (ch / cw) * worldWidth;

  let seed = 0x517cc1b7;
  const rand = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) & 0x7fffffff) / 0x80000000;
  };

  // 98.5% crisp typography grains; 1.5% subtle floating embers
  const textGrainCount = Math.floor(count * 0.985);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const isAmbient = i >= textGrainCount || sampleLen === 0;

    let tx = 0;
    let ty = 0;
    let tz = 0;

    if (!isAmbient) {
      const packed = packedCoords[(rand() * sampleLen) | 0];
      const px = packed & 0xfff;
      const py = packed >>> 12;
      const jx = (rand() - 0.5) * 0.7;
      const jy = (rand() - 0.5) * 0.7;
      tx = ((px + jx) / cw - 0.5) * worldWidth;
      ty = (0.5 - (py + jy) / ch) * worldHeight;
      tz = (rand() - 0.5) * 0.09;
    } else {
      tx = (rand() - 0.5) * 14.0;
      ty = (rand() - 0.5) * 3.6 - 0.6;
      tz = (rand() - 0.5) * 5.0 - 1.0;
    }

    positions[i3] = tx;
    positions[i3 + 1] = ty;
    positions[i3 + 2] = tz;

    const angle = rand() * Math.PI * 2;
    const radius = 2.6 + rand() * 8.4;
    scatterTargets[i3] = tx + Math.cos(angle) * radius;
    scatterTargets[i3 + 1] = ty + (rand() * 3.0 - 0.8);
    scatterTargets[i3 + 2] = tz - 1.6 - rand() * 7.8;

    seeds[i3] = rand() * Math.PI * 2;
    seeds[i3 + 1] = 0.5 + rand() * 1.4;
    seeds[i3 + 2] = isAmbient ? -1.0 - rand() : 0.5 + rand() * 0.85;

    shades[i] = rand();
  }

  return { positions, scatterTargets, seeds, shades, count };
}
