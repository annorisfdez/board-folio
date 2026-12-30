import * as THREE from 'three';

export const PALETTE = {
  cream: 0xfef5dc,
  creamWarm: 0xf5e4be,
  creamShade: 0xe6cfa1,
  gold: 0xf7b538,
  goldBright: 0xffd778,
  goldDeep: 0xc98314,
  navy: 0x08335d,
  navyMid: 0x10467a,
  navyLight: 0x1f5a91,
  ink: 0x241608,
  inkNavy: 0x051b33,
  crimson: 0xb8382c,
} as const;

let sharedGradientMap: THREE.DataTexture | null = null;

/**
 * Returns a shared 3-band crisp DataTexture for MeshToonMaterial.
 * Uses NearestFilter so lighting snaps cleanly into 3 editorial cel-shaded steps.
 */
export function getToonGradientMap(): THREE.DataTexture {
  if (sharedGradientMap) return sharedGradientMap;

  // 3-band RGBA ramp: shadow (warm mid-tone), midtone, bright highlight
  const data = new Uint8Array([
    132, 126, 120, 255,
    208, 204, 198, 255,
    255, 255, 255, 255,
  ]);

  const texture = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  sharedGradientMap = texture;
  return texture;
}

export interface ToonMaterialOptions {
  map?: THREE.Texture | null;
  emissive?: number;
  emissiveIntensity?: number;
  side?: THREE.Side;
}

/**
 * Creates a crisp 3-band cel-shaded THREE.MeshToonMaterial.
 */
export function createToonMaterial(
  hex: number,
  options: ToonMaterialOptions = {}
): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color: hex,
    gradientMap: getToonGradientMap(),
    map: options.map ?? null,
    emissive: options.emissive !== undefined ? new THREE.Color(options.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: options.emissiveIntensity ?? 0,
    side: options.side ?? THREE.FrontSide,
  });
}

/**
 * Builds a smooth-normal-extruded clone of a BufferGeometry so inverted-hull
 * ink outlines stay uniform even on sharp-edged boxes, cards, and battlements.
 */
function createExtrudedOutlineGeometry(
  source: THREE.BufferGeometry,
  thickness: number
): THREE.BufferGeometry {
  const geom = source.clone();
  const posAttr = geom.getAttribute('position');
  if (!posAttr) return geom;

  geom.computeVertexNormals();
  const normAttr = geom.getAttribute('normal');

  // Average normals for vertices sharing the same spatial position
  const accum = new Map<string, THREE.Vector3>();
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i++) {
    v.fromBufferAttribute(posAttr, i);
    n.fromBufferAttribute(normAttr, i);
    const key = `${Math.round(v.x * 1000)},${Math.round(v.y * 1000)},${Math.round(v.z * 1000)}`;
    const existing = accum.get(key);
    if (existing) {
      existing.add(n);
    } else {
      accum.set(key, n.clone());
    }
  }

  for (const vec of accum.values()) {
    if (vec.lengthSq() > 1e-8) {
      vec.normalize();
    }
  }

  for (let i = 0; i < posAttr.count; i++) {
    v.fromBufferAttribute(posAttr, i);
    const key = `${Math.round(v.x * 1000)},${Math.round(v.y * 1000)},${Math.round(v.z * 1000)}`;
    const smoothN = accum.get(key);
    if (smoothN) {
      posAttr.setXYZ(
        i,
        v.x + smoothN.x * thickness,
        v.y + smoothN.y * thickness,
        v.z + smoothN.z * thickness
      );
    }
  }

  posAttr.needsUpdate = true;
  geom.deleteAttribute('uv');
  geom.computeBoundingSphere();
  return geom;
}

/**
 * Adds a crisp BackSide inverted-hull ink outline to a mesh.
 */
export function addInkOutline(
  mesh: THREE.Mesh,
  thickness = 0.028,
  color: number = PALETTE.ink
): THREE.Mesh {
  const outlineGeom = createExtrudedOutlineGeometry(mesh.geometry, thickness);
  const outlineMat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
  });
  const outlineMesh = new THREE.Mesh(outlineGeom, outlineMat);
  outlineMesh.name = `${mesh.name || 'mesh'}_inkOutline`;
  outlineMesh.castShadow = false;
  outlineMesh.receiveShadow = false;
  outlineMesh.renderOrder = -1;
  mesh.add(outlineMesh);
  return outlineMesh;
}

