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

export interface LakeGrainBuffers {
  positions: Float32Array;
  scatterTargets: Float32Array;
  seeds: Float32Array;
  shades: Float32Array;
  count: number;
}

/**
 * Generates `count` (up to 120,000) volumetric champagne-gold grains of light
 * suspended in flowing twilight ribbons above the mountain lake.
 */
export function buildAmbientLakeGrains(count: number): LakeGrainBuffers {
  const positions = new Float32Array(count * 3);
  const scatterTargets = new Float32Array(count * 3);
  const seeds = new Float32Array(count * 3);
  const shades = new Float32Array(count);

  let seed = 0x517cc1b7;
  const rand = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) & 0x7fffffff) / 0x80000000;
  };

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    // Flow grains along sweeping twilight currents above the lake and around the right showcase
    const u = rand() * 2 - 1;
    const band = Math.sin(u * 2.4) * 1.15 + Math.cos(u * 1.1) * 0.65;
    const spreadY = (rand() - 0.5) * 4.4 * (0.45 + rand() * 0.65);

    const tx = u * 11.5;
    const ty = 1.85 + band * 0.55 + spreadY;
    const tz = -1.5 - rand() * 14.5;

    positions[i3] = tx;
    positions[i3 + 1] = ty;
    positions[i3 + 2] = tz;

    const angle = rand() * Math.PI * 2;
    const radius = 2.4 + rand() * 7.5;
    scatterTargets[i3] = tx + Math.cos(angle) * radius;
    scatterTargets[i3 + 1] = ty + (rand() * 2.8 - 0.8);
    scatterTargets[i3 + 2] = tz - 2.0 - rand() * 6.0;

    seeds[i3] = rand() * Math.PI * 2;
    seeds[i3 + 1] = 0.4 + rand() * 1.3;
    seeds[i3 + 2] = 0.35 + rand() * 0.95;

    shades[i] = rand();
  }

  return { positions, scatterTargets, seeds, shades, count };
}
