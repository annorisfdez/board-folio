import * as THREE from 'three';
import {
  PALETTE,
  createChessKing,
  createChessPawn,
  createChessRook,
  createOpenRulebook,
  createPlayingCard,
  createSixSidedDie,
  createStackedTokens,
  createToonMaterial,
  disposeObject3D,
} from './CelPrimitives';

function createChessboardTexture(): THREE.CanvasTexture {
  const size = 1024;
  const cells = 12;
  const cellSize = size / cells;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#08335d' : '#0c4174';
      ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
    }
  }

  // Crisp #1f5a91 grid lines
  ctx.strokeStyle = '#1f5a91';
  ctx.lineWidth = 3;
  for (let i = 0; i <= cells; i++) {
    const pos = Math.round(i * cellSize) + 0.5;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  // Subtle gilded corner intersections
  ctx.fillStyle = 'rgba(247, 181, 56, 0.35)';
  for (let r = 1; r < cells; r++) {
    for (let c = 1; c < cells; c++) {
      ctx.beginPath();
      ctx.arc(c * cellSize, r * cellSize, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Helper to construct a thin gilded compass ring (#f7b538) for turntable & dice arenas.
 */
function createGildedCompassRing(radius: number): THREE.Group {
  const ringGroup = new THREE.Group();
  const goldMat = new THREE.MeshBasicMaterial({ color: PALETTE.gold });
  const softGoldMat = new THREE.MeshBasicMaterial({
    color: PALETTE.goldBright,
    transparent: true,
    opacity: 0.55,
  });

  // Primary thin gilded torus
  const mainRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.022, 10, 72), goldMat);
  mainRing.rotation.x = Math.PI / 2;
  ringGroup.add(mainRing);

  // Outer hairline ring
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.14, 0.009, 8, 72), softGoldMat);
  outerRing.rotation.x = Math.PI / 2;
  ringGroup.add(outerRing);

  // 4 cardinal compass diamonds + 8 minor tick marks
  const diamondGeom = new THREE.OctahedronGeometry(0.075, 0);
  diamondGeom.scale(1, 0.25, 1);

  const tickGeom = new THREE.BoxGeometry(0.02, 0.012, 0.12);

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    if (i % 3 === 0) {
      const diamond = new THREE.Mesh(diamondGeom, goldMat);
      diamond.position.set(
        Math.cos(angle) * (radius + 0.14),
        0,
        Math.sin(angle) * (radius + 0.14)
      );
      diamond.rotation.y = -angle;
      ringGroup.add(diamond);
    } else {
      const tick = new THREE.Mesh(tickGeom, softGoldMat);
      tick.position.set(
        Math.cos(angle) * (radius + 0.07),
        0,
        Math.sin(angle) * (radius + 0.07)
      );
      tick.rotation.y = -angle + Math.PI / 2;
      ringGroup.add(tick);
    }
  }

  return ringGroup;
}

/**
 * 1. Full perspective Prussian-navy chessboard hero scene with giant foreground
 * cel-shaded Pawn, left Rook, right King, tilted Playing Card, and Ivory Die
 * casting soft grounded shadows with subtle mouse parallax.
 */
