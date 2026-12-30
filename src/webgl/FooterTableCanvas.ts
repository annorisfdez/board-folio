const BG_NAVY = '#08335d';
const TABLE_IMAGE_URL = './assets/footer-table.jpg';
const LOGICAL_SIZE = 900;

interface RGB {
  r: number;
  g: number;
  b: number;
}

function lerpChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function sampleGoldRamp(t: number): RGB {
  // 3-stop burnished gold-leaf palette:
  // deep antique bronze (#8f580e) -> burnished gold (#f7b538) -> liquid gold highlight (#ffe699)
  if (t < 0.48) {
    const u = t / 0.48;
    return {
      r: lerpChannel(143, 247, u),
      g: lerpChannel(88, 181, u),
      b: lerpChannel(14, 56, u),
    };
  }
  const u = (t - 0.48) / 0.52;
  return {
    r: lerpChannel(247, 255, u),
    g: lerpChannel(181, 230, u),
    b: lerpChannel(56, 153, u),
  };
}

/**
 * Builds the unlit base canvas (softly vignetted into #08335d so there are zero square edges)
 * and the remapped gilded gold-leaf engraving canvas from the loaded copperplate artwork.
 */
function buildEngravingLayers(
  img: HTMLImageElement,
  baseCtx: CanvasRenderingContext2D,
  goldCtx: CanvasRenderingContext2D,
  size: number
): void {
  // 1. Draw raw copperplate image into baseCanvas
  baseCtx.clearRect(0, 0, size, size);
  baseCtx.drawImage(img, 0, 0, size, size);

  // Read pixel data before applying the radial vignette so we can accurately remap lines to gold
  const srcData = baseCtx.getImageData(0, 0, size, size);
  const pixels = srcData.data;

  // Measure background luminance from the top-left corner of the copperplate image
  const sampleIdx = (6 * size + 6) * 4;
  const bgLum =
    (0.299 * pixels[sampleIdx] +
      0.587 * pixels[sampleIdx + 1] +
      0.114 * pixels[sampleIdx + 2]) /
    255;

  const goldImgData = goldCtx.createImageData(size, size);
  const out = goldImgData.data;

  const lumFloor = bgLum + 0.035;
  const lumSpan = Math.max(0.2, 0.88 - lumFloor);

  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];

    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const rawT = (lum - lumFloor) / lumSpan;

    if (rawT <= 0.015) {
      out[i] = 8;
      out[i + 1] = 51;
      out[i + 2] = 93;
      out[i + 3] = 0;
      continue;
    }

    const t = Math.min(1, Math.max(0, rawT));
    const gold = sampleGoldRamp(Math.pow(t, 0.88));
    // Smooth alpha ramp so fine copperplate cross-hatching melts cleanly into #08335d
    const alpha = Math.min(255, Math.round(Math.pow(t, 0.58) * 255));

    out[i] = gold.r;
    out[i + 1] = gold.g;
    out[i + 2] = gold.b;
    out[i + 3] = alpha;
  }

  goldCtx.clearRect(0, 0, size, size);
  goldCtx.putImageData(goldImgData, 0, 0);

  // Softly vignette both baseCanvas and goldCanvas edges into #08335d / transparent
  const half = size / 2;
  const vignette = baseCtx.createRadialGradient(half, half, half * 0.68, half, half, half * 0.99);
  vignette.addColorStop(0, 'rgba(8, 51, 93, 0)');
  vignette.addColorStop(0.76, 'rgba(8, 51, 93, 0.25)');
  vignette.addColorStop(1, 'rgba(8, 51, 93, 1)');

  baseCtx.save();
  baseCtx.fillStyle = vignette;
  baseCtx.fillRect(0, 0, size, size);
  baseCtx.restore();

  // Also fade gold layer smoothly at the outer perimeter
  const goldVignette = goldCtx.createRadialGradient(half, half, half * 0.72, half, half, half * 0.98);
  goldVignette.addColorStop(0, 'rgba(0, 0, 0, 1)');
  goldVignette.addColorStop(1, 'rgba(0, 0, 0, 0)');

  goldCtx.save();
  goldCtx.globalCompositeOperation = 'destination-in';
  goldCtx.fillStyle = goldVignette;
  goldCtx.fillRect(0, 0, size, size);
  goldCtx.restore();
}

/**
 * Mounts the High-DPI copperplate engraving tabletop canvas backed by `./assets/footer-table.jpg`.
 * Moving the pointer sweeps a painterly brushstroke mask that gilds the engraved chess pieces,
 * cards, dice, chairs, and wood grain in luminous burnished gold leaf (#f7b538 / #ffe699).
 */
