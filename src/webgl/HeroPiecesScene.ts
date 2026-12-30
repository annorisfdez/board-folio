import * as THREE from 'three';
import {
  createChessKing,
  createChessPawn,
  createChessRook,
  createPlayingCard,
  createSixSidedDie,
  disposeObject3D,
} from './CelPrimitives';

interface FloatingPiece {
  pivot: THREE.Group;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  floatAmp: number;
  floatSpeed: number;
  phase: number;
  swayAmpX: number;
  swayAmpY: number;
  swayAmpZ: number;
  parallaxFactor: number;
  continuousSpin?: THREE.Vector3;
}

/**
 * Mounts the transparent cel-shaded 3D tabletop pieces floating around
 * the Prussian-navy hero frame with smooth pointer parallax and 60fps bobbing.
 */
export function mountHeroPieces(canvas: HTMLCanvasElement): () => void {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(36, 16 / 9, 0.1, 100);
  camera.position.set(0, 0.15, 11.8);

  // Editorial warm-cream key + cool Prussian rim lighting for crisp 3-band toon steps
  const ambient = new THREE.HemisphereLight(0xfff6e0, 0x16426e, 1.15);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xfff5db, 1.65);
  keyLight.position.set(-5.5, 8.5, 7.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9ecaff, 0.7);
  rimLight.position.set(6.5, 2.5, -5.0);
  scene.add(rimLight);

  const goldBounce = new THREE.DirectionalLight(0xf7b538, 0.35);
  goldBounce.position.set(0, -6, 4);
  scene.add(goldBounce);

  const pieces: FloatingPiece[] = [];

  const registerPiece = (
    meshGroup: THREE.Group,
    opts: {
      pos: [number, number, number];
      rot: [number, number, number];
      scale: number;
      floatAmp: number;
      floatSpeed: number;
      phase: number;
      swayAmpX?: number;
      swayAmpY?: number;
      swayAmpZ?: number;
      parallaxFactor: number;
      continuousSpin?: [number, number, number];
      centerYOffset?: number;
    }
  ) => {
    const pivot = new THREE.Group();
    if (opts.centerYOffset) {
      meshGroup.position.y = opts.centerYOffset;
    }
    meshGroup.scale.setScalar(opts.scale);
    pivot.add(meshGroup);
    pivot.position.set(...opts.pos);
    pivot.rotation.set(...opts.rot);
    scene.add(pivot);

    pieces.push({
      pivot,
      basePos: new THREE.Vector3(...opts.pos),
      baseRot: new THREE.Euler(...opts.rot),
      floatAmp: opts.floatAmp,
      floatSpeed: opts.floatSpeed,
      phase: opts.phase,
      swayAmpX: opts.swayAmpX ?? 0.04,
      swayAmpY: opts.swayAmpY ?? 0.09,
      swayAmpZ: opts.swayAmpZ ?? 0.04,
      parallaxFactor: opts.parallaxFactor,
      continuousSpin: opts.continuousSpin ? new THREE.Vector3(...opts.continuousSpin) : undefined,
    });
  };

  // 1. Left bottom: Large Cream/Gold Chess King tilted gently
  registerPiece(createChessKing('cream'), {
    pos: [-4.45, -1.65, 0.6],
    rot: [0.16, 0.42, -0.24],
    scale: 1.18,
    centerYOffset: -1.25,
    floatAmp: 0.18,
    floatSpeed: 1.05,
    phase: 0.2,
    swayAmpX: 0.03,
    swayAmpY: 0.12,
    swayAmpZ: 0.04,
    parallaxFactor: 0.48,
  });

  // 2. Mid-left: Floating Chess Pawn
  registerPiece(createChessPawn('cream'), {
    pos: [-3.35, 1.35, -0.5],
    rot: [-0.14, 0.55, 0.22],
    scale: 0.88,
    centerYOffset: -0.78,
    floatAmp: 0.22,
    floatSpeed: 1.35,
    phase: 1.6,
    swayAmpX: 0.05,
    swayAmpY: 0.16,
    swayAmpZ: 0.06,
    parallaxFactor: 0.36,
  });

  // 3. Top center (just above the Muse's crown): Upright Navy/Gold Playing Card swaying gently
  registerPiece(createPlayingCard(), {
    pos: [0.05, 2.38, -0.2],
    rot: [0.08, Math.PI + 0.28, -0.06],
    scale: 0.82,
    floatAmp: 0.15,
    floatSpeed: 1.18,
    phase: 2.9,
    swayAmpX: 0.06,
    swayAmpY: 0.32,
    swayAmpZ: 0.05,
    parallaxFactor: 0.42,
  });

  // 4. Right: Cream/Gold Chess Rook
  registerPiece(createChessRook('cream'), {
    pos: [4.35, 0.72, 0.15],
    rot: [0.12, -0.5, 0.18],
    scale: 1.05,
    centerYOffset: -0.95,
    floatAmp: 0.2,
    floatSpeed: 1.12,
    phase: 4.1,
    swayAmpX: 0.04,
    swayAmpY: 0.14,
    swayAmpZ: 0.04,
    parallaxFactor: 0.45,
  });

  // 5. Bottom-right: 6-Sided Ivory/Gold Die slowly rotating
  registerPiece(createSixSidedDie(), {
    pos: [3.65, -1.95, 1.05],
    rot: [0.45, 0.65, 0.22],
    scale: 0.94,
    floatAmp: 0.17,
    floatSpeed: 1.28,
    phase: 5.3,
    swayAmpX: 0,
    swayAmpY: 0,
    swayAmpZ: 0,
    parallaxFactor: 0.56,
    continuousSpin: [0.22, 0.36, 0.14],
  });

  // Responsive sizing & horizontal spread scaling
  let spreadX = 1;

  const resize = () => {
    const parent = canvas.parentElement;
    const width = Math.max(1, parent ? parent.clientWidth : canvas.clientWidth || window.innerWidth);
    const height = Math.max(1, parent ? parent.clientHeight : canvas.clientHeight || window.innerHeight);

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    // Gently pull pieces inward on narrow viewports so they stay visible around the frame
    spreadX = THREE.MathUtils.clamp(camera.aspect / 1.55, 0.52, 1.15);
  };

  resize();

  const resizeObserver = typeof ResizeObserver !== 'undefined'
    ? new ResizeObserver(resize)
    : null;
  if (resizeObserver && canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }
  window.addEventListener('resize', resize);

  // Smooth pointer parallax
  const pointerTarget = { x: 0, y: 0 };
  const pointerCurrent = { x: 0, y: 0 };

  const onPointerMove = (e: PointerEvent) => {
    pointerTarget.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    pointerTarget.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });

  let rafId = 0;
  let elapsed = 0;
  let lastTime = performance.now();

  const animate = (now: number) => {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    // Damped pointer smoothing
    const lerpAlpha = 1 - Math.exp(-5.5 * dt);
    pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * lerpAlpha;
    pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * lerpAlpha;

    // Subtle camera parallax
    camera.position.x = pointerCurrent.x * 0.42;
    camera.position.y = 0.15 + pointerCurrent.y * 0.28;
    camera.lookAt(0, 0.1, 0);

    for (const item of pieces) {
      const t = elapsed * item.floatSpeed + item.phase;
      const bobY = Math.sin(t) * item.floatAmp;
      const driftX = Math.cos(t * 0.7) * item.floatAmp * 0.28;

      item.pivot.position.set(
        item.basePos.x * spreadX + driftX - pointerCurrent.x * item.parallaxFactor,
        item.basePos.y + bobY - pointerCurrent.y * item.parallaxFactor * 0.75,
        item.basePos.z
      );

      if (item.continuousSpin) {
        item.pivot.rotation.x = item.baseRot.x + elapsed * item.continuousSpin.x + pointerCurrent.y * 0.18;
        item.pivot.rotation.y = item.baseRot.y + elapsed * item.continuousSpin.y + pointerCurrent.x * 0.22;
        item.pivot.rotation.z = item.baseRot.z + elapsed * item.continuousSpin.z;
      } else {
        item.pivot.rotation.x = item.baseRot.x + Math.sin(t * 0.8) * item.swayAmpX + pointerCurrent.y * 0.1;
        item.pivot.rotation.y = item.baseRot.y + Math.sin(t * 0.65) * item.swayAmpY + pointerCurrent.x * 0.16;
        item.pivot.rotation.z = item.baseRot.z + Math.cos(t * 0.75) * item.swayAmpZ;
      }
    }

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', resize);
    resizeObserver?.disconnect();
    disposeObject3D(scene);
    renderer.dispose();
  };
}