/**
 * Safely disposes all geometries, materials, and non-shared textures in a subtree.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of materials) {
        if (!mat) continue;
        if ('map' in mat && mat.map && mat.map !== sharedGradientMap) {
          (mat.map as THREE.Texture).dispose();
        }
        mat.dispose();
      }
    }
  });
}

function enableShadows(group: THREE.Object3D): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh && !obj.name.endsWith('_inkOutline')) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

function getVariantColors(variant: 'cream' | 'navy'): {
  body: number;
  accent: number;
  ink: number;
} {
  if (variant === 'navy') {
    return {
      body: PALETTE.navyMid,
      accent: PALETTE.gold,
      ink: PALETTE.inkNavy,
    };
  }
  return {
    body: PALETTE.cream,
    accent: PALETTE.gold,
    ink: PALETTE.ink,
  };
}

/**
 * Lathed royal Chess King with gold collar, crown finial cross, and crisp ink outlines.
 */
export function createChessKing(variant: 'cream' | 'navy' = 'cream'): THREE.Group {
  const group = new THREE.Group();
  group.name = `ChessKing_${variant}`;
  const { body, accent, ink } = getVariantColors(variant);

  const bodyMat = createToonMaterial(body);
  const goldMat = createToonMaterial(accent);

  // Turned royal profile from base (y=0) to crown dome (y=2.35)
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.66, 0.0),
    new THREE.Vector2(0.68, 0.1),
    new THREE.Vector2(0.62, 0.18),
    new THREE.Vector2(0.54, 0.25),
    new THREE.Vector2(0.58, 0.34),
    new THREE.Vector2(0.46, 0.44),
    new THREE.Vector2(0.34, 0.65),
    new THREE.Vector2(0.27, 1.05),
    new THREE.Vector2(0.24, 1.42),
    new THREE.Vector2(0.32, 1.54),
    new THREE.Vector2(0.42, 1.62),
    new THREE.Vector2(0.31, 1.72),
    new THREE.Vector2(0.35, 1.92),
    new THREE.Vector2(0.46, 2.18),
    new THREE.Vector2(0.41, 2.26),
    new THREE.Vector2(0.28, 2.34),
    new THREE.Vector2(0.0, 2.38),
  ];

  const latheGeom = new THREE.LatheGeometry(profile, 32);
  const bodyMesh = new THREE.Mesh(latheGeom, bodyMat);
  addInkOutline(bodyMesh, 0.032, ink);
  group.add(bodyMesh);

  // Base gilded ring
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.042, 12, 32), goldMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.24;
  addInkOutline(baseRing, 0.018, ink);
  group.add(baseRing);

  // Royal neck collar
  const neckCollar = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.055, 12, 32), goldMat);
  neckCollar.rotation.x = Math.PI / 2;
  neckCollar.position.y = 1.62;
  addInkOutline(neckCollar, 0.02, ink);
  group.add(neckCollar);

  // Crown rim gold band
  const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.038, 12, 32), goldMat);
  crownBand.rotation.x = Math.PI / 2;
  crownBand.position.y = 2.18;
  addInkOutline(crownBand, 0.018, ink);
  group.add(crownBand);

  // Cross finial
  const finialGroup = new THREE.Group();
  finialGroup.position.y = 2.38;

  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 14), goldMat);
  orb.position.y = 0.06;
  addInkOutline(orb, 0.02, ink);
  finialGroup.add(orb);

  const crossVert = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.44, 0.11), goldMat);
  crossVert.position.y = 0.34;
  addInkOutline(crossVert, 0.022, ink);
  finialGroup.add(crossVert);

  const crossHoriz = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.11), goldMat);
  crossHoriz.position.y = 0.4;
  addInkOutline(crossHoriz, 0.022, ink);
  finialGroup.add(crossHoriz);

  group.add(finialGroup);

  enableShadows(group);
  return group;
}

/**
 * Classic turned Chess Pawn with spherical head, gold collar, and ink outlines.
 */
