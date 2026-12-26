import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { VIEWPOINTS } from '../data/portfolioData';
import { buildParticleTitleBuffers, detectParticleTier } from './particleText';

interface LakeCanvasProps {
  activeSectionIndex: number;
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
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    float h = clamp(vUv.y, 0.0, 1.0);

    vec3 zenith = vec3(0.055, 0.072, 0.098);
    vec3 mid = vec3(0.106, 0.133, 0.173);
    vec3 horizon = vec3(0.227, 0.239, 0.271);
    vec3 warmDusk = vec3(0.42, 0.30, 0.21);

    vec3 col = mix(horizon, mid, smoothstep(0.18, 0.56, h));
    col = mix(col, zenith, smoothstep(0.52, 0.96, h));

    // Soft twilight glow behind the valley
    float duskBand = exp(-pow((h - 0.22) * 6.8, 2.0));
    float centerGlow = exp(-pow((vUv.x - 0.5) * 2.0, 2.0));
    col += warmDusk * duskBand * centerGlow * 0.45;

    // Quiet stars in upper twilight sky
    if (h > 0.46) {
      vec2 grid = floor(vUv * vec2(260.0, 140.0));
      vec2 f = fract(vUv * vec2(260.0, 140.0)) - 0.5;
      float n = hash(grid);
      if (n > 0.9952) {
        float d = length(f);
        float twinkle = 0.55 + 0.45 * sin(uTime * (1.1 + n * 3.5) + n * 40.0);
        float star = smoothstep(0.18, 0.02, d) * twinkle * smoothstep(0.46, 0.78, h);
        col += vec3(0.98, 0.92, 0.78) * star * 0.65;
      }
    }

    gl_FragColor = vec4(col, 1.0);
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
  uniform vec3 uLanternPos;
  uniform vec3 uTitlePos;
  uniform vec2 uPointer;
  varying vec3 vWorldPos;

  void main() {
    vec2 p = vWorldPos.xz;

    // Calm multi-octave twilight ripples
    float w1 = sin(p.x * 1.45 + uTime * 0.68 + cos(p.y * 0.85) * 1.3);
    float w2 = sin(p.x * 3.2 - p.y * 2.1 + uTime * 1.12);
    float w3 = cos(p.x * 6.1 + p.y * 5.0 - uTime * 1.48);
    float ripple = w1 * 0.48 + w2 * 0.34 + w3 * 0.18;

    float ptrDist = length(p - vec2(uPointer.x * 6.0, -uPointer.y * 4.0 + 2.0));
    ripple += sin(ptrDist * 4.6 - uTime * 4.0) * exp(-ptrDist * 0.65) * 0.22;

    float fresnel = clamp(0.14 + 0.74 * smoothstep(-1.5, -24.0, vWorldPos.z), 0.12, 0.92);

    vec3 deepCol = vec3(0.042, 0.060, 0.086);
    vec3 reflectCol = vec3(0.165, 0.190, 0.232);

    vec3 col = mix(deepCol, reflectCol, fresnel + ripple * 0.036);

    // Mountain silhouette shadow reflected on water
    float shoreShadow = smoothstep(-24.0, -13.0, vWorldPos.z) * (1.0 - smoothstep(-13.0, -5.5, vWorldPos.z));
    col *= 1.0 - shoreShadow * 0.34;

    // Shimmering broken-mirror golden reflection column from dock lantern
    vec2 toLantern = vWorldPos.xz - uLanternPos.xz;
    float dx = toLantern.x + ripple * (0.11 + 0.032 * max(toLantern.y, 0.0));
    float lanternColumn = exp(-abs(dx) * 3.4) * exp(-max(0.0, vWorldPos.z - uLanternPos.z) * 0.14) * smoothstep(-6.0, 2.4, vWorldPos.z);
    float glint = smoothstep(0.32, 0.98, 0.52 + 0.48 * sin(p.y * 9.8 + ripple * 3.1 + uTime * 1.85));
    vec3 goldGlow = vec3(0.965, 0.827, 0.541);
    vec3 amberGlow = vec3(0.898, 0.663, 0.361);
    col += mix(amberGlow, goldGlow, glint) * lanternColumn * (0.58 + 0.75 * glint);

    float lanternRadial = exp(-length(toLantern) * 0.98);
    col += goldGlow * lanternRadial * 0.36;

    // Subtle specular reflection under the 120,000-grain gold title
    float titleDx = (vWorldPos.x - uTitlePos.x) + ripple * 0.20;
    float titleRefl = exp(-pow(titleDx * 0.28, 2.0)) * smoothstep(-11.0, 3.8, vWorldPos.z) * (1.0 - smoothstep(3.8, 8.5, vWorldPos.z));
    col += goldGlow * titleRefl * (0.075 + 0.08 * glint);

    // Distant horizon mist blend
    float farFog = smoothstep(-11.5, -28.0, vWorldPos.z);
    vec3 horizonFog = vec3(0.205, 0.220, 0.254);
    col = mix(col, horizonFog, farFog * 0.92);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const MIST_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MIST_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    float wave = 0.5 + 0.5 * sin(vUv.x * 12.0 + uTime * 0.18) * cos(vUv.x * 5.0 - uTime * 0.11);
    float vert = smoothstep(0.0, 0.28, vUv.y) * (1.0 - smoothstep(0.32, 1.0, vUv.y));
    float horiz = smoothstep(0.0, 0.2, vUv.x) * (1.0 - smoothstep(0.8, 1.0, vUv.x));
    float alpha = vert * horiz * (0.14 + 0.12 * wave);
    gl_FragColor = vec4(vec3(0.24, 0.26, 0.30), alpha);
  }
`;

const PARTICLE_VERT = /* glsl */ `
  attribute vec3 aScatter;
  attribute vec3 aSeed;
  attribute float aShade;

