import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { VIEWPOINTS } from '../data/portfolioData';
import { buildParticleTitleBuffers, detectParticleTier } from './particleText';

interface LakeCanvasProps {
  activeSectionIndex: number;
  beaconIndex: number;
  onBeaconClick?: () => void;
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
    vec3 horizon = vec3(0.220, 0.232, 0.264);
    vec3 warmDusk = vec3(0.39, 0.28, 0.20);

    vec3 col = mix(horizon, mid, smoothstep(0.18, 0.56, h));
    col = mix(col, zenith, smoothstep(0.54, 0.96, h));

    float duskBand = exp(-pow((h - 0.21) * 6.8, 2.0));
    float centerGlow = exp(-pow((vUv.x - 0.55) * 1.9, 2.0));
    col += warmDusk * duskBand * centerGlow * 0.40;

    // Sparse, delicate zenith stars
    if (h > 0.55) {
      vec2 grid = floor(vUv * vec2(260.0, 140.0));
      vec2 f = fract(vUv * vec2(260.0, 140.0)) - 0.5;
      float n = hash(grid);
      if (n > 0.9978) {
        float d = length(f);
        float twinkle = 0.55 + 0.45 * sin(uTime * (1.0 + n * 3.0) + n * 40.0);
        float star = smoothstep(0.14, 0.02, d) * twinkle * smoothstep(0.55, 0.85, h);
        col += vec3(0.98, 0.92, 0.80) * star * 0.55;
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
  uniform vec3 uBeaconPos;
  uniform vec3 uTitlePos;
  uniform vec2 uPointer;
  varying vec3 vWorldPos;

  void main() {
    vec2 p = vWorldPos.xz;

    // Fine realistic horizontal lake micro-ripples (no coarse zebra stripes)
    float r1 = sin(p.y * 12.0 + sin(p.x * 1.8) * 1.6 + uTime * 0.95);
    float r2 = cos(p.y * 23.0 - p.x * 2.4 - uTime * 1.35);
    float r3 = sin(p.x * 4.5 + p.y * 34.0 + uTime * 1.7);
    float ripple = r1 * 0.48 + r2 * 0.34 + r3 * 0.18;

    float fresnel = clamp(0.15 + 0.72 * smoothstep(-1.5, -24.0, vWorldPos.z), 0.12, 0.92);

    vec3 deepCol = vec3(0.044, 0.062, 0.088);
    vec3 reflectCol = vec3(0.165, 0.188, 0.228);

    vec3 col = mix(deepCol, reflectCol, fresnel + ripple * 0.012);

    // Soft mountain reflection darkening along far shore
    float shoreShadow = smoothstep(-23.0, -13.0, vWorldPos.z) * (1.0 - smoothstep(-13.0, -6.0, vWorldPos.z));
    col *= 1.0 - shoreShadow * 0.32;

    // Warm champagne-gold broken-mirror reflection beneath the 3D Beacon on the right
    vec2 toBeacon = vWorldPos.xz - uBeaconPos.xz;
    float dx = toBeacon.x + ripple * (0.14 + 0.04 * max(toBeacon.y, 0.0));
    float beaconColumn = exp(-abs(dx) * 2.3) * exp(-max(0.0, vWorldPos.z - uBeaconPos.z) * 0.13) * smoothstep(-7.0, 2.0, vWorldPos.z);
    float glint = smoothstep(0.28, 0.98, 0.50 + 0.50 * sin(p.y * 14.0 + ripple * 2.6 + uTime * 1.9));
    vec3 goldGlow = vec3(0.965, 0.827, 0.541);
    vec3 amberGlow = vec3(0.898, 0.663, 0.361);
    col += mix(amberGlow, goldGlow, glint) * beaconColumn * (0.42 + 0.62 * glint);

    float beaconRadial = exp(-length(toBeacon) * 0.68);
    col += goldGlow * beaconRadial * 0.22;

    // Subtle warm shimmer below the left-aligned particle title
    float titleDx = (vWorldPos.x - (uTitlePos.x + 1.2)) + ripple * 0.16;
    float titleRefl = exp(-pow(titleDx * 0.22, 2.0)) * smoothstep(-11.0, 3.8, vWorldPos.z) * (1.0 - smoothstep(3.8, 8.5, vWorldPos.z));
    col += goldGlow * titleRefl * (0.055 + 0.065 * glint);

    // Subtle pointer ripple highlight
    float ptrDist = length(p - vec2(uPointer.x * 5.5, -uPointer.y * 3.5 + 1.8));
    float ptrGlow = exp(-ptrDist * 1.2) * (0.04 + 0.03 * sin(ptrDist * 8.0 - uTime * 4.5));
    col += goldGlow * max(0.0, ptrGlow);

    // Far horizon mist blend
    float farFog = smoothstep(-11.5, -27.0, vWorldPos.z);
    vec3 horizonFog = vec3(0.200, 0.214, 0.246);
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
    float wave = 0.5 + 0.5 * sin(vUv.x * 10.0 + uTime * 0.16) * cos(vUv.x * 4.5 - uTime * 0.10);
    float vert = smoothstep(0.0, 0.30, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y));
    float horiz = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));
    float alpha = vert * horiz * (0.12 + 0.10 * wave);
    gl_FragColor = vec4(vec3(0.22, 0.24, 0.28), alpha);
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