export function createChessPawn(variant: 'cream' | 'navy' = 'cream'): THREE.Group {
  const group = new THREE.Group();
  group.name = `ChessPawn_${variant}`;
  const { body, accent, ink } = getVariantColors(variant);

  const bodyMat = createToonMaterial(body);
  const goldMat = createToonMaterial(accent);

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.52, 0.0),
    new THREE.Vector2(0.54, 0.09),
    new THREE.Vector2(0.48, 0.17),
    new THREE.Vector2(0.41, 0.24),
    new THREE.Vector2(0.44, 0.31),
    new THREE.Vector2(0.33, 0.42),
    new THREE.Vector2(0.24, 0.72),
    new THREE.Vector2(0.19, 1.05),
    new THREE.Vector2(0.27, 1.14),
    new THREE.Vector2(0.18, 1.22),
    new THREE.Vector2(0.0, 1.24),
  ];

  const stemMesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 28), bodyMat);
  addInkOutline(stemMesh, 0.028, ink);
  group.add(stemMesh);

  // Gold collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.045, 12, 28), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.14;
  addInkOutline(collar, 0.018, ink);
  group.add(collar);

  // Base subtle gold fillet
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.03, 10, 28), goldMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.22;
  addInkOutline(baseRing, 0.015, ink);
  group.add(baseRing);

  // Spherical head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 20), bodyMat);
  head.position.y = 1.47;
  addInkOutline(head, 0.028, ink);
  group.add(head);

  enableShadows(group);
  return group;
}

/**
 * Crenellated Chess Rook with fluted-look turned shaft, turret battlements, and gold ring.
 */
export function createChessRook(variant: 'cream' | 'navy' = 'cream'): THREE.Group {
  const group = new THREE.Group();
  group.name = `ChessRook_${variant}`;
  const { body, accent, ink } = getVariantColors(variant);

  const bodyMat = createToonMaterial(body);
  const goldMat = createToonMaterial(accent);

  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.58, 0.0),
    new THREE.Vector2(0.6, 0.1),
    new THREE.Vector2(0.54, 0.19),
    new THREE.Vector2(0.46, 0.27),
    new THREE.Vector2(0.49, 0.35),
    new THREE.Vector2(0.38, 0.46),
    new THREE.Vector2(0.32, 0.88),
    new THREE.Vector2(0.29, 1.32),
    new THREE.Vector2(0.39, 1.44),
    new THREE.Vector2(0.47, 1.54),
    new THREE.Vector2(0.47, 1.72),
    new THREE.Vector2(0.31, 1.72),
    new THREE.Vector2(0.31, 1.58),
    new THREE.Vector2(0.0, 1.58),
  ];

  // 16 segments gives a crisp architectural fluted feel to the tower shaft
  const shaftMesh = new THREE.Mesh(new THREE.LatheGeometry(profile, 24), bodyMat);
  addInkOutline(shaftMesh, 0.03, ink);
  group.add(shaftMesh);

  // Gold neck band beneath the turret
  const turretRing = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.045, 12, 28), goldMat);
  turretRing.rotation.x = Math.PI / 2;
  turretRing.position.y = 1.44;
  addInkOutline(turretRing, 0.018, ink);
  group.add(turretRing);

  // Base gold fillet
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.032, 10, 28), goldMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.25;
  addInkOutline(baseRing, 0.015, ink);
  group.add(baseRing);

  // 6 crenellated battlements around the turret crown
  const merlonCount = 6;
  const merlonRadius = 0.39;
  for (let i = 0; i < merlonCount; i++) {
    const angle = (i / merlonCount) * Math.PI * 2;
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.16), bodyMat);
    merlon.position.set(
      Math.cos(angle) * merlonRadius,
      1.82,
      Math.sin(angle) * merlonRadius
    );
    merlon.rotation.y = -angle + Math.PI / 2;
    addInkOutline(merlon, 0.022, ink);
    group.add(merlon);
  }

  enableShadows(group);
  return group;
}

/**
 * Draws the porcelain Ace-of-Diamonds card front texture.
 */
function createCardFrontTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;

  // Porcelain cream ground
  ctx.fillStyle = '#fef5dc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle warm paper border vignette
  ctx.strokeStyle = '#d99b26';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  ctx.strokeStyle = '#08335d';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Helper to draw a crisp concave-sided diamond
  const drawDiamond = (cx: number, cy: number, rx: number, ry: number, fill: string, stroke?: string) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.quadraticCurveTo(cx + rx * 0.28, cy - ry * 0.28, cx + rx, cy);
    ctx.quadraticCurveTo(cx + rx * 0.28, cy + ry * 0.28, cx, cy + ry);
    ctx.quadraticCurveTo(cx - rx * 0.28, cy + ry * 0.28, cx - rx, cy);
    ctx.quadraticCurveTo(cx - rx * 0.28, cy - ry * 0.28, cx, cy - ry);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  };

  // Top-left index
  ctx.fillStyle = '#08335d';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A', 78, 92);
  drawDiamond(78, 154, 20, 26, '#f7b538', '#241608');

  // Bottom-right inverted index
  ctx.save();
  ctx.translate(canvas.width - 78, canvas.height - 92);
  ctx.rotate(Math.PI);
  ctx.fillStyle = '#08335d';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('A', 0, 0);
  drawDiamond(0, 62, 20, 26, '#f7b538', '#241608');
  ctx.restore();

  // Ornate central Ace of Diamonds emblem
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  // Fine radial engraving rays
  ctx.strokeStyle = 'rgba(8, 51, 93, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 65, cy + Math.sin(a) * 82);
    ctx.lineTo(cx + Math.cos(a) * 140, cy + Math.sin(a) * 165);
    ctx.stroke();
  }

  // Outer navy hairline diamond frame
  drawDiamond(cx, cy, 126, 166, '#08335d', '#241608');
  // Middle gilded diamond
  drawDiamond(cx, cy, 102, 136, '#f7b538', '#241608');
  // Inner porcelain star diamond
  drawDiamond(cx, cy, 52, 70, '#fef5dc', '#08335d');
  // Center gold jewel
  drawDiamond(cx, cy, 20, 28, '#f7b538', '#241608');

  // Corner gold fleurons
  const corners: [number, number][] = [
    [120, 74],
    [canvas.width - 120, 74],
    [120, canvas.height - 74],
    [canvas.width - 120, canvas.height - 74],
  ];
  for (const [x, y] of corners) {
    drawDiamond(x, y, 8, 8, '#d99b26');
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Draws the Prussian navy ornate gold-diamond card back texture.
 */
function createCardBackTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;

  // Cream card edge margin
  ctx.fillStyle = '#fef5dc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Prussian navy body
  const pad = 22;
  ctx.fillStyle = '#08335d';
  ctx.fillRect(pad, pad, canvas.width - pad * 2, canvas.height - pad * 2);

  // Gold double hairline border
  ctx.strokeStyle = '#f7b538';
  ctx.lineWidth = 6;
  ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  // Clipped interior gold diamond lattice
  ctx.save();
  ctx.beginPath();
  ctx.rect(54, 54, canvas.width - 108, canvas.height - 108);
  ctx.clip();

  ctx.strokeStyle = 'rgba(247, 181, 56, 0.42)';
  ctx.lineWidth = 2;
  const step = 44;
  for (let x = -canvas.height; x < canvas.width + canvas.height; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + canvas.height, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, canvas.height);
    ctx.lineTo(x + canvas.height, 0);
    ctx.stroke();
  }

  // Small gold dots at lattice intersections
  ctx.fillStyle = '#f7b538';
  for (let y = 76; y < canvas.height - 60; y += step) {
    for (let x = 76; x < canvas.width - 60; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Central ornate medallion
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  ctx.beginPath();
  ctx.ellipse(cx, cy, 118, 168, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#08335d';
  ctx.fill();
  ctx.strokeStyle = '#f7b538';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, 102, 150, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffe08a';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 8-point gilded compass star
  ctx.fillStyle = '#f7b538';
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? (i % 4 === 0 ? 86 : 56) : 20;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r * 1.15;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#08335d';
  ctx.fill();
  ctx.strokeStyle = '#ffe08a';
  ctx.lineWidth = 3;
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  shape.moveTo(-hw + radius, -hh);
  shape.lineTo(hw - radius, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  shape.lineTo(hw, hh - radius);
  shape.quadraticCurveTo(hw, hh, hw - radius, hh);
  shape.lineTo(-hw + radius, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  shape.lineTo(-hw, -hh + radius);
  shape.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);
  return shape;
}

/**
 * Rounded thin Playing Card with Prussian navy ornate gold-diamond back
 * and crisp Ace-of-Diamonds porcelain front.
 */
export function createPlayingCard(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'PlayingCard';

  const w = 1.42;
  const h = 2.02;
  const r = 0.11;
  const depth = 0.036;

  const shape = createRoundedRectShape(w, h, r);
  const cardGeom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 10,
  });
  cardGeom.center();

  const edgeMat = createToonMaterial(PALETTE.creamWarm);
  const cardBody = new THREE.Mesh(cardGeom, edgeMat);
  addInkOutline(cardBody, 0.022, PALETTE.ink);
  group.add(cardBody);

  // Rounded face geometry with normalized 0..1 UVs
  const faceGeom = new THREE.ShapeGeometry(createRoundedRectShape(w - 0.02, h - 0.02, r - 0.01), 10);
  const pos = faceGeom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + (w - 0.02) / 2) / (w - 0.02);
    uvs[i * 2 + 1] = (pos.getY(i) + (h - 0.02) / 2) / (h - 0.02);
  }
  faceGeom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

  const frontMat = createToonMaterial(0xffffff, { map: createCardFrontTexture() });
  const frontMesh = new THREE.Mesh(faceGeom, frontMat);
  frontMesh.position.z = depth / 2 + 0.009;
  group.add(frontMesh);

  const backMat = createToonMaterial(0xffffff, { map: createCardBackTexture() });
  const backMesh = new THREE.Mesh(faceGeom.clone(), backMat);
  backMesh.rotation.y = Math.PI;
  backMesh.position.z = -(depth / 2 + 0.009);
  group.add(backMesh);

  enableShadows(group);
  return group;
}

