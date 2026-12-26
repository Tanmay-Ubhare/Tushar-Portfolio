import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { VIEWPOINTS } from '../data/portfolioData';
import { buildAmbientLakeGrains, detectParticleTier } from './particleText';

interface LakeCanvasProps {
  activeSectionIndex: number;
  onTierDetected?: (label: string, count: number) => void;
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

    vec3 zenith = vec3(0.047, 0.065, 0.092);
    vec3 mid = vec3(0.098, 0.128, 0.172);
    vec3 horizon = vec3(0.205, 0.220, 0.258);
    vec3 warmDusk = vec3(0.38, 0.28, 0.20);

    vec3 col = mix(horizon, mid, smoothstep(0.16, 0.56, h));
    col = mix(col, zenith, smoothstep(0.54, 0.96, h));

    // Soft twilight glow behind mountain valley
    float duskBand = exp(-pow((h - 0.22) * 6.5, 2.0));
    float centerGlow = exp(-pow((vUv.x - 0.58) * 1.9, 2.0));
    col += warmDusk * duskBand * centerGlow * 0.36;

    // Subtle slanting twilight light shafts descending across the right lake
    float rayCoord = (vUv.x - 0.62) * 4.2 + (1.0 - vUv.y) * 1.65;
    float rays = pow(max(0.0, 0.5 + 0.5 * sin(rayCoord * 5.2 + uTime * 0.18)), 3.0)
               * exp(-pow((vUv.x - 0.64) * 2.1, 2.0))
               * smoothstep(0.18, 0.85, h);
    col += vec3(0.95, 0.82, 0.56) * rays * 0.09;