    float driftAmp = isAmbient ? 0.20 : (0.006 + 0.14 * easedMorph);
    basePos.x += sin(uTime * 0.55 * speed + phase) * driftAmp;
    basePos.y += cos(uTime * 0.65 * speed + phase * 1.3) * driftAmp * 0.85;
    basePos.z += sin(uTime * 0.45 * speed + phase * 0.7) * driftAmp * 0.5;

    vec3 diff = basePos - uHoverPos;
    float dist = length(diff.xy);
    float radius = 1.75;
    if (uHoverActive > 0.01 && dist < radius) {
      float falloff = pow(1.0 - dist / radius, 2.0) * uHoverActive;
      vec2 dir = dist > 0.001 ? normalize(diff.xy) : vec2(cos(phase), sin(phase));
      vec2 swirl = vec2(-dir.y, dir.x);
      basePos.xy += dir * falloff * 1.1 + swirl * falloff * 0.55 * sin(phase + uTime * 2.4);
      basePos.z += falloff * 0.8 * cos(phase * 2.0);
    }

    vec4 mvPosition = modelViewMatrix * vec4(basePos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = isAmbient ? (1.7 + abs(sizeFlag) * 1.0) : (1.58 + sizeFlag * 0.85);
    float perspectiveSize = baseSize * uPixelRatio * (9.2 / max(-mvPosition.z, 2.0));
    gl_PointSize = clamp(perspectiveSize, 1.0, 5.2);

    float twinkle = 0.78 + 0.22 * sin(uTime * (1.4 + speed) + phase * 3.1);
    float fadeScroll = isAmbient ? 0.65 : mix(1.0, 0.26, easedMorph);

    vec3 deepGold = vec3(0.898, 0.663, 0.361);
    vec3 brightGold = vec3(0.965, 0.827, 0.541);
    vec3 sparkIvory = vec3(1.0, 0.945, 0.82);

    vec3 grad = mix(deepGold, brightGold, aShade);
    vColor = aShade > 0.88 ? sparkIvory : grad;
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
    gl_FragColor = vec4(vColor, core * vAlpha * 0.94);
  }
`;

function createGlowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, 'rgba(255, 246, 218, 0.95)');
    grad.addColorStop(0.24, 'rgba(235, 208, 148, 0.52)');
    grad.addColorStop(0.55, 'rgba(229, 169, 92, 0.14)');
    grad.addColorStop(1, 'rgba(229, 169, 92, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

function terrainHeight(x: number, z: number): number {
  const bowl = Math.max(0, (-z - 12.0) * 0.19);
  const wing = Math.pow(Math.abs(x) * 0.046, 1.55);
  const ridges =
    Math.sin(x * 0.17 + z * 0.14) * 1.15 +
    Math.cos(x * 0.40 - z * 0.26) * 0.55 +
    Math.sin(x * 0.90 + z * 0.62) * 0.22;
  return (bowl + wing) * 1.15 + ridges * Math.min(1, bowl * 0.45) - 0.35;
}

export const LakeCanvas: React.FC<LakeCanvasProps> = ({
  activeSectionIndex,
  beaconIndex,
  onBeaconClick,
  onTierDetected,
  onWebglStatus,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const activeIdxRef = useRef(activeSectionIndex);
  const beaconIdxRef = useRef(beaconIndex);
  const onBeaconClickRef = useRef(onBeaconClick);

  useEffect(() => {
    activeIdxRef.current = activeSectionIndex;
  }, [activeSectionIndex]);

  useEffect(() => {
    beaconIdxRef.current = beaconIndex;
  }, [beaconIndex]);

  useEffect(() => {
    onBeaconClickRef.current = onBeaconClick;
  }, [onBeaconClick]);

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
    scene.fog = new THREE.FogExp2('#242932', 0.023);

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

    // 2) 3D Displaced Mountain Basin + Slender Instanced Pine Forest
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

    const pineCount = 420;
    const pineGeo = new THREE.ConeGeometry(0.25, 2.4, 7);
    pineGeo.translate(0, 1.2, 0);
    const pineMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#0c1118'),
      roughness: 0.96,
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
      const py = Math.max(-0.15, terrainHeight(px, pz) - 0.15);
      const s = 0.55 + nextRand() * 1.1;
      dummy.position.set(px, py, pz);
      dummy.scale.set(s * (0.75 + nextRand() * 0.35), s, s * (0.75 + nextRand() * 0.35));
      dummy.rotation.y = nextRand() * Math.PI;
      dummy.updateMatrix();
      pines.setMatrixAt(i, dummy.matrix);
    }
    pines.instanceMatrix.needsUpdate = true;
    scene.add(pines);

    const mistUniforms = { uTime: { value: 0 } };
    const mistGeo = new THREE.PlaneGeometry(60, 4.2);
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

    // 3) Reflective Lake Water
    const isDesktop = window.innerWidth >= 960;
    const titleWorldPos = new THREE.Vector3(isDesktop ? -1.15 : 0, 2.95, 0.2);
    const beaconWorldPos = new THREE.Vector3(isDesktop ? 3.55 : 1.6, 1.48, 1.6);

    const waterUniforms = {
      uTime: { value: 0 },
      uBeaconPos: { value: beaconWorldPos },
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

    // 4) Interactive 3D Orbital AI & Network Beacon (Right Side)
    const beaconGroup = new THREE.Group();
    beaconGroup.position.copy(beaconWorldPos);
    scene.add(beaconGroup);

    // Faceted Obsidian Core
    const coreGeo = new THREE.IcosahedronGeometry(0.52, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#18202c'),
      emissive: new THREE.Color('#6b4d22'),
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.85,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    beaconGroup.add(coreMesh);

    // Inner glowing filament heart
    const heartGeo = new THREE.OctahedronGeometry(0.24, 0);
    const heartMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#f6d38a') });
    const heartMesh = new THREE.Mesh(heartGeo, heartMat);
    beaconGroup.add(heartMesh);

    // Outer Geodesic Wireframe Cage
    const cageGeo = new THREE.IcosahedronGeometry(0.86, 1);
    const cageEdgesGeo = new THREE.EdgesGeometry(cageGeo);
    const cageMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#ebd094'),
      transparent: true,
      opacity: 0.34,
    });
    const cageMesh = new THREE.LineSegments(cageEdgesGeo, cageMat);
    beaconGroup.add(cageMesh);

    // Three precision orbital rings
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ebd094'),
      transparent: true,
      opacity: 0.46,
    });
    const ringGeos: THREE.TorusGeometry[] = [
      new THREE.TorusGeometry(1.12, 0.008, 8, 96),
      new THREE.TorusGeometry(1.30, 0.007, 8, 96),
      new THREE.TorusGeometry(1.48, 0.006, 8, 96),
    ];
    const rings: THREE.Mesh[] = ringGeos.map((g, i) => {
      const m = new THREE.Mesh(g, ringMat);
      m.rotation.x = 0.65 + i * 0.55;
      m.rotation.y = i * 0.8;
      beaconGroup.add(m);
      return m;
    });

    // 4 satellite nodes on the outer ring representing the 4 featured systems
    const nodeGeo = new THREE.SphereGeometry(0.045, 12, 12);
    const nodeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2cf') });
    const nodeMatMuted = new THREE.MeshBasicMaterial({ color: new THREE.Color('#9f8554') });
    const satellites: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const sat = new THREE.Mesh(nodeGeo, i === 0 ? nodeMat : nodeMatMuted);
      sat.position.set(Math.cos(angle) * 1.48, Math.sin(angle) * 1.48, 0);
      rings[2].add(sat);
      satellites.push(sat);
    }

    // Soft ambient halo + PointLight reflecting on the lake
    const glowTex = createGlowTexture();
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
    glowSprite.scale.set(2.3, 2.3, 1);
    beaconGroup.add(glowSprite);

    const beaconLight = new THREE.PointLight('#f6d38a', 4.2, 12, 1.5);
    beaconGroup.add(beaconLight);

    // Invisible hit sphere for clean pointer hover & click detection on the 3D Beacon
    const hitGeo = new THREE.SphereGeometry(1.55, 16, 16);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    beaconGroup.add(hitMesh);

    scene.add(new THREE.AmbientLight('#5e728a', 0.9));
    const moonDirLight = new THREE.DirectionalLight('#b5cbe6', 0.85);
    moonDirLight.position.set(-5, 9, 4);
    scene.add(moonDirLight);

    // 5) 120,000-Grain Particle Title (Large & Left-Aligned)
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
    let beaconHovered = false;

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
      beaconHovered = false;
    };
    const onClick = (e: MouseEvent) => {
      if (e.target !== renderer.domElement && !(e.target as HTMLElement)?.closest('.webgl-backdrop')) {
        return;
      }
      if (beaconHovered) {
        onBeaconClickRef.current?.();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('click', onClick);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const desktop = w >= 960;
      particlePoints.position.x = desktop ? -1.15 : 0;
      waterUniforms.uTitlePos.value.x = particlePoints.position.x;
      beaconGroup.position.x = desktop ? 3.55 : 1.6;
      waterUniforms.uBeaconPos.value.x = beaconGroup.position.x;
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

      // Raycast against 3D Beacon
      const hits = raycaster.intersectObject(hitMesh, false);
      const nowHovered = hits.length > 0 && activeIdxRef.current === 0;
      if (nowHovered !== beaconHovered) {
        beaconHovered = nowHovered;
        renderer.domElement.style.cursor = beaconHovered ? 'pointer' : 'default';
      }

      // Animate 3D Beacon gently
      const spinBoost = beaconHovered ? 1.8 : 1.0;
      beaconGroup.position.y = beaconWorldPos.y + Math.sin(elapsed * 1.15) * 0.08;
      const targetScale = beaconHovered ? 1.07 : 1.0;
      beaconGroup.scale.setScalar(
        THREE.MathUtils.lerp(beaconGroup.scale.x, targetScale, 1 - Math.exp(-dt * 6.0))
      );

      coreMesh.rotation.y += dt * 0.28 * spinBoost;
      coreMesh.rotation.x += dt * 0.14 * spinBoost;
      heartMesh.rotation.y -= dt * 0.55 * spinBoost;
      cageMesh.rotation.y -= dt * 0.18 * spinBoost;

      rings[0].rotation.z += dt * 0.35 * spinBoost;
      rings[1].rotation.x += dt * 0.24 * spinBoost;
      rings[2].rotation.z -= dt * 0.22 * spinBoost;

      satellites.forEach((sat, idx) => {
        const isActive = idx === beaconIdxRef.current;
        sat.material = isActive ? nodeMat : nodeMatMuted;
        sat.scale.setScalar(isActive ? 1.65 : 1.0);
      });

      const pulse = 1 + Math.sin(elapsed * 2.2) * 0.07;
      beaconLight.intensity = (beaconHovered ? 5.6 : 4.2) * pulse;
      glowSprite.scale.set(2.3 * pulse, 2.3 * pulse, 1);

      const vp = VIEWPOINTS[activeIdxRef.current] || VIEWPOINTS[0];
      desiredCamPos.set(
        vp.cameraPos[0] + pointerNdc.x * 0.32,
        vp.cameraPos[1] + pointerNdc.y * 0.12,
        vp.cameraPos[2]
      );
      desiredTarget.set(
        vp.cameraTarget[0] + pointerNdc.x * 0.10,
        vp.cameraTarget[1] + pointerNdc.y * 0.06,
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
      window.removeEventListener('click', onClick);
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
      coreGeo.dispose();
      coreMat.dispose();
      heartGeo.dispose();
      heartMat.dispose();
      cageGeo.dispose();
      cageEdgesGeo.dispose();
      cageMat.dispose();
      ringGeos.forEach((g) => g.dispose());
      ringMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      nodeMatMuted.dispose();
      hitGeo.dispose();
      hitMat.dispose();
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