/**
 * Generates a rounded cube BufferGeometry with flat faces and smooth rounded edges/corners.
 */
function createRoundedCubeGeometry(size: number, radius: number, segments = 6): THREE.BufferGeometry {
  const geom = new THREE.BoxGeometry(size, size, size, segments, segments, segments);
  const pos = geom.attributes.position;
  const half = size / 2;
  const inner = half - radius;
  const v = new THREE.Vector3();
  const clamped = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    clamped.set(
      THREE.MathUtils.clamp(v.x, -inner, inner),
      THREE.MathUtils.clamp(v.y, -inner, inner),
      THREE.MathUtils.clamp(v.z, -inner, inner)
    );
    const delta = v.clone().sub(clamped);
    if (delta.lengthSq() > 1e-8) {
      delta.normalize().multiplyScalar(radius);
      v.copy(clamped).add(delta);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
  }

  geom.computeVertexNormals();
  return geom;
}

/**
 * Rounded ivory 6-sided die with recessed gold pips accurately mapped:
 * +Y = 1, -Y = 6, +Z = 2, -Z = 5, +X = 3, -X = 4
 */
export function createSixSidedDie(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'SixSidedDie';

  const size = 1.18;
  const half = size / 2;

  const ivoryMat = createToonMaterial(PALETTE.cream);
  const goldMat = createToonMaterial(PALETTE.gold);
  const rimMat = createToonMaterial(PALETTE.ink);

  const cubeMesh = new THREE.Mesh(createRoundedCubeGeometry(size, 0.16, 6), ivoryMat);
  addInkOutline(cubeMesh, 0.03, PALETTE.ink);
  group.add(cubeMesh);

  const pipGeom = new THREE.CylinderGeometry(0.088, 0.072, 0.028, 18);
  const rimGeom = new THREE.TorusGeometry(0.09, 0.015, 8, 18);

  const d = 0.27;
  const layouts: Record<number, [number, number][]> = {
    1: [[0, 0]],
    2: [[-d, -d], [d, d]],
    3: [[-d, -d], [0, 0], [d, d]],
    4: [[-d, -d], [d, -d], [-d, d], [d, d]],
    5: [[-d, -d], [d, -d], [0, 0], [-d, d], [d, d]],
    6: [[-d, -d], [d, -d], [-d, 0], [d, 0], [-d, d], [d, d]],
  };

  interface FaceSpec {
    value: number;
    normal: THREE.Vector3;
    right: THREE.Vector3;
    up: THREE.Vector3;
  }

  const faces: FaceSpec[] = [
    { value: 1, normal: new THREE.Vector3(0, 1, 0), right: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 0, -1) },
    { value: 6, normal: new THREE.Vector3(0, -1, 0), right: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 0, 1) },
    { value: 2, normal: new THREE.Vector3(0, 0, 1), right: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0) },
    { value: 5, normal: new THREE.Vector3(0, 0, -1), right: new THREE.Vector3(-1, 0, 0), up: new THREE.Vector3(0, 1, 0) },
    { value: 3, normal: new THREE.Vector3(1, 0, 0), right: new THREE.Vector3(0, 0, -1), up: new THREE.Vector3(0, 1, 0) },
    { value: 4, normal: new THREE.Vector3(-1, 0, 0), right: new THREE.Vector3(0, 0, 1), up: new THREE.Vector3(0, 1, 0) },
  ];

  const upAxis = new THREE.Vector3(0, 1, 0);

  for (const face of faces) {
    const quat = new THREE.Quaternion().setFromUnitVectors(upAxis, face.normal);
    for (const [u, v] of layouts[face.value]) {
      const pipHolder = new THREE.Group();
      pipHolder.position
        .copy(face.normal)
        .multiplyScalar(half - 0.002)
        .addScaledVector(face.right, u)
        .addScaledVector(face.up, v);
      pipHolder.quaternion.copy(quat);

      const pip = new THREE.Mesh(pipGeom, goldMat);
      pip.position.y = 0.003;
      pipHolder.add(pip);

      const rim = new THREE.Mesh(rimGeom, rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.012;
      pipHolder.add(rim);

      group.add(pipHolder);
    }
  }

  enableShadows(group);
  return group;
}