export function mountFooterTable(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return () => {};
  }

  // Offscreen canvases for base engraving, remapped gold-leaf engraving, and brushstroke mask
  const baseCanvas = document.createElement('canvas');
  baseCanvas.width = LOGICAL_SIZE;
  baseCanvas.height = LOGICAL_SIZE;
  const baseCtx = baseCanvas.getContext('2d', { willReadFrequently: true })!;

  const goldCanvas = document.createElement('canvas');
  goldCanvas.width = LOGICAL_SIZE;
  goldCanvas.height = LOGICAL_SIZE;
  const goldCtx = goldCanvas.getContext('2d')!;

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = LOGICAL_SIZE;
  maskCanvas.height = LOGICAL_SIZE;
  const maskCtx = maskCanvas.getContext('2d')!;

  const goldMaskedCanvas = document.createElement('canvas');
  goldMaskedCanvas.width = LOGICAL_SIZE;
  goldMaskedCanvas.height = LOGICAL_SIZE;
  const goldMaskedCtx = goldMaskedCanvas.getContext('2d')!;

  let imageReady = false;
  let disposed = false;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    if (disposed) return;
    buildEngravingLayers(img, baseCtx, goldCtx, LOGICAL_SIZE);
    imageReady = true;
  };
  img.src = TABLE_IMAGE_URL;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cssSize = Math.max(240, Math.round(rect.width || rect.height || 800));
    canvas.width = Math.round(cssSize * dpr);
    canvas.height = Math.round(cssSize * dpr);
  };

  resize();
  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(canvas);
  window.addEventListener('resize', resize);

  /**
   * Paints a soft, organic multi-bristle painterly brushstroke dab onto the reveal mask.
   */
  const stampBrush = (x: number, y: number, radius: number, angle: number, strength = 0.72) => {
    maskCtx.save();
    maskCtx.translate(x, y);
    maskCtx.rotate(angle);

    // Core soft elliptical brushstroke
    const grad = maskCtx.createRadialGradient(0, 0, radius * 0.12, 0, 0, radius);
    grad.addColorStop(0, `rgba(255, 230, 153, ${strength})`);
    grad.addColorStop(0.55, `rgba(247, 181, 56, ${strength * 0.78})`);
    grad.addColorStop(1, 'rgba(247, 181, 56, 0)');

    maskCtx.scale(1.38, 0.76);
    maskCtx.fillStyle = grad;
    maskCtx.beginPath();
    maskCtx.arc(0, 0, radius, 0, Math.PI * 2);
    maskCtx.fill();

    // Bristle streaks for painterly gold-leaf texture
    for (let i = -2; i <= 2; i++) {
      const oy = i * (radius * 0.18);
      const rSub = radius * (0.44 - Math.abs(i) * 0.06);
      const bGrad = maskCtx.createRadialGradient(0, oy, 1, 0, oy, rSub);
      bGrad.addColorStop(0, `rgba(255, 240, 190, ${strength * 0.45})`);
      bGrad.addColorStop(1, 'rgba(247, 181, 56, 0)');
      maskCtx.fillStyle = bGrad;
      maskCtx.beginPath();
      maskCtx.arc(i * 4, oy, rSub, 0, Math.PI * 2);
      maskCtx.fill();
    }

    maskCtx.restore();
  };

  let lastPointerX: number | null = null;
  let lastPointerY: number | null = null;
  let lastInteractTime = -10;

  const toLogicalCoords = (e: PointerEvent): { x: number; y: number } => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = LOGICAL_SIZE / Math.max(1, rect.width);
    const scaleY = LOGICAL_SIZE / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const onPointerMove = (e: PointerEvent) => {
    const { x, y } = toLogicalCoords(e);
    lastInteractTime = performance.now() / 1000;

    if (lastPointerX !== null && lastPointerY !== null) {
      const dx = x - lastPointerX;
      const dy = y - lastPointerY;
      const dist = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      const steps = Math.max(1, Math.ceil(dist / 14));

      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const px = lastPointerX + dx * t;
        const py = lastPointerY + dy * t;
        stampBrush(px, py, 82, angle, 0.58);
      }
    } else {
      stampBrush(x, y, 86, 0, 0.68);
    }

    lastPointerX = x;
    lastPointerY = y;
  };

  const onPointerLeave = () => {
    lastPointerX = null;
    lastPointerY = null;
  };

  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerleave', onPointerLeave);

  let rafId = 0;
  let elapsed = 0;
  let lastTime = performance.now();
  let prevAmbientX = LOGICAL_SIZE / 2;
  let prevAmbientY = LOGICAL_SIZE / 2;

  const animate = (now: number) => {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    elapsed += dt;

    const w = canvas.width;
    const h = canvas.height;

    ctx.save();
    ctx.fillStyle = BG_NAVY;
    ctx.fillRect(0, 0, w, h);

    if (!imageReady) {
      ctx.restore();
      return;
    }

    // Gentle fade of the brushstroke trail mask (~4s linger)
    maskCtx.save();
    maskCtx.globalCompositeOperation = 'destination-out';
    maskCtx.fillStyle = `rgba(0, 0, 0, ${Math.min(0.08, dt * 0.42)})`;
    maskCtx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
    maskCtx.restore();

    // Gentle ambient sweeping gold brush across the table when idle
    const secondsSinceInteract = now / 1000 - lastInteractTime;
    if (secondsSinceInteract > 2.4) {
      const a = elapsed * 0.55;
      const ax = LOGICAL_SIZE / 2 + Math.sin(a) * 210 + Math.cos(a * 0.5) * 52;
      const ay = LOGICAL_SIZE / 2 + Math.sin(a * 2) * 140;
      const angle = Math.atan2(ay - prevAmbientY, ax - prevAmbientX);
      stampBrush(ax, ay, 86, angle, 0.28);
      prevAmbientX = ax;
      prevAmbientY = ay;
    }

    // Composite the burnished gold-leaf engraving through the painterly brushstroke mask
    goldMaskedCtx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
    goldMaskedCtx.globalCompositeOperation = 'source-over';
    goldMaskedCtx.drawImage(maskCanvas, 0, 0);
    goldMaskedCtx.globalCompositeOperation = 'source-in';
    goldMaskedCtx.drawImage(goldCanvas, 0, 0);

    // 1. Base unlit copperplate engraving (softly vignetted into #08335d)
    ctx.drawImage(baseCanvas, 0, 0, w, h);

    // 2. Revealed burnished gold-leaf engraving
    ctx.drawImage(goldMaskedCanvas, 0, 0, w, h);

    // 3. Subtle luminous liquid-gold bloom on freshly painted highlights
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.28;
    ctx.drawImage(goldMaskedCanvas, 0, 0, w, h);

    ctx.restore();
  };

  rafId = requestAnimationFrame(animate);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('resize', resize);
    resizeObserver?.disconnect();
  };
}