    // Sparse, subtle stars
    if (h > 0.58) {
      vec2 grid = floor(vUv * vec2(260.0, 140.0));
      vec2 f = fract(vUv * vec2(260.0, 140.0)) - 0.5;
      float n = hash(grid);
      if (n > 0.9982) {
        float d = length(f);
        float twinkle = 0.55 + 0.45 * sin(uTime * (1.0 + n * 3.0) + n * 40.0);
        float star = smoothstep(0.14, 0.02, d) * twinkle * smoothstep(0.58, 0.88, h);
        col += vec3(0.98, 0.92, 0.82) * star * 0.5;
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
  uniform vec2 uPointer;
  varying vec3 vWorldPos;

  void main() {
    vec2 p = vWorldPos.xz;

    float r1 = sin(p.y * 12.0 + sin(p.x * 1.8) * 1.5 + uTime * 0.9);
    float r2 = cos(p.y * 23.0 - p.x * 2.3 - uTime * 1.3);
    float r3 = sin(p.x * 4.2 + p.y * 34.0 + uTime * 1.6);
    float ripple = r1 * 0.48 + r2 * 0.34 + r3 * 0.18;

    float fresnel = clamp(0.15 + 0.72 * smoothstep(-1.5, -24.0, vWorldPos.z), 0.12, 0.92);

    vec3 deepCol = vec3(0.038, 0.055, 0.080);
    vec3 reflectCol = vec3(0.155, 0.180, 0.222);

    vec3 col = mix(deepCol, reflectCol, fresnel + ripple * 0.011);

    // Mountain reflection shadow near far shore
    float shoreShadow = smoothstep(-23.0, -13.0, vWorldPos.z) * (1.0 - smoothstep(-13.0, -6.0, vWorldPos.z));
    col *= 1.0 - shoreShadow * 0.34;

    // Soft golden shimmer on right water beneath the 3D showcase
    float dx = (vWorldPos.x - 2.6) + ripple * 0.15;
    float glint = smoothstep(0.32, 0.98, 0.50 + 0.50 * sin(p.y * 14.0 + ripple * 2.4 + uTime * 1.8));
    float refl = exp(-pow(dx * 0.32, 2.0)) * smoothstep(-12.0, 4.0, vWorldPos.z);
    vec3 goldGlow = vec3(0.965, 0.827, 0.541);
    col += goldGlow * refl * (0.09 + 0.10 * glint);

    // Subtle pointer ripple highlight
    float ptrDist = length(p - vec2(uPointer.x * 5.5, -uPointer.y * 3.5 + 1.8));
    float ptrGlow = exp(-ptrDist * 1.25) * (0.035 + 0.025 * sin(ptrDist * 8.0 - uTime * 4.2));
    col += goldGlow * max(0.0, ptrGlow);

    float farFog = smoothstep(-11.5, -27.0, vWorldPos.z);
    vec3 horizonFog = vec3(0.188, 0.204, 0.238);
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
    float alpha = vert * horiz * (0.11 + 0.09 * wave);
    gl_FragColor = vec4(vec3(0.20, 0.23, 0.27), alpha);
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

    float morph = clamp(uScrollMorph, 0.0, 1.0);
    float easedMorph = morph * morph * (3.0 - 2.0 * morph);

    vec3 basePos = mix(position, aScatter, easedMorph);

    float driftAmp = 0.14 + 0.10 * easedMorph;
    basePos.x += sin(uTime * 0.42 * speed + phase) * driftAmp;
    basePos.y += cos(uTime * 0.52 * speed + phase * 1.3) * driftAmp * 0.8;
    basePos.z += sin(uTime * 0.35 * speed + phase * 0.7) * driftAmp * 0.5;

    vec3 diff = basePos - uHoverPos;
    float dist = length(diff.xy);
    float radius = 2.2;
    if (uHoverActive > 0.01 && dist < radius) {
      float falloff = pow(1.0 - dist / radius, 2.0) * uHoverActive;
      vec2 dir = dist > 0.001 ? normalize(diff.xy) : vec2(cos(phase), sin(phase));
      vec2 swirl = vec2(-dir.y, dir.x);
      basePos.xy += dir * falloff * 1.15 + swirl * falloff * 0.6 * sin(phase + uTime * 2.2);
      basePos.z += falloff * 0.8 * cos(phase * 2.0);
    }

    vec4 mvPosition = modelViewMatrix * vec4(basePos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float baseSize = 1.25 + sizeFlag * 1.1;
    float perspectiveSize = baseSize * uPixelRatio * (10.5 / max(-mvPosition.z, 2.2));
    gl_PointSize = clamp(perspectiveSize, 1.0, 4.4);

    float twinkle = 0.58 + 0.42 * sin(uTime * (1.2 + speed) + phase * 3.1);
    float fadeScroll = mix(0.68, 0.34, easedMorph);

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
    gl_FragColor = vec4(vColor, core * vAlpha);
  }
`;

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
  onTierDetected,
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
      return;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#222730', 0.023);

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

    // 1) Sky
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

    // 2) Mountain Basin + Instanced Pine Forest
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

    // 3) Calm Reflective Lake
    const waterUniforms = {
      uTime: { value: 0 },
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

    scene.add(new THREE.AmbientLight('#5e728a', 0.9));
    const moonDirLight = new THREE.DirectionalLight('#b5cbe6', 0.8);
    moonDirLight.position.set(-5, 9, 4);
    scene.add(moonDirLight);

    // 4) 120,000 Volumetric Champagne-Gold Grains of Light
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

    const buffers = buildAmbientLakeGrains(tier.count);
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(buffers.positions, 3));
    particleGeo.setAttribute('aScatter', new THREE.BufferAttribute(buffers.scatterTargets, 3));
    particleGeo.setAttribute('aSeed', new THREE.BufferAttribute(buffers.seeds, 3));
    particleGeo.setAttribute('aShade', new THREE.BufferAttribute(buffers.shades, 1));

    const particlePoints = new THREE.Points(particleGeo, particleMat);
    scene.add(particlePoints);

    const pointerNdc = new THREE.Vector2(0, 0);
    const pointerTargetNdc = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const grainPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 3.0);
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
      const targetMorph = THREE.MathUtils.clamp((window.scrollY / vh) * 1.4, 0, 1);
      particleUniforms.uScrollMorph.value = THREE.MathUtils.lerp(
        particleUniforms.uScrollMorph.value,
        targetMorph,
        1 - Math.exp(-dt * 5.0)
      );

      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(grainPlane, intersectPoint)) {
        particleUniforms.uHoverPos.value.copy(intersectPoint);
      }
      particleUniforms.uHoverActive.value = THREE.MathUtils.lerp(
        particleUniforms.uHoverActive.value,
        hoverTarget,
        1 - Math.exp(-dt * 6.0)
      );

      const vp = VIEWPOINTS[activeIdxRef.current] || VIEWPOINTS[0];
      desiredCamPos.set(
        vp.cameraPos[0] + pointerNdc.x * 0.34,
        vp.cameraPos[1] + pointerNdc.y * 0.14,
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
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onTierDetected]);

  return (
    <div
      ref={containerRef}
      className="webgl-backdrop"
      aria-hidden="true"
      style={
        webglFailed
          ? {
              background:
                'radial-gradient(ellipse at 64% 38%, rgba(235, 208, 148, 0.16), transparent 55%), linear-gradient(180deg, #1b222c 0%, #3a3d45 48%, #12171e 100%)',
            }
          : undefined
      }
    />
  );
};