/**
 * Generates an editorial "Setting up" rulebook page texture.
 */
function createRulebookPageTexture(side: 'left' | 'right'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // Warm porcelain paper
  ctx.fillStyle = '#fef5dc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle spine shadow gradient
  const grad = side === 'left'
    ? ctx.createLinearGradient(canvas.width - 70, 0, canvas.width, 0)
    : ctx.createLinearGradient(0, 0, 70, 0);
  grad.addColorStop(0, side === 'left' ? 'rgba(36,22,8,0)' : 'rgba(36,22,8,0.16)');
  grad.addColorStop(1, side === 'left' ? 'rgba(36,22,8,0.16)' : 'rgba(36,22,8,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Hairline page frame
  ctx.strokeStyle = 'rgba(8, 51, 93, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 34, canvas.width - 64, canvas.height - 68);

  ctx.fillStyle = '#08335d';

  if (side === 'left') {
    // Heading: "Setting up"
    ctx.font = 'italic bold 44px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Setting up', 54, 100);

    // Gold ornament underline
    ctx.strokeStyle = '#f7b538';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(54, 118);
    ctx.lineTo(240, 118);
    ctx.stroke();

    // Miniature board setup diagram
    const bx = 66;
    const by = 152;
    const bw = 220;
    const bh = 160;
    ctx.strokeStyle = '#08335d';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);

    // Mini grid inside diagram
    const cols = 6;
    const rows = 4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = 'rgba(8, 51, 93, 0.14)';
          ctx.fillRect(bx + (c * bw) / cols, by + (r * bh) / rows, bw / cols, bh / rows);
        }
      }
    }

    // Gold token callouts on diagram
    const markers: [number, number][] = [[104, 192], [176, 232], [248, 272]];
    for (const [mx, my] of markers) {
      ctx.beginPath();
      ctx.arc(mx, my, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#f7b538';
      ctx.fill();
      ctx.strokeStyle = '#241608';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Numbered sidebar notes
    ctx.fillStyle = '#08335d';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('1. Place the board', 306, 184);
    ctx.fillText('2. Deal 3 cards', 306, 224);
    ctx.fillText('3. Roll for turn', 306, 264);

    // Editorial body copy lines
    ctx.fillStyle = 'rgba(8, 51, 93, 0.55)';
    for (let i = 0; i < 9; i++) {
      const w = i % 3 === 2 ? 290 : 380;
      ctx.fillRect(54, 356 + i * 24, w, 7);
    }

    // Page number
    ctx.fillStyle = '#08335d';
    ctx.font = '18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('— 4 —', canvas.width / 2, canvas.height - 46);
  } else {
    // Right page: "I. The Turn"
    ctx.font = 'italic bold 38px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('I. The Turn', 54, 98);

    ctx.strokeStyle = '#f7b538';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(54, 114);
    ctx.lineTo(220, 114);
    ctx.stroke();

    // Two-column rules layout
    ctx.fillStyle = 'rgba(8, 51, 93, 0.55)';
    for (let i = 0; i < 7; i++) {
      ctx.fillRect(54, 148 + i * 24, i === 6 ? 140 : 185, 7);
      ctx.fillRect(268, 148 + i * 24, i === 6 ? 120 : 185, 7);
    }

    // Illustrated die & card inset box
    ctx.strokeStyle = '#08335d';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(54, 344, 398, 196);

    // Gold diamond accent inside inset
    ctx.fillStyle = '#f7b538';
    ctx.beginPath();
    ctx.moveTo(154, 384);
    ctx.lineTo(194, 442);
    ctx.lineTo(154, 500);
    ctx.lineTo(114, 442);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#241608';
    ctx.stroke();

    // Sketch lines beside diamond
    ctx.fillStyle = 'rgba(8, 51, 93, 0.55)';
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(230, 386 + i * 24, 190 - (i % 2) * 28, 7);
    }

    ctx.fillStyle = '#08335d';
    ctx.font = '18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('— 5 —', canvas.width / 2, canvas.height - 46);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Creates a gently arched open book page geometry (side: -1 for left, +1 for right).
 */
function createArchedPageGeometry(width: number, height: number, side: -1 | 1): THREE.BufferGeometry {
  const geom = new THREE.PlaneGeometry(width, height, 18, 4);
  const pos = geom.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); // -width/2 .. +width/2
    // t = 0 at spine, 1 at outer page edge
    const t = side === -1 ? (width / 2 - x) / width : (x + width / 2) / width;
    const arch = Math.sin(t * Math.PI) * 0.16 + Math.pow(t, 0.7) * 0.04;
    pos.setZ(i, arch);
  }

  geom.computeVertexNormals();
  return geom;
}

