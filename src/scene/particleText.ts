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
 * Rasterizes "Tushar Suryawanshi" onto a high-resolution offscreen canvas
 * and samples `count` crisp 3D grain positions with minimal GC overhead.
 */
export function buildParticleTitleBuffers(count: number): ParticleTitleBuffers {
  const cw = 2200;
  const ch = 640;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  const positions = new Float32Array(count * 3);
  const scatterTargets = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  const shades = new Float32Array(count);

  // Store packed (x | (y << 12)) coordinates in a flat Int32Array to avoid object allocation
  let packedCoords = new Int32Array(0);
  let sampleLen = 0;

  if (ctx) {
    ctx.clearRect(0, 0, cw, ch);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '600 224px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Tushar', cw / 2, ch * 0.32);

    ctx.font = '500 202px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Suryawanshi', cw / 2, ch * 0.69);

    const img = ctx.getImageData(0, 0, cw, ch).data;
    // Two-pass count + fill avoids dynamic array resizing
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

  const worldWidth = 8.9;
  const worldHeight = (ch / cw) * worldWidth;

  // Fast Xorshift32 PRNG
  let seed = 0x517cc1b7;
  const rand = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) & 0x7fffffff) / 0x80000000;
  };

  // 93% crisp letterform grains, 7% drifting lake fireflies
  const textGrainCount = Math.floor(count * 0.93);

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
      // Tight sub-pixel jitter keeps serif edges razor sharp
      const jx = (rand() - 0.5) * 0.75;
      const jy = (rand() - 0.5) * 0.75;
      tx = ((px + jx) / cw - 0.5) * worldWidth;
      ty = (0.5 - (py + jy) / ch) * worldHeight;
      tz = (rand() - 0.5) * 0.11;
    } else {
      tx = (rand() - 0.5) * 17.5;
      ty = (rand() - 0.35) * 6.2;
      tz = (rand() - 0.5) * 7.5 - 1.4;
    }

    positions[i3] = tx;
    positions[i3 + 1] = ty;
    positions[i3 + 2] = tz;

    const angle = rand() * Math.PI * 2;
    const radius = 2.8 + rand() * 8.8;
    scatterTargets[i3] = tx + Math.cos(angle) * radius;
    scatterTargets[i3 + 1] = ty + (rand() * 3.4 - 0.9);
    scatterTargets[i3 + 2] = tz - 1.8 - rand() * 8.2;

    seeds[i3] = rand() * Math.PI * 2;
    seeds[i3 + 1] = 0.5 + rand() * 1.4;
    seeds[i3 + 2] = isAmbient ? -1.0 - rand() : 0.45 + rand() * 0.85;

    // 0..1 shade weight for GPU gold gradient (#e5a95c -> #f6d38a -> #fff2cf)
    shades[i] = rand();
  }

  return { positions, scatterTargets, seeds, shades, count };
}