export function mountAboutHeroChessboard(canvas: HTMLCanvasElement): () => void {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(PALETTE.navy, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.navy);
  scene.fog = new THREE.Fog(PALETTE.navy, 11, 26);

  const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 60);
  const baseCamPos = new THREE.Vector3(0, 4.15, 9.6);
  const lookTarget = new THREE.Vector3(0, 1.05, -0.4);
  camera.position.copy(baseCamPos);
  camera.lookAt(lookTarget);

  // Lighting
  const hemi = new THREE.HemisphereLight(0xfff6e2, 0x0b3259, 1.05);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff4da, 1.65);
  keyLight.position.set(-5.5, 10.5, 6.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 28;
  const d = 8.5;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x8bc2ff, 0.65);
  rimLight.position.set(7, 4, -7);
  scene.add(rimLight);

  // Perspective navy chessboard plane
  const boardTex = createChessboardTexture();
  const boardMat = new THREE.MeshStandardMaterial({
    map: boardTex,
    roughness: 0.92,
    metalness: 0.04,
  });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), boardMat);
  board.rotation.x = -Math.PI / 2;
  board.receiveShadow = true;
  scene.add(board);

  // Subtle gilded accent ring under the hero pawn
  const heroRing = createGildedCompassRing(1.55);
  heroRing.position.set(0.25, 0.02, 1.55);
  scene.add(heroRing);

  // Giant hero foreground cel-shaded Pawn
  const heroPawn = createChessPawn('cream');
  heroPawn.scale.setScalar(1.75);
  heroPawn.position.set(0.25, 0, 1.55);
  heroPawn.rotation.y = 0.25;
  scene.add(heroPawn);

  // Left Rook
  const leftRook = createChessRook('cream');
  leftRook.scale.setScalar(1.38);
  leftRook.position.set(-3.35, 0, -0.85);
  leftRook.rotation.y = 0.42;
  scene.add(leftRook);

  // Right King
  const rightKing = createChessKing('cream');
  rightKing.scale.setScalar(1.32);
  rightKing.position.set(3.45, 0, -1.55);
  rightKing.rotation.y = -0.5;
  scene.add(rightKing);

  // Tilted Playing Card hovering/propped on the left foreground
  const card = createPlayingCard();
  card.scale.setScalar(1.18);
  card.position.set(-2.35, 1.28, 1.85);
  card.rotation.set(-0.18, 0.48, -0.22);
  scene.add(card);

  // Ivory/Gold Die resting on the right foreground
  const die = createSixSidedDie();
  die.scale.setScalar(0.95);
  die.position.set(2.45, 0.56, 2.25);
  die.rotation.set(0, -0.45, 0);
  scene.add(die);

  const resize = () => {
    const parent = canvas.parentElement;
    const width = Math.max(1, parent ? parent.clientWidth : canvas.clientWidth || window.innerWidth);
    const height = Math.max(1, parent ? parent.clientHeight : canvas.clientHeight || 600);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  resize();
  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (resizeObserver && canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }
  window.addEventListener('resize', resize);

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

    const alpha = 1 - Math.exp(-4.5 * dt);
    pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * alpha;
    pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * alpha;

    camera.position.set(
      baseCamPos.x + pointerCurrent.x * 0.95,
      baseCamPos.y + pointerCurrent.y * 0.35,
      baseCamPos.z
    );
    camera.lookAt(lookTarget);

    // Subtle living motion on the tilted card and compass ring
    card.position.y = 1.28 + Math.sin(elapsed * 1.4) * 0.08;
    card.rotation.z = -0.22 + Math.cos(elapsed * 1.1) * 0.035;
    heroRing.rotation.y = elapsed * 0.14;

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

export type CraftType = 'card' | 'king' | 'book' | 'tokens';

/**
 * 2. Interactive Crafts Turntable: transparent WebGL canvas showing a large cel-shaded
 * 3D craft object floating smoothly above a thin gilded compass ring (#f7b538),
 * supporting pointer drag-to-spin with inertia and smooth scale transition on tab switch.
 */
export function mountCraftsTurntable(canvas: HTMLCanvasElement): {
  setCraft: (type: CraftType) => void;
  dispose: () => void;
} {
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

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 1.55, 6.4);
  camera.lookAt(0, 0.15, 0);

  // Lighting
  scene.add(new THREE.HemisphereLight(0xfff6e0, 0x15416e, 1.2));

  const keyLight = new THREE.DirectionalLight(0xfff5db, 1.7);
  keyLight.position.set(-4.5, 7.5, 6.5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xaad2ff, 0.75);
  rimLight.position.set(5.5, 3, -4.5);
  scene.add(rimLight);

  // Thin gilded compass ring floating beneath the showcase craft
  const compassRing = createGildedCompassRing(1.58);
  compassRing.position.set(0, -1.25, 0);
  scene.add(compassRing);

  // Turntable pivot
  const stagePivot = new THREE.Group();
  stagePivot.position.set(0, 0.18, 0);
  scene.add(stagePivot);

  // Build and center all 4 craft objects
  const buildCraft = (type: CraftType): THREE.Group => {
    const wrapper = new THREE.Group();
    if (type === 'card') {
      const card = createPlayingCard();
      card.scale.setScalar(1.38);
      card.rotation.set(0.08, 0.35, -0.06);
      wrapper.add(card);
    } else if (type === 'king') {
      const king = createChessKing('cream');
      king.scale.setScalar(1.02);
      king.position.y = -1.32;
      wrapper.add(king);
    } else if (type === 'book') {
      const book = createOpenRulebook();
      book.scale.setScalar(1.08);
      book.rotation.set(0.45, -0.25, 0);
      book.position.y = -0.18;
      wrapper.add(book);
    } else {
      const tokens = createStackedTokens();
      tokens.scale.setScalar(1.38);
      tokens.position.y = -0.58;
      wrapper.add(tokens);
    }
    return wrapper;
  };

  const crafts: Record<CraftType, THREE.Group> = {
    card: buildCraft('card'),
    king: buildCraft('king'),
    book: buildCraft('book'),
    tokens: buildCraft('tokens'),
  };

  const scales: Record<CraftType, number> = {
    card: 1,
    king: 0,
    book: 0,
    tokens: 0,
  };

  let activeCraft: CraftType = 'card';

  (Object.keys(crafts) as CraftType[]).forEach((key) => {
    const obj = crafts[key];
    obj.visible = key === activeCraft;
    obj.scale.setScalar(scales[key]);
    stagePivot.add(obj);
  });

  // Pointer drag-to-spin with inertia
  let isDragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let rotY = 0;
  let rotX = 0;
  let velY = 0;
  let velX = 0;

  canvas.style.cursor = 'grab';

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    canvas.style.cursor = 'grabbing';
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    velY = dx * 0.012;
    velX = dy * 0.008;
    rotY += velY;
    rotX = THREE.MathUtils.clamp(rotX + velX, -0.55, 0.55);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!isDragging) return;
    isDragging = false;
    canvas.style.cursor = 'grab';
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  const resize = () => {
    const parent = canvas.parentElement;
    const width = Math.max(1, parent ? parent.clientWidth : canvas.clientWidth || 480);
    const height = Math.max(1, parent ? parent.clientHeight : canvas.clientHeight || 480);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  resize();
  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (resizeObserver && canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }
  window.addEventListener('resize', resize);

  let rafId = 0;
  let elapsed = 0;
  let lastTime = performance.now();

  const animate = (now: number) => {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    if (!isDragging) {
      // Inertia decay + gentle idle spin
      rotY += velY + dt * 0.42;
      velY *= Math.exp(-4.2 * dt);

      rotX += velX;
      velX *= Math.exp(-5.0 * dt);
      rotX *= Math.exp(-2.8 * dt);
    }

    stagePivot.rotation.y = rotY;
    stagePivot.rotation.x = rotX;
    stagePivot.position.y = 0.18 + Math.sin(elapsed * 1.65) * 0.11;

    compassRing.rotation.y = -elapsed * 0.24;

    // Smooth scale transition between craft tabs
    const scaleLerp = 1 - Math.exp(-9.5 * dt);
    (Object.keys(crafts) as CraftType[]).forEach((key) => {
      const target = key === activeCraft ? 1 : 0;
      const current = scales[key];
      const next = current + (target - current) * scaleLerp;
      scales[key] = Math.abs(target - next) < 0.002 ? target : next;

      const mesh = crafts[key];
      mesh.visible = scales[key] > 0.005;
      if (mesh.visible) {
        mesh.scale.setScalar(scales[key]);
      }
    });

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return {
    setCraft(type: CraftType) {
      if (activeCraft === type) return;
      activeCraft = type;
      // Add a crisp little flourish spin when switching crafts
      velY += 0.12;
    },
    dispose() {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', resize);
      resizeObserver?.disconnect();
      disposeObject3D(scene);
      renderer.dispose();
    },
  };
}

/**
 * Returns the exact base quaternion that puts the requested die face (1..6) pointing straight up (+Y).
 * Matches createSixSidedDie(): +Y=1, -Y=6, +Z=2, -Z=5, +X=3, -X=4.
 */
function getDieFaceUpQuaternion(face: number, yawRadians: number): THREE.Quaternion {
  const up = new THREE.Vector3(0, 1, 0);
  const align = new THREE.Quaternion();

  switch (face) {
    case 1:
      align.identity();
      break;
    case 6:
      align.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI);
      break;
    case 2:
      align.setFromUnitVectors(new THREE.Vector3(0, 0, 1), up);
      break;
    case 5:
      align.setFromUnitVectors(new THREE.Vector3(0, 0, -1), up);
      break;
    case 3:
      align.setFromUnitVectors(new THREE.Vector3(1, 0, 0), up);
      break;
    case 4:
      align.setFromUnitVectors(new THREE.Vector3(-1, 0, 0), up);
      break;
    default:
      align.identity();
  }

  const yaw = new THREE.Quaternion().setFromAxisAngle(up, yawRadians);
  return yaw.multiply(align);
}