/**
 * Open Rulebook with curved porcelain pages, Prussian navy cover,
 * gold bookmark ribbon, printed "Setting up" texture, and ink outlines.
 */
export function createOpenRulebook(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'OpenRulebook';

  const navyMat = createToonMaterial(PALETTE.navy);
  const pageBlockMat = createToonMaterial(PALETTE.creamWarm);
  const goldMat = createToonMaterial(PALETTE.gold);

  const pageW = 1.28;
  const pageH = 1.66;

  // Spine cylinder
  const spine = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, pageH + 0.14, 16, 1, false, 0, Math.PI),
    navyMat
  );
  spine.rotation.x = Math.PI / 2;
  spine.rotation.z = Math.PI;
  spine.position.y = -0.02;
  addInkOutline(spine, 0.022, PALETTE.ink);
  group.add(spine);

  // Left & Right navy covers
  const coverGeom = new THREE.BoxGeometry(pageW + 0.1, 0.06, pageH + 0.14);

  const leftCover = new THREE.Mesh(coverGeom, navyMat);
  leftCover.position.set(-(pageW / 2 + 0.04), 0.03, 0);
  leftCover.rotation.z = -0.09;
  addInkOutline(leftCover, 0.022, PALETTE.ink);
  group.add(leftCover);

  const rightCover = new THREE.Mesh(coverGeom.clone(), navyMat);
  rightCover.position.set(pageW / 2 + 0.04, 0.03, 0);
  rightCover.rotation.z = 0.09;
  addInkOutline(rightCover, 0.022, PALETTE.ink);
  group.add(rightCover);

  // Page blocks beneath top leaves
  const blockGeom = new THREE.BoxGeometry(pageW - 0.02, 0.14, pageH);

  const leftBlock = new THREE.Mesh(blockGeom, pageBlockMat);
  leftBlock.position.set(-(pageW / 2 + 0.01), 0.12, 0);
  leftBlock.rotation.z = -0.08;
  addInkOutline(leftBlock, 0.02, PALETTE.ink);
  group.add(leftBlock);

  const rightBlock = new THREE.Mesh(blockGeom.clone(), pageBlockMat);
  rightBlock.position.set(pageW / 2 + 0.01, 0.12, 0);
  rightBlock.rotation.z = 0.08;
  addInkOutline(rightBlock, 0.02, PALETTE.ink);
  group.add(rightBlock);

  // Curved printed top pages
  const leftPageGeom = createArchedPageGeometry(pageW, pageH, -1);
  const leftPageMat = createToonMaterial(0xffffff, {
    map: createRulebookPageTexture('left'),
    side: THREE.DoubleSide,
  });
  const leftPage = new THREE.Mesh(leftPageGeom, leftPageMat);
  leftPage.rotation.x = -Math.PI / 2;
  leftPage.position.set(-pageW / 2, 0.17, 0);
  group.add(leftPage);

  const rightPageGeom = createArchedPageGeometry(pageW, pageH, 1);
  const rightPageMat = createToonMaterial(0xffffff, {
    map: createRulebookPageTexture('right'),
    side: THREE.DoubleSide,
  });
  const rightPage = new THREE.Mesh(rightPageGeom, rightPageMat);
  rightPage.rotation.x = -Math.PI / 2;
  rightPage.position.set(pageW / 2, 0.17, 0);
  group.add(rightPage);

  // Flowing gold bookmark ribbon
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.19, -pageH * 0.44),
    new THREE.Vector3(0.02, 0.21, 0),
    new THREE.Vector3(0.08, 0.18, pageH * 0.48),
    new THREE.Vector3(0.16, 0.06, pageH * 0.64),
    new THREE.Vector3(0.22, -0.02, pageH * 0.78),
  ]);
  const ribbonGeom = new THREE.TubeGeometry(ribbonCurve, 24, 0.032, 6, false);
  ribbonGeom.scale(1.6, 0.32, 1);
  const ribbonMesh = new THREE.Mesh(ribbonGeom, goldMat);
  addInkOutline(ribbonMesh, 0.014, PALETTE.ink);
  group.add(ribbonMesh);

  enableShadows(group);
  return group;
}

