import { memo, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { getDevicePerformanceProfile } from '../utils/performanceProfile';

interface Scene3DProps {
  mode: 'intro' | 'hero';
  active: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}

const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function createBeveledBracketShape(outerRadius: number, innerRadius: number, arcSpan: number): THREE.Shape {
  const shape = new THREE.Shape();
  const half = arcSpan / 2;
  shape.absarc(0, 0, outerRadius, -half, half, false);
  shape.absarc(0, 0, innerRadius, half, -half, true);
  shape.closePath();
  return shape;
}

function Scene3DComponent({ mode, active, scrollProgressRef }: Scene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef(mode);
  const activeRef = useRef(active);
  const resumeLoopRef = useRef<(() => void) | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    modeRef.current = mode;
    if (activeRef.current) {
      resumeLoopRef.current?.();
    }
  }, [mode]);

  useEffect(() => {
    activeRef.current = active;
    if (active) {
      resumeLoopRef.current?.();
    }
  }, [active]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const profile = getDevicePerformanceProfile();
    const {
      prefersReducedMotion,
      isSoftwareGl,
      maxDpr,
      enableShadows,
      enableAntialias,
      usePhysicalMaterials,
      particleCount,
    } = profile;

    let dynamicTargetFps = profile.targetFps;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: enableAntialias,
        alpha: true,
        powerPreference: profile.tier === 'low' ? 'default' : 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.shadowMap.enabled = enableShadows;
    if (enableShadows) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    renderer.setClearColor(0x080808, 0);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x080808, 0.055);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 7.6);

    // Procedural Studio RoomEnvironment for crisp metallic PBR reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced 3-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0x9fb2cc, 0x1a120d, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xff6d38, 3.2);
    keyLight.position.set(5.5, 4.5, 5.0);
    keyLight.castShadow = enableShadows;
    if (enableShadows) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf5f5f5, 1.35);
    rimLight.position.set(-5.5, 3.2, -4.0);
    scene.add(rimLight);

    const emberPoint = new THREE.PointLight(0xff5a1f, 3.6, 12, 2);
    emberPoint.position.set(0, 0, 0.6);
    scene.add(emberPoint);

    // --- MATERIALS (Identical color/metallic identity; leaner PBR shader on low/integrated GPUs) ---
    const brushedObsidianMat = usePhysicalMaterials
      ? new THREE.MeshPhysicalMaterial({
          color: 0x161618,
          metalness: 0.92,
          roughness: 0.2,
          clearcoat: 0.4,
          clearcoatRoughness: 0.22,
          anisotropy: 0.7,
        })
      : new THREE.MeshStandardMaterial({
          color: 0x161618,
          metalness: 0.92,
          roughness: 0.22,
        });

    const matteCarbonMat = new THREE.MeshStandardMaterial({
      color: 0x1f1f22,
      metalness: 0.35,
      roughness: 0.62,
    });

    const brushedCopperMat = usePhysicalMaterials
      ? new THREE.MeshPhysicalMaterial({
          color: 0xff672d,
          metalness: 0.94,
          roughness: 0.18,
          emissive: 0x451203,
          emissiveIntensity: 0.35,
          anisotropy: 0.8,
        })
      : new THREE.MeshStandardMaterial({
          color: 0xff672d,
          metalness: 0.92,
          roughness: 0.2,
          emissive: 0x451203,
          emissiveIntensity: 0.35,
        });

    const emberCoreMat = new THREE.MeshStandardMaterial({
      color: 0xff5a1f,
      emissive: 0xff5a1f,
      emissiveIntensity: 1.8,
      roughness: 0.3,
      metalness: 0.1,
    });

    const wireframeMat = new THREE.LineBasicMaterial({
      color: 0xff7b42,
      transparent: true,
      opacity: 0.24,
    });

    // --- COMPOSITE HERO SCULPTURE GROUP (10+ distinct parts preserved across all tiers) ---
    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [
      brushedObsidianMat,
      matteCarbonMat,
      brushedCopperMat,
      emberCoreMat,
      wireframeMat,
    ];

    // Part 1: Faceted dark obsidian monolith core
    const coreShellGeo = new THREE.IcosahedronGeometry(1.12, 1);
    geometriesToDispose.push(coreShellGeo);
    const coreShell = new THREE.Mesh(coreShellGeo, brushedObsidianMat);
    coreShell.castShadow = enableShadows;
    coreShell.receiveShadow = enableShadows;
    sculptureGroup.add(coreShell);

    // Part 2: Subtle ember wireframe exo-lattice around monolith
    const wireSourceGeo = new THREE.IcosahedronGeometry(1.24, 1);
    const wireGeo = new THREE.EdgesGeometry(wireSourceGeo);
    wireSourceGeo.dispose();
    geometriesToDispose.push(wireGeo);
    const coreWire = new THREE.LineSegments(wireGeo, wireframeMat);
    sculptureGroup.add(coreWire);

    // Part 3: Inner incandescent architectural ember crystal
    const emberCrystalGeo = new THREE.OctahedronGeometry(0.62, 0);
    geometriesToDispose.push(emberCrystalGeo);
    const emberCrystal = new THREE.Mesh(emberCrystalGeo, emberCoreMat);
    sculptureGroup.add(emberCrystal);

    // Part 4 & 5: Machined beveled structural brackets
    const bracketShape = createBeveledBracketShape(1.74, 1.56, Math.PI * 0.62);
    const bracketGeo = new THREE.ExtrudeGeometry(bracketShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: profile.tier === 'low' ? 1 : 2,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      curveSegments: profile.tier === 'low' ? 18 : 28,
    });
    bracketGeo.center();
    geometriesToDispose.push(bracketGeo);

    const bracketGroup = new THREE.Group();
    for (let i = 0; i < 2; i++) {
      const bracket = new THREE.Mesh(bracketGeo, matteCarbonMat);
      bracket.rotation.z = i * Math.PI;
      bracket.position.z = i === 0 ? 0.08 : -0.08;
      bracketGroup.add(bracket);
    }
    sculptureGroup.add(bracketGroup);

    // Part 6: Primary precision copper orbital ring + machined cardinal collars
    const ringPrimaryGroup = new THREE.Group();
    const ringSegments = profile.tier === 'low' ? 56 : 96;
    const ringPrimaryGeo = new THREE.TorusGeometry(2.05, 0.028, 12, ringSegments);
    geometriesToDispose.push(ringPrimaryGeo);
    const ringPrimary = new THREE.Mesh(ringPrimaryGeo, brushedCopperMat);
    ringPrimaryGroup.add(ringPrimary);

    const collarGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.16, 12);
    geometriesToDispose.push(collarGeo);
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const collar = new THREE.Mesh(collarGeo, matteCarbonMat);
      collar.position.set(Math.cos(angle) * 2.05, Math.sin(angle) * 2.05, 0);
      collar.rotation.z = angle;
      ringPrimaryGroup.add(collar);
    }
    ringPrimaryGroup.rotation.set(Math.PI * 0.34, Math.PI * 0.14, 0);
    sculptureGroup.add(ringPrimaryGroup);

    // Part 7: Secondary obsidian gimbal ring
    const ringSecondaryGroup = new THREE.Group();
    const ringSecondaryGeo = new THREE.TorusGeometry(2.48, 0.018, 10, ringSegments);
    geometriesToDispose.push(ringSecondaryGeo);
    const ringSecondary = new THREE.Mesh(ringSecondaryGeo, brushedObsidianMat);
    ringSecondaryGroup.add(ringSecondary);

    const nodeGeo = new THREE.OctahedronGeometry(0.09, 0);
    geometriesToDispose.push(nodeGeo);
    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3;
      const node = new THREE.Mesh(nodeGeo, emberCoreMat);
      node.position.set(Math.cos(angle) * 2.48, Math.sin(angle) * 2.48, 0);
      ringSecondaryGroup.add(node);
    }
    ringSecondaryGroup.rotation.set(-Math.PI * 0.28, -Math.PI * 0.24, Math.PI * 0.1);
    sculptureGroup.add(ringSecondaryGroup);

    // Part 8: Floating architectural geometric satellites
    const satellitesGroup = new THREE.Group();
    const shardGeo = new THREE.BoxGeometry(0.18, 0.52, 0.18);
    geometriesToDispose.push(shardGeo);
    const satelliteConfigs = [
      { pos: [-2.8, 1.35, -0.6], rot: [0.4, 0.6, 0.2], scale: 1.0, mat: brushedObsidianMat },
      { pos: [2.95, -1.1, -0.4], rot: [-0.3, 0.9, 0.5], scale: 0.92, mat: matteCarbonMat },
      { pos: [2.1, 1.85, -1.1], rot: [0.8, 0.2, -0.4], scale: 0.72, mat: brushedCopperMat },
      { pos: [-2.2, -1.65, -0.8], rot: [0.2, -0.7, 0.6], scale: 0.8, mat: matteCarbonMat },
    ];
    const satelliteMeshes: THREE.Mesh[] = [];
    satelliteConfigs.forEach((cfg) => {
      const shard = new THREE.Mesh(shardGeo, cfg.mat);
      shard.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      shard.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      shard.scale.setScalar(cfg.scale);
      satellitesGroup.add(shard);
      satelliteMeshes.push(shard);
    });
    sculptureGroup.add(satellitesGroup);

    // Part 9: InstancedMesh atmospheric ember & ash particles (scaled smoothly by tier)
    const particleGeo = new THREE.OctahedronGeometry(0.032, 0);
    geometriesToDispose.push(particleGeo);
    const particleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.4,
      metalness: 0.2,
      emissive: 0xff5a1f,
      emissiveIntensity: 0.45,
    });
    materialsToDispose.push(particleMat);

    const particles = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
    particles.frustumCulled = false;

    const particleData: {
      baseX: number;
      baseY: number;
      baseZ: number;
      speed: number;
      phase: number;
      scale: number;
    }[] = [];

    for (let i = 0; i < particleCount; i++) {
      const radius = 2.6 + Math.random() * 5.8;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const bx = radius * Math.sin(phi) * Math.cos(theta);
      const by = radius * Math.cos(phi) * 0.7;
      const bz = radius * Math.sin(phi) * Math.sin(theta) - 1.5;
      const scale = 0.7 + Math.random() * 0.9;

      particleData.push({
        baseX: bx,
        baseY: by,
        baseZ: bz,
        speed: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        scale,
      });

      _dummy.position.set(bx, by, bz);
      _dummy.scale.setScalar(scale);
      _dummy.updateMatrix();
      particles.setMatrixAt(i, _dummy.matrix);

      const isEmber = i % 3 === 0;
      _tempColor.setHex(isEmber ? 0xff6b35 : 0x6b6b73);
      particles.setColorAt(i, _tempColor);
    }
    particles.instanceMatrix.needsUpdate = true;
    if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer parallax state (only updated when scene is active)
    const pointer = { x: 0, y: 0 };
    const smoothedPointer = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      if (!activeRef.current) return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let resizeTimer = 0;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!container || isDisposed) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (prefersReducedMotion && activeRef.current) {
          renderFrame(0.016, 0.5);
        }
      }, 120);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    // Animation loop with visibility/occlusion pausing + adaptive frame-budget pacing
    let frameId = 0;
    let isDisposed = false;
    let isLoopRunning = false;
    let elapsedTime = 0;
    let lastTimestamp = performance.now();
    let lastRenderTimestamp = 0;
    let sampledFrames = 0;
    let avgFrameMs = 16.6;
    let steppedDownRuntime = profile.tier === 'low';

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let currentGroupX = 0;
    let currentGroupY = 0;
    let currentCameraZ = 7.4;

    function renderFrame(dt: number, elapsed: number) {
      const clampedDt = Math.min(dt, 0.05);
      const isHero = modeRef.current === 'hero';
      const isDesktop = window.innerWidth >= 1024;
      const scrollP = scrollProgressRef.current;

      const targetX = isHero ? (isDesktop ? 1.85 : 0) : 0;
      const targetY = isHero ? (isDesktop ? 0.05 : -0.35) - scrollP * 1.4 : 0.1;
      const targetZ = isHero ? (isDesktop ? 7.6 : 8.8) + scrollP * 1.8 : 6.6;

      currentGroupX = THREE.MathUtils.damp(currentGroupX, targetX, 3.8, clampedDt);
      currentGroupY = THREE.MathUtils.damp(currentGroupY, targetY, 3.8, clampedDt);
      currentCameraZ = THREE.MathUtils.damp(currentCameraZ, targetZ, 3.4, clampedDt);

      smoothedPointer.x = THREE.MathUtils.damp(smoothedPointer.x, pointer.x, 4.5, clampedDt);
      smoothedPointer.y = THREE.MathUtils.damp(smoothedPointer.y, pointer.y, 4.5, clampedDt);

      camera.position.z = currentCameraZ;
      camera.position.x = smoothedPointer.x * 0.42;
      camera.position.y = 0.15 + smoothedPointer.y * 0.28;
      camera.lookAt(currentGroupX * 0.35, currentGroupY * 0.25, 0);

      sculptureGroup.position.set(currentGroupX, currentGroupY, 0);

      if (!prefersReducedMotion) {
        sculptureGroup.rotation.y = elapsed * 0.18 + smoothedPointer.x * 0.35 + scrollP * 1.4;
        sculptureGroup.rotation.x = Math.sin(elapsed * 0.3) * 0.08 - smoothedPointer.y * 0.22;

        coreShell.rotation.y = elapsed * 0.28;
        coreShell.rotation.z = elapsed * 0.14;
        coreWire.rotation.copy(coreShell.rotation);

        emberCrystal.rotation.y = -elapsed * 0.65;
        emberCrystal.rotation.x = elapsed * 0.42;
        const pulseScale = 1 + Math.sin(elapsed * 1.8) * 0.06;
        emberCrystal.scale.setScalar(pulseScale);

        bracketGroup.rotation.z = -elapsed * 0.22;
        bracketGroup.rotation.x = Math.sin(elapsed * 0.45) * 0.22;

        ringPrimaryGroup.rotation.z = elapsed * 0.32;
        ringSecondaryGroup.rotation.y = -elapsed * 0.24;
        ringSecondaryGroup.rotation.x = -Math.PI * 0.28 + Math.sin(elapsed * 0.35) * 0.12;

        for (let i = 0; i < satelliteMeshes.length; i++) {
          const s = satelliteMeshes[i];
          s.rotation.x += clampedDt * (0.3 + i * 0.08);
          s.rotation.y += clampedDt * (0.25 + i * 0.06);
          s.position.y = satelliteConfigs[i].pos[1] + Math.sin(elapsed * 0.9 + i * 1.4) * 0.18;
        }

        for (let i = 0; i < particleCount; i++) {
          const p = particleData[i];
          const py = p.baseY + Math.sin(elapsed * p.speed + p.phase) * 0.28;
          const px = p.baseX + Math.cos(elapsed * p.speed * 0.7 + p.phase) * 0.18;
          _dummy.position.set(px, py, p.baseZ);
          _dummy.rotation.set(elapsed * 0.4 + p.phase, elapsed * 0.3, 0);
          _dummy.scale.setScalar(p.scale);
          _dummy.updateMatrix();
          particles.setMatrixAt(i, _dummy.matrix);
        }
        particles.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
    }

    function stopLoop() {
      isLoopRunning = false;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    }

    function tick(now: number) {
      if (isDisposed) return;

      // Completely halt WebGL rendering while occluded below Hero or when tab is hidden
      if (!activeRef.current || document.visibilityState === 'hidden') {
        isLoopRunning = false;
        return;
      }

      const frameIntervalMs = dynamicTargetFps < 60 ? 1000 / dynamicTargetFps : 0;
      if (frameIntervalMs > 0 && now - lastRenderTimestamp < frameIntervalMs - 2) {
        frameId = requestAnimationFrame(tick);
        return;
      }

      const deltaMs = Math.max(0, Math.min(now - lastTimestamp, 100));
      lastTimestamp = now;
      lastRenderTimestamp = now;

      // Runtime adaptive step-down if actual frame times exceed budget (e.g. 4x/6x throttled CPU or weak GPU)
      if (!steppedDownRuntime && !isSoftwareGl && sampledFrames < 40) {
        sampledFrames += 1;
        avgFrameMs = avgFrameMs * 0.85 + deltaMs * 0.15;
        if (sampledFrames >= 24 && avgFrameMs > 36) {
          steppedDownRuntime = true;
          dynamicTargetFps = 30;
          renderer.setPixelRatio(1);
          renderer.shadowMap.enabled = false;
          keyLight.castShadow = false;
        }
      }

      const dt = deltaMs / 1000;
      elapsedTime += dt;
      renderFrame(dt, elapsedTime);

      if (isSoftwareGl) {
        afterDraw(() => {
          if (!isDisposed) tick(performance.now());
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    function startOrResumeLoop() {
      if (isDisposed || !activeRef.current || document.visibilityState === 'hidden') return;
      if (prefersReducedMotion) {
        renderFrame(0.016, 0.5);
        return;
      }
      if (isLoopRunning) return;
      isLoopRunning = true;
      lastTimestamp = performance.now();
      frameId = requestAnimationFrame(tick);
    }

    resumeLoopRef.current = startOrResumeLoop;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stopLoop();
      } else if (activeRef.current) {
        startOrResumeLoop();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Render initial frame immediately (and run loop if not reduced-motion)
    if (prefersReducedMotion) {
      renderFrame(0.016, 0.5);
    } else {
      startOrResumeLoop();
    }

    return () => {
      isDisposed = true;
      resumeLoopRef.current = null;
      stopLoop();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center lg:justify-end lg:pr-[12%]"
      >
        <div className="relative w-[340px] h-[340px] sm:w-[440px] sm:h-[440px]">
          <div
            className="absolute inset-0 rounded-full opacity-35"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(255, 90, 31, 0.42) 0%, rgba(255, 90, 31, 0.08) 45%, rgba(8, 8, 8, 0) 72%)',
            }}
          />
          <svg viewBox="0 0 400 400" className="w-full h-full">
            <circle cx="200" cy="200" r="145" fill="none" stroke="rgba(255,90,31,0.35)" strokeWidth="1" />
            <ellipse
              cx="200"
              cy="200"
              rx="168"
              ry="68"
              fill="none"
              stroke="rgba(245,245,245,0.16)"
              strokeWidth="1"
              transform="rotate(-24 200 200)"
            />
            <ellipse
              cx="200"
              cy="200"
              rx="168"
              ry="68"
              fill="none"
              stroke="rgba(255,90,31,0.5)"
              strokeWidth="1.2"
              transform="rotate(32 200 200)"
            />
            <polygon
              points="200,108 278,154 278,246 200,292 122,246 122,154"
              fill="#141416"
              stroke="rgba(255,90,31,0.65)"
              strokeWidth="1.2"
            />
            <polygon
              points="200,152 242,200 200,248 158,200"
              fill="#FF5A1F"
              fillOpacity="0.85"
            />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
}

const Scene3D = memo(Scene3DComponent);
export default Scene3D;