/**
 * 3. Rollable 3D Die Scene: transparent WebGL canvas showing the cel-shaded 6-Sided Ivory/Gold Die
 * on a gilded ring surrounded by 1 navy/gold Chess King, 3 navy/gold Pawns, and an Open Rulebook.
 * Clicking the canvas or calling roll() launches a 3D tumble & bounce physics animation that lands
 * cleanly on a random face (1..6) and invokes onLanded(face).
 */
export function mountRollableDieScene(
  canvas: HTMLCanvasElement,
  onLanded: (face: number) => void
): { roll: () => void; dispose: () => void } {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(35, 16 / 10, 0.1, 60);
  camera.position.set(0, 4.9, 8.6);
  camera.lookAt(0, 0.55, 0.1);

  // Lighting
  scene.add(new THREE.HemisphereLight(0xfff6e0, 0x103b66, 1.15));

  const keyLight = new THREE.DirectionalLight(0xfff4da, 1.7);
  keyLight.position.set(-4.8, 9.2, 6.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  const sd = 6.5;
  keyLight.shadow.camera.left = -sd;
  keyLight.shadow.camera.right = sd;
  keyLight.shadow.camera.top = sd;
  keyLight.shadow.camera.bottom = -sd;
  keyLight.shadow.bias = -0.0006;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x98ccff, 0.72);
  rimLight.position.set(6, 4, -5);
  scene.add(rimLight);

  // Transparent shadow-catcher floor
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.ShadowMaterial({ opacity: 0.28 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  // Gilded ring under the die
  const gildedRing = createGildedCompassRing(1.22);
  gildedRing.position.set(0, 0.02, 0.35);
  scene.add(gildedRing);

  // Surrounding ensemble: 1 navy/gold Chess King, 3 navy/gold Pawns, and an Open Rulebook
  const navyKing = createChessKing('navy');
  navyKing.scale.setScalar(1.06);
  navyKing.position.set(-2.55, 0, -1.25);
  navyKing.rotation.y = 0.45;
  scene.add(navyKing);

  const pawnPositions: Array<{ pos: [number, number, number]; rotY: number; scale: number }> = [
    { pos: [-1.42, 0, -1.85], rotY: 0.2, scale: 0.96 },
    { pos: [-3.25, 0, 0.25], rotY: 0.9, scale: 0.92 },
    { pos: [2.85, 0, 0.55], rotY: -0.7, scale: 0.94 },
  ];

  for (const spec of pawnPositions) {
    const pawn = createChessPawn('navy');
    pawn.scale.setScalar(spec.scale);
    pawn.position.set(...spec.pos);
    pawn.rotation.y = spec.rotY;
    scene.add(pawn);
  }

  const rulebook = createOpenRulebook();
  rulebook.scale.setScalar(0.95);
  rulebook.position.set(2.25, 0.03, -1.35);
  rulebook.rotation.y = -0.52;
  scene.add(rulebook);

  // Center-stage cel-shaded 6-Sided Ivory/Gold Die
  const dieHalfHeight = 0.59;
  const die = createSixSidedDie();
  let currentFace = 1;
  die.position.set(0, dieHalfHeight, 0.35);
  die.quaternion.copy(getDieFaceUpQuaternion(currentFace, 0.35));
  scene.add(die);

  // Roll physics animation state
  interface RollState {
    active: boolean;
    elapsed: number;
    duration: number;
    targetFace: number;
    startQuat: THREE.Quaternion;
    targetQuat: THREE.Quaternion;
    spinAxis: THREE.Vector3;
    spinTotalRad: number;
    hopX: number;
    hopZ: number;
    ringPulse: number;
  }

  const rollState: RollState = {
    active: false,
    elapsed: 0,
    duration: 1.32,
    targetFace: 1,
    startQuat: new THREE.Quaternion(),
    targetQuat: new THREE.Quaternion(),
    spinAxis: new THREE.Vector3(1, 0.6, 0.3).normalize(),
    spinTotalRad: Math.PI * 5,
    hopX: 0,
    hopZ: 0,
    ringPulse: 0,
  };

  const triggerRoll = () => {
    // Pick a random face 1..6 (preferring a different face from currentFace)
    let nextFace = Math.floor(Math.random() * 6) + 1;
    if (nextFace === currentFace) {
      nextFace = (nextFace % 6) + 1;
    }

    const yaw = (Math.random() - 0.5) * Math.PI * 1.4;
    rollState.active = true;
    rollState.elapsed = 0;
    rollState.duration = 1.28;
    rollState.targetFace = nextFace;
    rollState.startQuat.copy(die.quaternion);
    rollState.targetQuat.copy(getDieFaceUpQuaternion(nextFace, yaw));
    rollState.spinAxis
      .set(Math.random() * 2 - 1, Math.random() * 1.4 - 0.7, Math.random() * 2 - 1)
      .normalize();
    if (rollState.spinAxis.lengthSq() < 0.01) {
      rollState.spinAxis.set(1, 0.5, 0.4).normalize();
    }
    rollState.spinTotalRad = Math.PI * (4.5 + Math.random() * 2.5);
    rollState.hopX = (Math.random() - 0.5) * 0.7;
    rollState.hopZ = (Math.random() - 0.5) * 0.45;
    rollState.ringPulse = 1;
  };

  canvas.style.cursor = 'pointer';
  const onCanvasClick = () => {
    triggerRoll();
  };
  canvas.addEventListener('click', onCanvasClick);

  const resize = () => {
    const parent = canvas.parentElement;
    const width = Math.max(1, parent ? parent.clientWidth : canvas.clientWidth || 640);
    const height = Math.max(1, parent ? parent.clientHeight : canvas.clientHeight || 420);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  resize();
  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (resizeObserver && canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }
  window.addEventListener('resize', resize);

  const tempSpinQuat = new THREE.Quaternion();
  const tempBaseQuat = new THREE.Quaternion();

  let rafId = 0;
  let elapsed = 0;
  let lastTime = performance.now();

  const animate = (now: number) => {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    gildedRing.rotation.y = elapsed * 0.18;

    if (rollState.active) {
      rollState.elapsed += dt;
      const t = Math.min(rollState.elapsed / rollState.duration, 1);

      // Multi-bounce vertical trajectory (main leap + 2 diminishing bounces)
      let bounceY = 0;
      if (t < 0.56) {
        const u = t / 0.56;
        bounceY = 4 * u * (1 - u) * 2.55;
      } else if (t < 0.82) {
        const u = (t - 0.56) / 0.26;
        bounceY = 4 * u * (1 - u) * 0.88;
      } else {
        const u = (t - 0.82) / 0.18;
        bounceY = 4 * u * (1 - u) * 0.22;
      }

      // Horizontal arc that settles cleanly back into the gilded ring center
      const hopEnvelope = Math.sin(t * Math.PI) * (1 - t);
      die.position.set(
        rollState.hopX * hopEnvelope,
        dieHalfHeight + bounceY,
        0.35 + rollState.hopZ * hopEnvelope
      );

      // Energetic tumble that smoothly decays to 0 spin at t=1 while slerping into targetQuat
      const easeOut = 1 - Math.pow(1 - t, 3);
      const tumbleDecay = Math.pow(1 - t, 2.2);
      tempBaseQuat.slerpQuaternions(rollState.startQuat, rollState.targetQuat, easeOut);
      tempSpinQuat.setFromAxisAngle(rollState.spinAxis, rollState.spinTotalRad * tumbleDecay);
      die.quaternion.copy(tempBaseQuat).multiply(tempSpinQuat);

      // Subtle gilded ring impact scale pulse
      const pulse = 1 + Math.sin(t * Math.PI * 3) * 0.06 * (1 - t);
      gildedRing.scale.setScalar(pulse);

      if (t >= 1) {
        rollState.active = false;
        currentFace = rollState.targetFace;
        die.position.set(0, dieHalfHeight, 0.35);
        die.quaternion.copy(rollState.targetQuat);
        gildedRing.scale.setScalar(1);
        onLanded(currentFace);
      }
    } else {
      // Gentle idle ring pulse reset
      gildedRing.scale.setScalar(1 + Math.sin(elapsed * 1.8) * 0.015);
    }

    renderer.render(scene, camera);
  };

  rafId = requestAnimationFrame(animate);

  return {
    roll: triggerRoll,
    dispose() {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('click', onCanvasClick);
      window.removeEventListener('resize', resize);
      resizeObserver?.disconnect();
      disposeObject3D(scene);
      renderer.dispose();
    },
  };
}