  uniform float uTime;
  uniform float uScrollMorph;
  uniform float uPixelRatio;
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

    float driftAmp = isAmbient ? 0.24 : (0.007 + 0.14 * easedMorph);
    basePos.x += sin(uTime * 0.55 * speed + phase) * driftAmp;
    basePos.y += cos(uTime * 0.65 * speed + phase * 1.3) * driftAmp * 0.85;
    basePos.z += sin(uTime * 0.45 * speed + phase * 0.7) * driftAmp * 0.5;

    vec3 diff = basePos - uHoverPos;
    float dist = length(diff.xy);
    float radius = 1.6;
    if (uHoverActive > 0.01 && dist < radius) {
      float falloff = pow(1.0 - dist / radius, 2.0) * uHoverActive;
      vec2 dir = dist > 0.001 ? normalize(diff.xy) : vec2(cos(phase), sin(phase));
      vec2 swirl = vec2(-dir.y, dir.x);
      basePos.xy += dir * falloff * 1.08 + swirl * falloff * 0.52 * sin(phase + uTime * 2.4);
      basePos.z += falloff * 0.75 * cos(phase * 2.0);
    }

    vec4 mvPosition = modelViewMatrix * vec4(basePos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = isAmbient ? (1.8 + abs(sizeFlag) * 1.1) : (1.52 + sizeFlag * 0.82);
    float perspectiveSize = baseSize * uPixelRatio * (9.2 / max(-mvPosition.z, 2.0));
    gl_PointSize = clamp(perspectiveSize, 1.0, 5.0);

    float twinkle = 0.76 + 0.24 * sin(uTime * (1.4 + speed) + phase * 3.1);
    float fadeScroll = isAmbient ? 0.72 : mix(1.0, 0.28, easedMorph);

    vec3 deepGold = vec3(0.898, 0.663, 0.361);
    vec3 brightGold = vec3(0.965, 0.827, 0.541);
    vec3 sparkIvory = vec3(1.0, 0.945, 0.82);

    vec3 grad = mix(deepGold, brightGold, aShade);
    vColor = aShade > 0.89 ? sparkIvory : grad;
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
    float core = exp(-d2 * 19.5);
    gl_FragColor = vec4(vColor, core * vAlpha * 0.92);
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

function terrainHeight(x: number, z: number): number {
  const bowl = Math.max(0, (-z - 12.0) * 0.19);
  const wing = Math.pow(Math.abs(x) * 0.048, 1.55);
  const ridges =
    Math.sin(x * 0.18 + z * 0.14) * 1.15 +
    Math.cos(x * 0.42 - z * 0.28) * 0.58 +
    Math.sin(x * 0.95 + z * 0.65) * 0.25;
  return (bowl + wing) * 1.15 + ridges * Math.min(1, bowl * 0.45) - 0.35;
}

export const LakeCanvas: React.FC<LakeCanvasProps> = ({
  activeSectionIndex,
  onTierDetected,
  onWebglStatus,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const activeIdxRef = useRef(activeSectionIndex);

  useEffect(() => {
    activeIdxRef.current = activeSectionIndex;
  }, [activeSectionIndex]);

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
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#272b33', 0.022);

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

    // 1) Twilight Sky Backdrop
    const skyUniforms = { uTime: { value: 0 } };
    const skyGeo = new THREE.PlaneGeometry(120, 62);
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: skyUniforms,
      depthWrite: false,
      fog: false,
    });
    const skyPlane = new THREE.Mesh(skyGeo, skyMat);
    skyPlane.position.set(0, 14, -44);
    scene.add(skyPlane);

    // 2) True 3D Displaced Mountain Basin + Instanced Pine Silhouettes
    const terrainGeo = new THREE.PlaneGeometry(76, 30, 110, 44);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i) - 24;
      posAttr.setY(i, terrainHeight(vx, vz));
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#131922'),
      roughness: 0.96,
      metalness: 0.02,
      flatShading: true,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, 0, -24);
    scene.add(terrainMesh);

    // Instanced 3D Pine Trees along the shoreline & ridges (single draw call)
    const pineCount = 360;
    const pineGeo = new THREE.ConeGeometry(0.42, 2.2, 6);
    pineGeo.translate(0, 1.1, 0);
    const pineMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0c1118'),
      roughness: 0.95,
      flatShading: true,
    });
    const pines = new THREE.InstancedMesh(pineGeo, pineMat, pineCount);
    const dummy = new THREE.Object3D();
    let pSeed = 918273;
    const nextRand = () => {
      pSeed = (pSeed * 16807) % 2147483647;
      return (pSeed - 1) / 2147483646;
    };

    for (let i = 0; i < pineCount; i++) {
      const px = (nextRand() - 0.5) * 60;
      const pz = -13.2 - nextRand() * 16.0;
      const py = Math.max(-0.15, terrainHeight(px, pz) - 0.1);
      const s = 0.55 + nextRand() * 1.15;
      dummy.position.set(px, py, pz);
      dummy.scale.set(s * (0.75 + nextRand() * 0.4), s, s * (0.75 + nextRand() * 0.4));
      dummy.rotation.y = nextRand() * Math.PI;
      dummy.updateMatrix();
      pines.setMatrixAt(i, dummy.matrix);
    }
    pines.instanceMatrix.needsUpdate = true;
    scene.add(pines);

    // Drifting shoreline mist layer
    const mistUniforms = { uTime: { value: 0 } };
    const mistGeo = new THREE.PlaneGeometry(58, 4.2);
    const mistMat = new THREE.ShaderMaterial({
      vertexShader: MIST_VERT,
      fragmentShader: MIST_FRAG,
      uniforms: mistUniforms,
      transparent: true,
      depthWrite: false,
      fog: false,
    });
    const mistMesh = new THREE.Mesh(mistGeo, mistMat);
    mistMesh.position.set(0, 1.35, -13.0);
    scene.add(mistMesh);

    // 3) Reflective Lake Shader Plane
    const lanternWorldPos = new THREE.Vector3(2.35, 0.72, 2.25);
    const titleWorldPos = new THREE.Vector3(0, 2.9, 0.2);

    const waterUniforms = {
      uTime: { value: 0 },
      uLanternPos: { value: lanternWorldPos },
      uTitlePos: { value: titleWorldPos },
      uPointer: { value: new THREE.Vector2(0, 0) },
    };
    const waterGeo = new THREE.PlaneGeometry(92, 58, 1, 1);
    const waterMat = new THREE.ShaderMaterial({
      vertexShader: WATER_VERT,
      fragmentShader: WATER_FRAG,
      uniforms: waterUniforms,
      fog: false,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.set(0, 0, -10);
    scene.add(waterMesh);

    // 4) Weathered Wooden Dock + Lantern (Lower-Right Foreground)
    const dockGroup = new THREE.Group();
    dockGroup.position.set(2.9, 0, 3.45);
    dockGroup.rotation.y = -0.35;
    scene.add(dockGroup);

    const woodMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3a2e27'),
      roughness: 0.9,
      metalness: 0.05,
    });
    const darkWoodMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#221b17'),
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
        fog: false,
      })
    );
    glowSprite.position.set(lx, 0.49, lz);
    glowSprite.scale.set(1.55, 1.55, 1);
    dockGroup.add(glowSprite);

    const lanternLight = new THREE.PointLight('#f6d38a', 4.8, 12, 1.55);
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
      uHoverPos: { value: new THREE.Vector3(999, 999, 0) },
      uHoverActive: { value: 0 },
    };

    const particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      uniforms: particleUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });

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
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();
    const desiredCamPos = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) {
        clock.getDelta();
        return;
      }

      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      pointerNdc.lerp(pointerTargetNdc, 1 - Math.exp(-dt * 8.0));

      skyUniforms.uTime.value = elapsed;
      mistUniforms.uTime.value = elapsed;
      waterUniforms.uTime.value = elapsed;
      waterUniforms.uPointer.value.copy(pointerNdc);
      particleUniforms.uTime.value = elapsed;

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
      lanternLight.intensity = 4.6 * flicker;
      glowSprite.scale.set(1.52 * flicker, 1.52 * flicker, 1);

      const vp = VIEWPOINTS[activeIdxRef.current] || VIEWPOINTS[0];
      desiredCamPos.set(
        vp.cameraPos[0] + pointerNdc.x * 0.34,
        vp.cameraPos[1] + pointerNdc.y * 0.14,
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
      terrainGeo.dispose();
      terrainMat.dispose();
      pineGeo.dispose();
      pineMat.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      waterGeo.dispose();
      waterMat.dispose();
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