/**
 * Stack of navy, cream, and gold wooden hexagonal & circular tokens plus a miniature die.
 */
export function createStackedTokens(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'StackedTokens';

  const navyMat = createToonMaterial(PALETTE.navyMid);
  const goldMat = createToonMaterial(PALETTE.gold);
  const creamMat = createToonMaterial(PALETTE.cream);

  const createToken = (
    radius: number,
    height: number,
    sides: number,
    mat: THREE.Material,
    inlayMat: THREE.Material
  ): THREE.Group => {
    const token = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, sides), mat);
    addInkOutline(disc, 0.022, PALETTE.ink);
    token.add(disc);

    const inlay = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, height + 0.016, sides),
      inlayMat
    );
    token.add(inlay);
    return token;
  };

  // Primary stack of hexagonal tokens (left-center)
  const hexStackSpec: Array<{ mat: THREE.Material; inlay: THREE.Material; rot: number; dx: number; dz: number }> = [
    { mat: navyMat, inlay: goldMat, rot: 0.1, dx: 0, dz: 0 },
    { mat: goldMat, inlay: navyMat, rot: 0.35, dx: 0.02, dz: -0.02 },
    { mat: navyMat, inlay: goldMat, rot: 0.18, dx: -0.02, dz: 0.01 },
    { mat: creamMat, inlay: goldMat, rot: 0.48, dx: 0.01, dz: 0.02 },
    { mat: goldMat, inlay: creamMat, rot: 0.05, dx: -0.01, dz: -0.01 },
  ];

  hexStackSpec.forEach((spec, idx) => {
    const token = createToken(0.54, 0.15, 6, spec.mat, spec.inlay);
    token.position.set(-0.34 + spec.dx, 0.08 + idx * 0.162, -0.08 + spec.dz);
    token.rotation.y = spec.rot;
    group.add(token);
  });

  // Secondary stack of circular coins (right-back)
  const roundStackSpec: Array<{ mat: THREE.Material; inlay: THREE.Material }> = [
    { mat: goldMat, inlay: navyMat },
    { mat: navyMat, inlay: goldMat },
    { mat: goldMat, inlay: creamMat },
  ];

  roundStackSpec.forEach((spec, idx) => {
    const coin = createToken(0.42, 0.13, 24, spec.mat, spec.inlay);
    coin.position.set(0.52, 0.07 + idx * 0.142, -0.26);
    group.add(coin);
  });

  // Leaning gold token propped against the main stack
  const leaning = createToken(0.42, 0.12, 24, goldMat, navyMat);
  leaning.position.set(0.18, 0.36, 0.38);
  leaning.rotation.set(0.48, -0.5, 0.72);
  group.add(leaning);

  // Miniature ivory/gold die resting in the foreground
  const miniDie = createSixSidedDie();
  miniDie.scale.setScalar(0.46);
  miniDie.position.set(0.68, 0.28, 0.44);
  miniDie.rotation.set(0, 0.58, 0);
  group.add(miniDie);

  enableShadows(group);
  return group;
}
