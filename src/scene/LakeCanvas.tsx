import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { VIEWPOINTS } from '../data/portfolioData';
import { buildParticleTitleBuffers, detectParticleTier } from './particleText';

interface LakeCanvasProps {
  activeSectionIndex: number;
  isLightTheme: boolean;
  onTierDetected?: (label: string, count: number) => void;
  onWebglStatus?: (ok: boolean) => void;
}

const SKY_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uLightMode;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    float h = clamp(vUv.y, 0.0, 1.0);

    vec3 darkZenith = vec3(0.062, 0.082, 0.110);
    vec3 darkMid = vec3(0.106, 0.133, 0.173);
    vec3 darkHorizon = vec3(0.227, 0.239, 0.271);
    vec3 darkWarmGlow = vec3(0.41, 0.29, 0.20);

    vec3 lightZenith = vec3(0.67, 0.74, 0.83);
    vec3 lightMid = vec3(0.81, 0.85, 0.90);
    vec3 lightHorizon = vec3(0.92, 0.89, 0.85);
    vec3 lightWarmGlow = vec3(0.97, 0.87, 0.74);

    vec3 zenith = mix(darkZenith, lightZenith, uLightMode);
    vec3 mid = mix(darkMid, lightMid, uLightMode);
    vec3 horizon = mix(darkHorizon, lightHorizon, uLightMode);
    vec3 warmGlow = mix(darkWarmGlow, lightWarmGlow, uLightMode);

    vec3 col = mix(horizon, mid, smoothstep(0.16, 0.54, h));
    col = mix(col, zenith, smoothstep(0.50, 0.95, h));

    float duskBand = exp(-pow((h - 0.21) * 7.2, 2.0));
    float centerGlow = exp(-pow((vUv.x - 0.52) * 2.1, 2.0));
    col += warmGlow * duskBand * centerGlow * (0.44 - 0.20 * uLightMode);

    // Subtle twilight stars above horizon (dark mode)
    if (uLightMode < 0.85 && h > 0.43) {
      vec2 grid = floor(vUv * vec2(280.0, 150.0));
      vec2 f = fract(vUv * vec2(280.0, 150.0)) - 0.5;
      float n = hash(grid);
      if (n > 0.9942) {
        float d = length(f);
        float twinkle = 0.55 + 0.45 * sin(uTime * (1.2 + n * 4.0) + n * 40.0);
        float star = smoothstep(0.20, 0.02, d) * twinkle * smoothstep(0.43, 0.76, h);
        col += vec3(0.98, 0.91, 0.74) * star * (1.0 - uLightMode) * 0.78;
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

const RIDGE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RIDGE_FRAG = /* glsl */ `
  uniform float uSeed;
  uniform float uHeightScale;
  uniform float uFogAmount;
  uniform float uLightMode;
  uniform vec3 uBaseColor;
  varying vec2 vUv;

  float hash1(float p) {
    return fract(sin(p * 127.1 + uSeed * 31.7) * 43758.5453);
  }

  float noise1(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(hash1(i), hash1(i + 1.0), u);
  }

  void main() {
    float x = vUv.x * 15.0 + uSeed * 7.3;
    float mountain =
      0.24 * noise1(x * 0.34) +
      0.16 * noise1(x * 0.92) +
      0.07 * noise1(x * 2.35);

    // Organic varied pine silhouette clusters
    float pineFreq = vUv.x * 210.0 + uSeed * 19.0;
    float pineCell = floor(pineFreq);
    float jitter = (hash1(pineCell + 5.1) - 0.5) * 0.36;
    float pineLocal = abs(fract(pineFreq) - 0.5 + jitter) * 2.2;
    float treePresent = step(0.18, hash1(pineCell + 11.3));
    float pineH = treePresent * (0.018 + 0.062 * hash1(pineCell)) * max(0.0, 1.0 - pineLocal * 0.95);
    float fineBranches = 0.008 * sin(pineLocal * 18.0) * treePresent * max(0.0, 1.0 - pineLocal);

    float ridgeLine = 0.14 + mountain * uHeightScale + pineH + fineBranches;
    if (vUv.y > ridgeLine) discard;

    float mist = smoothstep(0.0, ridgeLine, vUv.y);
    vec3 darkCol = mix(uBaseColor * 0.82, uBaseColor, mist);
    vec3 lightCol = mix(vec3(0.55, 0.62, 0.70), vec3(0.41, 0.49, 0.58), mist);
    vec3 col = mix(darkCol, lightCol, uLightMode);

    vec3 fogTarget = mix(vec3(0.20, 0.22, 0.26), vec3(0.86, 0.87, 0.89), uLightMode);
    col = mix(col, fogTarget, uFogAmount);

    float alpha = smoothstep(0.0, 0.05, vUv.y);
    gl_FragColor = vec4(col, alpha);
  }
`;

const WATER_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uLightMode;
  uniform vec3 uLanternPos;
  uniform vec3 uTitlePos;
  uniform vec2 uPointer;
  varying vec3 vWorldPos;

  void main() {
    vec2 p = vWorldPos.xz;

    float w1 = sin(p.x * 1.45 + uTime * 0.72 + cos(p.y * 0.88) * 1.35);
    float w2 = sin(p.x * 3.1 - p.y * 2.05 + uTime * 1.18);
    float w3 = cos(p.x * 5.8 + p.y * 4.8 - uTime * 1.55);
    float ripple = w1 * 0.48 + w2 * 0.34 + w3 * 0.18;

    float ptrDist = length(p - vec2(uPointer.x * 6.0, -uPointer.y * 4.0 + 2.0));
    ripple += sin(ptrDist * 4.8 - uTime * 4.2) * exp(-ptrDist * 0.6) * 0.28;

    float fresnel = clamp(0.16 + 0.70 * smoothstep(-2.0, -28.0, vWorldPos.z), 0.12, 0.92);

    vec3 deepCol = mix(vec3(0.048, 0.068, 0.095), vec3(0.49, 0.58, 0.67), uLightMode);
    vec3 reflectCol = mix(vec3(0.18, 0.205, 0.248), vec3(0.84, 0.85, 0.87), uLightMode);

    vec3 col = mix(deepCol, reflectCol, fresnel + ripple * 0.042);

    // Subtle pine reflection band near far shoreline
    float shoreShadow = smoothstep(-26.0, -14.0, vWorldPos.z) * (1.0 - smoothstep(-14.0, -6.0, vWorldPos.z));
    col *= 1.0 - shoreShadow * (0.30 - 0.14 * uLightMode);

    // Crisp broken-mirror golden reflection column from dock lantern
    vec2 toLantern = vWorldPos.xz - uLanternPos.xz;
    float dx = toLantern.x + ripple * (0.12 + 0.035 * max(toLantern.y, 0.0));
    float lanternColumn = exp(-abs(dx) * 3.5) * exp(-max(0.0, vWorldPos.z - uLanternPos.z) * 0.15) * smoothstep(-6.0, 2.2, vWorldPos.z);
    float glint = smoothstep(0.35, 0.98, 0.52 + 0.48 * sin(p.y * 9.5 + ripple * 3.2 + uTime * 1.9));
    vec3 goldGlow = vec3(0.965, 0.827, 0.541);
    vec3 amberGlow = vec3(0.898, 0.663, 0.361);
    col += mix(amberGlow, goldGlow, glint) * lanternColumn * (0.55 + 0.72 * glint) * (1.0 - 0.45 * uLightMode);

    float lanternRadial = exp(-length(toLantern) * 1.05);
    col += goldGlow * lanternRadial * 0.34 * (1.0 - 0.4 * uLightMode);

    // Subtle golden shimmer under the 120k particle title
    float titleDx = (vWorldPos.x - uTitlePos.x) + ripple * 0.20;
    float titleRefl = exp(-pow(titleDx * 0.30, 2.0)) * smoothstep(-11.0, 3.8, vWorldPos.z) * (1.0 - smoothstep(3.8, 8.5, vWorldPos.z));
    col += goldGlow * titleRefl * (0.08 + 0.09 * glint) * (1.0 - 0.45 * uLightMode);

    // Far horizon mist blend
    float farFog = smoothstep(-12.0, -32.0, vWorldPos.z);
    vec3 horizonFog = mix(vec3(0.21, 0.225, 0.26), vec3(0.87, 0.86, 0.85), uLightMode);
    col = mix(col, horizonFog, farFog * 0.88);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const PARTICLE_VERT = /* glsl */ `
  attribute vec3 aScatter;
  attribute vec3 aSeed;
  attribute float aShade;

  uniform float uTime;
  uniform float uScrollMorph;
  uniform float uPixelRatio;
  uniform float uLightMode;
  uniform vec3 uHoverPos;
  uniform float uHoverActive;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float phase = aSeed.x;
    float speed = aSeed.y;
    float sizeFlag = aSeed.z;
    bool isAmbient = sizeFlag < 0.0;

    float morph = clamp(uScrollMorph, 0.0, 1.0);
    float easedMorph = morph * morph * (3.0 - 2.0 * morph);

    vec3 basePos = mix(position, aScatter, easedMorph);

    float driftAmp = isAmbient ? 0.22 : (0.008 + 0.14 * easedMorph);
    basePos.x += sin(uTime * 0.55 * speed + phase) * driftAmp;
    basePos.y += cos(uTime * 0.65 * speed + phase * 1.3) * driftAmp * 0.85;
    basePos.z += sin(uTime * 0.45 * speed + phase * 0.7) * driftAmp * 0.5;

    vec3 diff = basePos - uHoverPos;
    float dist = length(diff.xy);
    float radius = 1.55;
    if (uHoverActive > 0.01 && dist < radius) {
      float falloff = pow(1.0 - dist / radius, 2.0) * uHoverActive;
      vec2 dir = dist > 0.001 ? normalize(diff.xy) : vec2(cos(phase), sin(phase));
      vec2 swirl = vec2(-dir.y, dir.x);
      basePos.xy += dir * falloff * 1.05 + swirl * falloff * 0.5 * sin(phase + uTime * 2.5);
      basePos.z += falloff * 0.75 * cos(phase * 2.0);
    }

    vec4 mvPosition = modelViewMatrix * vec4(basePos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Tight, crisp grain sizing so Cormorant Garamond serifs stay razor-sharp
    float baseSize = isAmbient ? (1.8 + abs(sizeFlag) * 1.1) : (1.55 + sizeFlag * 0.85);
    float perspectiveSize = baseSize * uPixelRatio * (9.2 / max(-mvPosition.z, 2.0));
    gl_PointSize = clamp(perspectiveSize, 1.0, 5.2);

    float twinkle = 0.76 + 0.24 * sin(uTime * (1.5 + speed) + phase * 3.1);
    float fadeScroll = isAmbient ? 0.72 : mix(1.0, 0.30, easedMorph);

    // GPU-driven champagne gold <-> burnished bronze palette (zero CPU rebuild on theme switch)
    vec3 darkDeep = vec3(0.898, 0.663, 0.361);
    vec3 darkBright = vec3(0.965, 0.827, 0.541);
    vec3 darkSpark = vec3(1.0, 0.945, 0.81);

    vec3 lightDeep = vec3(0.55, 0.32, 0.07);
    vec3 lightBright = vec3(0.76, 0.49, 0.14);
    vec3 lightSpark = vec3(0.88, 0.68, 0.30);

    vec3 deep = mix(darkDeep, lightDeep, uLightMode);
    vec3 bright = mix(darkBright, lightBright, uLightMode);
    vec3 spark = mix(darkSpark, lightSpark, uLightMode);

    vec3 grad = mix(deep, bright, aShade);
    vColor = aShade > 0.88 ? spark : grad;
    vAlpha = twinkle * fadeScroll;
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d2 = dot(uv, uv);
    if (d2 > 0.25) discard;
    // Crisp luminous pinpoint core with tight halo
    float core = exp(-d2 * 22.0);
    gl_FragColor = vec4(vColor, core * vAlpha);
  }
`;

function createLanternGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 246, 218, 1.0)');
    grad.addColorStop(0.22, 'rgba(246, 211, 138, 0.72)');
    grad.addColorStop(0.54, 'rgba(229, 169, 92, 0.22)');
    grad.addColorStop(1, 'rgba(229, 169, 92, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

export const LakeCanvas: React.FC<LakeCanvasProps> = ({
  activeSectionIndex,
  isLightTheme,
  onTierDetected,
  onWebglStatus,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const activeIdxRef = useRef(activeSectionIndex);
  const lightThemeRef = useRef(isLightTheme);
  const particlesMatRef = useRef<THREE.ShaderMaterial | null>(null);

  useEffect(() => {
    activeIdxRef.current = activeSectionIndex;
  }, [activeSectionIndex]);

  useEffect(() => {
    lightThemeRef.current = isLightTheme;
    const mat = particlesMatRef.current;
    if (mat) {
      mat.blending = isLightTheme ? THREE.NormalBlending : THREE.AdditiveBlending;
      mat.needsUpdate = true;
    }
  }, [isLightTheme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      onWebglStatus?.(false);
      return;
    }

    onWebglStatus?.(true);
    // Cap pixel ratio at 1.6 for sharp particles with ~36% lower fragment fill-rate vs DPR 2
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      46,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      120
    );
    const initView = VIEWPOINTS[0];
    camera.position.set(...initView.cameraPos);
    const currentLookAt = new THREE.Vector3(...initView.cameraTarget);
    camera.lookAt(currentLookAt);

    // 1) Twilight Sky
    const skyUniforms = {
      uTime: { value: 0 },
      uLightMode: { value: lightThemeRef.current ? 1.0 : 0.0 },
    };
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: skyUniforms,
      depthWrite: false,
    });
    const skyGeo = new THREE.PlaneGeometry(110, 56);
    const skyPlane = new THREE.Mesh(skyGeo, skyMat);
    skyPlane.position.set(0, 12, -42);
    scene.add(skyPlane);

    // 2) Parallax Pine Ridges
    const ridgeConfigs = [
      { z: -34, y: 3.1, w: 84, h: 12, seed: 1.4, heightScale: 1.15, fog: 0.62, color: new THREE.Color('#1a222d') },
      { z: -25, y: 2.35, w: 68, h: 9.5, seed: 3.9, heightScale: 0.95, fog: 0.36, color: new THREE.Color('#141b24') },
      { z: -17, y: 1.65, w: 54, h: 7.2, seed: 7.1, heightScale: 0.78, fog: 0.14, color: new THREE.Color('#0f151d') },
    ];
    const ridgeUniformsList: Array<{ uLightMode: { value: number } }> = [];
    const ridgeMeshes: THREE.Mesh[] = [];
    const ridgeGeos: THREE.BufferGeometry[] = [];
    const ridgeMats: THREE.ShaderMaterial[] = [];

    ridgeConfigs.forEach((cfg) => {
      const uniforms = {
        uSeed: { value: cfg.seed },
        uHeightScale: { value: cfg.heightScale },
        uFogAmount: { value: cfg.fog },
        uLightMode: { value: lightThemeRef.current ? 1.0 : 0.0 },
        uBaseColor: { value: cfg.color },
      };
      ridgeUniformsList.push(uniforms);
      const geo = new THREE.PlaneGeometry(cfg.w, cfg.h);
      const mat = new THREE.ShaderMaterial({
        vertexShader: RIDGE_VERT,
        fragmentShader: RIDGE_FRAG,
        uniforms,
        transparent: true,
        depthWrite: false,
      });
      ridgeGeos.push(geo);
      ridgeMats.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, cfg.y, cfg.z);
      scene.add(mesh);
      ridgeMeshes.push(mesh);
    });

    // 3) Reflective Lake Shader Plane
    const lanternWorldPos = new THREE.Vector3(2.45, 0.72, 2.35);
    const titleBaseX = window.innerWidth >= 1040 ? -1.45 : 0;
    const titleWorldPos = new THREE.Vector3(titleBaseX, 2.68, 0.25);

    const waterUniforms = {
      uTime: { value: 0 },
      uLightMode: { value: lightThemeRef.current ? 1.0 : 0.0 },
      uLanternPos: { value: lanternWorldPos },
      uTitlePos: { value: titleWorldPos },
      uPointer: { value: new THREE.Vector2(0, 0) },
    };
    const waterGeo = new THREE.PlaneGeometry(88, 56, 1, 1);
    const waterMat = new THREE.ShaderMaterial({
      vertexShader: WATER_VERT,
      fragmentShader: WATER_FRAG,
      uniforms: waterUniforms,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.set(0, 0, -10);
    scene.add(waterMesh);

    // 4) Weathered Wooden Dock + Sculpted Lantern (Lower-Right)
    const dockGroup = new THREE.Group();
    dockGroup.position.set(2.95, 0, 3.6);
    dockGroup.rotation.y = -0.32;
    scene.add(dockGroup);

    const woodMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3b2f28'),
      roughness: 0.9,
      metalness: 0.05,
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#231c18'),
      roughness: 0.95,
      metalness: 0.04,
    });
    const ironMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1c2026'),
      roughness: 0.45,
      metalness: 0.82,
    });

    [-0.68, 0.68].forEach((xOffset) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 4.4), darkWoodMat);
      beam.position.set(xOffset, 0.22, 0.2);
      dockGroup.add(beam);
    });

    for (let i = 0; i < 16; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.055, 0.215), woodMat);
      plank.position.set(
        Math.sin(i * 4.1) * 0.015,
        0.29 + Math.cos(i * 2.3) * 0.004,
        -1.78 + i * 0.265
      );
      plank.rotation.y = Math.sin(i * 3.7) * 0.01;
      dockGroup.add(plank);
    }

    const pilingCoords: Array<[number, number, number]> = [
      [-0.78, 0.48, -1.65],
      [0.78, 0.44, -1.65],
      [-0.78, 0.36, -0.35],
      [0.78, 0.36, -0.35],
      [-0.78, 0.34, 0.95],
      [0.78, 0.34, 0.95],
    ];
    pilingCoords.forEach(([px, hAbove, pz]) => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.072, 0.086, 0.9 + hAbove, 10),
        darkWoodMat
      );
      post.position.set(px, (0.9 + hAbove) * 0.5 - 0.35, pz);
      dockGroup.add(post);
    });

    // Sculpted Lantern
    const lx = -0.58;
    const lz = -1.52;
    const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.112, 0.055, 8), ironMat);
    lanternBase.position.set(lx, 0.35, lz);
    dockGroup.add(lanternBase);

    const lanternGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.062, 0.21, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2cc') })
    );
    lanternGlass.position.set(lx, 0.48, lz);
    dockGroup.add(lanternGlass);

    // 4 wrought-iron corner struts around lantern glass
    for (let s = 0; s < 4; s++) {
      const ang = (s * Math.PI) / 2 + Math.PI / 4;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), ironMat);
      strut.position.set(lx + Math.cos(ang) * 0.078, 0.48, lz + Math.sin(ang) * 0.078);
      dockGroup.add(strut);
    }

    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.085, 8), ironMat);
    lanternCap.position.set(lx, 0.625, lz);
    dockGroup.add(lanternCap);

    const glowTex = createLanternGlowTexture();
    const glowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: new THREE.Color('#f6d38a'),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glowSprite.position.set(lx, 0.49, lz);
    glowSprite.scale.set(1.5, 1.5, 1);
    dockGroup.add(glowSprite);

    const lanternLight = new THREE.PointLight('#f6d38a', 4.6, 11, 1.6);
    lanternLight.position.set(lx, 0.54, lz);
    dockGroup.add(lanternLight);

    scene.add(new THREE.AmbientLight('#5e728a', 0.85));
    const moonDirLight = new THREE.DirectionalLight('#9ab2cf', 0.65);
    moonDirLight.position.set(-6, 9, -8);
    scene.add(moonDirLight);

    dockGroup.updateMatrixWorld(true);
    lanternGlass.getWorldPosition(lanternWorldPos);
    waterUniforms.uLanternPos.value.copy(lanternWorldPos);

    // 5) 120,000-Grain Particle Title
    const tier = detectParticleTier();
    onTierDetected?.(tier.label, tier.count);

    const particleUniforms = {
      uTime: { value: 0 },
      uScrollMorph: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uLightMode: { value: lightThemeRef.current ? 1.0 : 0.0 },
      uHoverPos: { value: new THREE.Vector3(999, 999, 0) },
      uHoverActive: { value: 0 },
    };

    const particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      uniforms: particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: lightThemeRef.current ? THREE.NormalBlending : THREE.AdditiveBlending,
    });
    particlesMatRef.current = particleMat;

    const particleGeo = new THREE.BufferGeometry();
    const particlePoints = new THREE.Points(particleGeo, particleMat);
    particlePoints.position.copy(titleWorldPos);
    scene.add(particlePoints);

    let disposed = false;
    const initParticles = () => {
      if (disposed) return;
      const buffers = buildParticleTitleBuffers(tier.count);
      particleGeo.setAttribute('position', new THREE.BufferAttribute(buffers.positions, 3));
      particleGeo.setAttribute('aScatter', new THREE.BufferAttribute(buffers.scatterTargets, 3));
      particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(buffers.seeds, 3));
      particleGeo.setAttribute('aShade', new THREE.BufferAttribute(buffers.shades, 1));
      particleGeo.computeBoundingSphere();
    };

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(initParticles);
    } else {
      initParticles();
    }

    const pointerNdc = new THREE.Vector2(0, 0);
    const pointerTargetNdc = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const titlePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -titleWorldPos.z);
    const intersectPoint = new THREE.Vector3();
    let hoverTarget = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerTargetNdc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      hoverTarget = 1;
    };
    const onPointerLeave = () => {
      hoverTarget = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const nextX = w >= 1040 ? -1.45 : 0;
      particlePoints.position.x = nextX;
      waterUniforms.uTitlePos.value.x = nextX;
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      // Skip GPU work when tab is hidden
      if (document.hidden) {
        clock.getDelta();
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      pointerNdc.lerp(pointerTargetNdc, 1 - Math.exp(-dt * 8.0));

      const targetLight = lightThemeRef.current ? 1.0 : 0.0;
      const nextLight = THREE.MathUtils.lerp(skyUniforms.uLightMode.value, targetLight, 1 - Math.exp(-dt * 5.0));
      skyUniforms.uLightMode.value = nextLight;
      waterUniforms.uLightMode.value = nextLight;
      particleUniforms.uLightMode.value = nextLight;
      ridgeUniformsList.forEach((u) => {
        u.uLightMode.value = nextLight;
      });

      skyUniforms.uTime.value = elapsed;
      waterUniforms.uTime.value = elapsed;
      waterUniforms.uPointer.value.copy(pointerNdc);
      particleUniforms.uTime.value = elapsed;

      // Read scroll directly here so scrolling never causes React re-renders
      const vh = Math.max(window.innerHeight, 1);
      const targetMorph = THREE.MathUtils.clamp((window.scrollY / vh) * 1.45, 0, 1);
      particleUniforms.uScrollMorph.value = THREE.MathUtils.lerp(
        particleUniforms.uScrollMorph.value,
        targetMorph,
        1 - Math.exp(-dt * 5.2)
      );

      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(titlePlane, intersectPoint)) {
        particleUniforms.uHoverPos.value.set(
          intersectPoint.x - particlePoints.position.x,
          intersectPoint.y - particlePoints.position.y,
          intersectPoint.z - particlePoints.position.z
        );
      }
      particleUniforms.uHoverActive.value = THREE.MathUtils.lerp(
        particleUniforms.uHoverActive.value,
        hoverTarget,
        1 - Math.exp(-dt * 6.0)
      );

      const flicker = 1 + Math.sin(elapsed * 2.6) * 0.06 + Math.sin(elapsed * 6.3) * 0.025;
      lanternLight.intensity = 4.4 * flicker;
      glowSprite.scale.set(1.48 * flicker, 1.48 * flicker, 1);

      ridgeMeshes.forEach((mesh, idx) => {
        mesh.position.x = -pointerNdc.x * (idx + 1) * 0.14;
      });

      const vp = VIEWPOINTS[activeIdxRef.current] || VIEWPOINTS[0];
      desiredCamPos.set(
        vp.cameraPos[0] + pointerNdc.x * 0.32,
        vp.cameraPos[1] + pointerNdc.y * 0.15,
        vp.cameraPos[2]
      );
      desiredTarget.set(
        vp.cameraTarget[0] + pointerNdc.x * 0.11,
        vp.cameraTarget[1] + pointerNdc.y * 0.07,
        vp.cameraTarget[2]
      );

      const camSmooth = 1 - Math.exp(-dt * 2.8);
      camera.position.lerp(desiredCamPos, camSmooth);
      currentLookAt.lerp(desiredTarget, camSmooth);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      particleGeo.dispose();
      particleMat.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      waterGeo.dispose();
      waterMat.dispose();
      ridgeGeos.forEach((g) => g.dispose());
      ridgeMats.forEach((m) => m.dispose());
      glowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onTierDetected, onWebglStatus]);

  return (
    <div
      ref={containerRef}
      className="webgl-backdrop"
      aria-hidden="true"
      style={
        webglFailed
          ? {
              background:
                'radial-gradient(ellipse at 52% 45%, rgba(246, 211, 138, 0.16), transparent 55%), linear-gradient(180deg, #1b222c 0%, #3a3d45 48%, #12171e 100%)',
            }
          : undefined
      }
    />
  );
};
