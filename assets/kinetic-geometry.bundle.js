/*!
 * Minimalist Kinetic Geometry — Zero-Dependency Single-File Bundle
 * Exposes Web Components <dual-lattice-bg> and <harmonic-witness-field>
 * plus window.KineticGeometry = { mountDualLattice, mountWitnessField, computeDualLatticeFrame, computeWitnessFieldFrame }
 */
(function (globalScope) {
  'use strict';

/**
 * Pure deterministic math core for minimalist kinetic geometry.
 * Zero DOM dependencies; safe to unit-test or replay deterministically.
 */

const TAU = Math.PI * 2;
const PHI_CONJUGATE = 0.6180339887498949;
const SQRT2 = Math.SQRT2;

/**
 * Clamp numeric value to [min, max].
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Cubic smoothstep interpolation over [edge0, edge1].
 * @param {number} edge0
 * @param {number} edge1
 * @param {number} x
 * @returns {number}
 */
function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Deterministic low-discrepancy 2D coordinate in [0.18, 0.82]^2 for a cycle index.
 * Uses the 2D R-sequence (plastic constant) so consecutive witnesses spread evenly.
 * @param {number} index
 * @returns {{ u: number, v: number }}
 */
function deterministicCandidateUV(index) {
  const g = 1.324717957244746;
  const a1 = 1 / g;
  const a2 = 1 / (g * g);
  const rawU = (0.5 + a1 * (index + 1)) % 1;
  const rawV = (0.5 + a2 * (index + 1)) % 1;
  return {
    u: 0.18 + rawU * 0.64,
    v: 0.18 + rawV * 0.64,
  };
}

/**
 * Compute pure frame parameters for the Dual-Lattice Moire motif.
 * @param {number} tSec - Elapsed time in seconds.
 * @param {object} config
 * @param {number} [config.periodSec=32] - Primary oscillation period in seconds.
 * @param {number} [config.density=0.5] - Visual density in [0.2, 1.0].
 * @param {number} [config.maxAngleDeg=2.6] - Peak relative rotation in degrees.
 * @param {number} [config.baseAngleDeg=0.9] - Small resting offset so static frames show subtle moire.
 * @param {number} [config.driftPx=10] - Irrational-ratio phase translation amplitude in CSS px.
 * @returns {{
 *   spacingPx: number,
 *   angleRad: number,
 *   driftX: number,
 *   driftY: number,
 *   lineWidthPx: number,
 *   dotRadiusPx: number,
 *   layerOpacity: number
 * }}
 */
function computeDualLatticeFrame(tSec, config = {}) {
  const periodSec = Math.max(8, Number(config.periodSec) || 32);
  const density = clamp(Number(config.density ?? 0.5), 0.2, 1.0);
  const maxAngleDeg = clamp(Number(config.maxAngleDeg ?? 2.6), 0.4, 8.0);
  const baseAngleDeg = Number(config.baseAngleDeg ?? 0.9);
  const driftPx = clamp(Number(config.driftPx ?? 10), 0, 32);

  const phase = (tSec / periodSec) * TAU;
  const angleDeg = baseAngleDeg + maxAngleDeg * Math.sin(phase);
  const angleRad = (angleDeg * Math.PI) / 180;

  // Irrational frequency ratios prevent perceptual loop resets.
  const driftX = driftPx * Math.sin(phase * SQRT2 * 0.5);
  const driftY = driftPx * Math.cos(phase * PHI_CONJUGATE * 0.5);

  // Higher density -> tighter spacing, finer dots.
  const spacingPx = 38 - density * 18; // 34.4px at 0.2 -> 20px at 1.0
  const lineWidthPx = 0.65 + (1 - density) * 0.25;
  const dotRadiusPx = 0.85 + density * 0.45;
  const layerOpacity = 0.35 + density * 0.45;

  return {
    spacingPx,
    angleRad,
    driftX,
    driftY,
    lineWidthPx,
    dotRadiusPx,
    layerOpacity,
  };
}

/**
 * Compute pure lattice state for the Harmonic Witness Field (exists x in X : P(x)).
 * @param {number} tSec - Elapsed time in seconds.
 * @param {number} width - Canvas CSS width.
 * @param {number} height - Canvas CSS height.
 * @param {object} config
 * @param {number} [config.periodSec=24] - Travelling wave cycle period in seconds.
 * @param {number} [config.witnessCycleSec=11] - Duration of one search->lock->release witness cycle.
 * @param {number} [config.density=0.55] - Lattice density in [0.2, 1.0].
 * @param {{ x: number, y: number, active: boolean } | null} [pointer=null] - Optional normalized pointer in [0, 1]^2.
 * @returns {{
 *   spacingPx: number,
 *   nodes: Array<{ x: number, y: number, energy: number, radius: number, isWitness: boolean, distanceToWitness: number }>,
 *   witness: { x: number, y: number, lockStrength: number, scanProgress: number, ringRadius: number } | null
 * }}
 */
function computeWitnessFieldFrame(tSec, width, height, config = {}, pointer = null) {
  const periodSec = Math.max(6, Number(config.periodSec) || 24);
  const witnessCycleSec = Math.max(4, Number(config.witnessCycleSec) || 11);
  const density = clamp(Number(config.density ?? 0.55), 0.2, 1.0);

  const spacingPx = Math.round(46 - density * 22); // 42px -> 24px
  const cols = Math.max(3, Math.floor((width - spacingPx) / spacingPx));
  const rows = Math.max(3, Math.floor((height - spacingPx) / spacingPx));

  const offsetX = (width - (cols - 1) * spacingPx) * 0.5;
  const offsetY = (height - (rows - 1) * spacingPx) * 0.5;

  // Determine witness target coordinates (either pointer-guided or deterministic cycle).
  const cycleIndex = Math.floor(tSec / witnessCycleSec);
  const cycleU = ((tSec % witnessCycleSec) + witnessCycleSec) % witnessCycleSec / witnessCycleSec;

  let targetCol;
  let targetRow;
  let lockStrength;
  let scanProgress;

  if (pointer && pointer.active) {
    targetCol = clamp(Math.round((pointer.x * width - offsetX) / spacingPx), 0, cols - 1);
    targetRow = clamp(Math.round((pointer.y * height - offsetY) / spacingPx), 0, rows - 1);
    lockStrength = 0.92;
    scanProgress = 1.0;
  } else {
    const uv = deterministicCandidateUV(cycleIndex);
    targetCol = clamp(Math.round(uv.u * (cols - 1)), 1, Math.max(1, cols - 2));
    targetRow = clamp(Math.round(uv.v * (rows - 1)), 1, Math.max(1, rows - 2));

    // Smooth search -> lock -> decay envelope.
    const attack = smoothstep(0.06, 0.28, cycleU);
    const release = 1 - smoothstep(0.70, 0.94, cycleU);
    lockStrength = attack * release;
    scanProgress = smoothstep(0.0, 0.30, cycleU);
  }

  const witnessX = offsetX + targetCol * spacingPx;
  const witnessY = offsetY + targetRow * spacingPx;

  const phase = (tSec / periodSec) * TAU;
  const nodes = [];
  const influenceRadius = spacingPx * 3.8;

  for (let r = 0; r < rows; r++) {
    const ny = rows > 1 ? r / (rows - 1) : 0.5;
    const y = offsetY + r * spacingPx;
    for (let c = 0; c < cols; c++) {
      const nx = cols > 1 ? c / (cols - 1) : 0.5;
      const x = offsetX + c * spacingPx;

      // Two incommensurate travelling waves create calm, non-repetitive breathing.
      const w1 = Math.sin(nx * 4.4 - phase + ny * 2.2);
      const w2 = Math.cos(nx * 2.1 + ny * 3.8 + phase * SQRT2 * 0.5);
      const wave = 0.5 + 0.25 * (w1 + w2);

      const dx = x - witnessX;
      const dy = y - witnessY;
      const dist = Math.hypot(dx, dy);
      const localBoost = Math.max(0, 1 - dist / influenceRadius) * lockStrength;

      const isWitness = c === targetCol && r === targetRow;
      const energy = clamp(0.22 + wave * 0.55 + localBoost * 0.38, 0, 1);
      const radius = 1.05 + energy * 1.15 + (isWitness ? lockStrength * 1.2 : 0);

      nodes.push({
        x,
        y,
        energy,
        radius,
        isWitness,
        distanceToWitness: dist,
      });
    }
  }

  // Contracting search ring during acquisition, then steady verification halo.
  const ringRadius = spacingPx * (0.42 + (1 - scanProgress) * 1.45);

  return {
    spacingPx,
    nodes,
    witness: {
      x: witnessX,
      y: witnessY,
      lockStrength,
      scanProgress,
      ringRadius,
    },
  };
}

/**
 * <dual-lattice-bg> Web Component & imperative mount helper.
 * Imperative Canvas 2D shell backed by pure geometry-core.js math.
 */


function resolveDualLatticeColors(el) {
  const styles = getComputedStyle(el);
  const ink = styles.getPropertyValue('--kinetic-ink').trim() || styles.color || '#18181b';
  const accent = styles.getPropertyValue('--kinetic-accent').trim() || ink;
  return { ink, accent };
}

function drawSquareLayer(ctx, halfW, halfH, spacing, lineWidth, dotRadius, showDots) {
  const cols = Math.ceil(halfW / spacing) + 2;
  const rows = Math.ceil(halfH / spacing) + 2;
  const maxX = cols * spacing;
  const maxY = rows * spacing;

  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  for (let c = -cols; c <= cols; c++) {
    const x = c * spacing;
    ctx.moveTo(x, -maxY);
    ctx.lineTo(x, maxY);
  }
  for (let r = -rows; r <= rows; r++) {
    const y = r * spacing;
    ctx.moveTo(-maxX, y);
    ctx.lineTo(maxX, y);
  }
  ctx.stroke();

  if (showDots) {
    ctx.beginPath();
    for (let r = -rows; r <= rows; r++) {
      const y = r * spacing;
      for (let c = -cols; c <= cols; c++) {
        const x = c * spacing;
        ctx.moveTo(x + dotRadius, y);
        ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }
}

function drawHexLayer(ctx, halfW, halfH, spacing, lineWidth, dotRadius, showDots) {
  const dy = spacing * Math.sin(Math.PI / 3);
  const cols = Math.ceil(halfW / spacing) + 3;
  const rows = Math.ceil(halfH / dy) + 3;

  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  // Horizontal lines
  for (let r = -rows; r <= rows; r++) {
    const y = r * dy;
    ctx.moveTo(-cols * spacing, y);
    ctx.lineTo(cols * spacing, y);
  }
  // +60 and -60 degree lines
  const spanY = rows * dy;
  const dxSlope = spanY / Math.tan(Math.PI / 3);
  for (let c = -cols * 2; c <= cols * 2; c++) {
    const x0 = c * spacing;
    ctx.moveTo(x0 - dxSlope, -spanY);
    ctx.lineTo(x0 + dxSlope, spanY);
    ctx.moveTo(x0 + dxSlope, -spanY);
    ctx.lineTo(x0 - dxSlope, spanY);
  }
  ctx.stroke();

  if (showDots) {
    ctx.beginPath();
    for (let r = -rows; r <= rows; r++) {
      const y = r * dy;
      const rowShift = (Math.abs(r) % 2) * (spacing * 0.5);
      for (let c = -cols; c <= cols; c++) {
        const x = c * spacing + rowShift;
        ctx.moveTo(x + dotRadius, y);
        ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }
}

function applySoftFadeMask(ctx, width, height, mode) {
  if (mode === 'none') return;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';

  if (mode === 'band') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0.0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.24, 'rgba(0,0,0,1)');
    grad.addColorStop(0.76, 'rgba(0,0,0,1)');
    grad.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else {
    const cx = width * 0.5;
    const cy = height * 0.5;
    const maxR = Math.hypot(cx, cy);
    const grad = ctx.createRadialGradient(cx, cy, maxR * 0.15, cx, cy, maxR * 0.96);
    grad.addColorStop(0.0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.68, 'rgba(0,0,0,0.82)');
    grad.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

/**
 * Imperatively mount Dual-Lattice animation into any container element.
 * @param {HTMLElement} container
 * @param {object} [options]
 * @returns {{ destroy: () => void, setOptions: (next: object) => void }}
 */
function mountDualLattice(container, options = {}) {
  const state = {
    periodSec: Number(options.periodSec ?? 32),
    density: Number(options.density ?? 0.5),
    maxAngleDeg: Number(options.maxAngleDeg ?? 2.6),
    baseAngleDeg: Number(options.baseAngleDeg ?? 0.9),
    driftPx: Number(options.driftPx ?? 10),
    grid: options.grid === 'hex' ? 'hex' : 'square',
    opacity: clamp(Number(options.opacity ?? 0.14), 0.02, 0.6),
    fade: options.fade ?? 'radial', // 'radial' | 'band' | 'none'
    showDots: options.showDots !== false,
    staticPhaseSec: Number(options.staticPhaseSec ?? 5.5),
  };

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let isVisible = true;
  let startTimeMs = null;

  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    render(motionQuery.matches ? state.staticPhaseSec : (startTimeMs ? (performance.now() - startTimeMs) / 1000 : 0));
  }

  function render(tSec) {
    if (!ctx || width <= 0 || height <= 0) return;
    const frame = computeDualLatticeFrame(tSec, state);
    const { ink, accent } = resolveDualLatticeColors(container);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    // Oversize slightly so rotated layer never reveals corners.
    const diagHalf = Math.hypot(cx, cy) + frame.spacingPx * 2;
    const drawLayer = state.grid === 'hex' ? drawHexLayer : drawSquareLayer;

    // Layer 1: Stationary reference lattice
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = state.opacity * frame.layerOpacity;
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    drawLayer(ctx, diagHalf, diagHalf, frame.spacingPx, frame.lineWidthPx, frame.dotRadiusPx, state.showDots);
    ctx.restore();

    // Layer 2: Slowly rotating & phase-drifting twin lattice
    ctx.save();
    ctx.translate(cx + frame.driftX, cy + frame.driftY);
    ctx.rotate(frame.angleRad);
    ctx.globalAlpha = state.opacity * frame.layerOpacity * 0.92;
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    drawLayer(ctx, diagHalf, diagHalf, frame.spacingPx, frame.lineWidthPx, frame.dotRadiusPx, state.showDots);
    ctx.restore();

    applySoftFadeMask(ctx, width, height, state.fade);
  }

  function tick(nowMs) {
    if (!isVisible || document.hidden || motionQuery.matches) {
      rafId = null;
      return;
    }
    if (startTimeMs === null) startTimeMs = nowMs;
    render((nowMs - startTimeMs) / 1000);
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (motionQuery.matches) {
      render(state.staticPhaseSec);
      return;
    }
    if (rafId === null && isVisible && !document.hidden) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  const ro = new ResizeObserver(resize);
  ro.observe(container);

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries.some((e) => e.isIntersecting);
      if (isVisible) start();
      else stop();
    },
    { threshold: 0.01 }
  );
  io.observe(container);

  const onVisibilityChange = () => {
    if (document.hidden) stop();
    else start();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const onMotionChange = () => {
    if (motionQuery.matches) {
      stop();
      render(state.staticPhaseSec);
    } else {
      start();
    }
  };
  motionQuery.addEventListener?.('change', onMotionChange);

  resize();
  start();

  return {
    setOptions(next) {
      Object.assign(state, next);
      render(motionQuery.matches ? state.staticPhaseSec : (startTimeMs ? (performance.now() - startTimeMs) / 1000 : 0));
    },
    destroy() {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener?.('change', onMotionChange);
      canvas.remove();
    },
  };
}

class DualLatticeBgElement extends HTMLElement {
  static get observedAttributes() {
    return ['period', 'density', 'angle', 'grid', 'opacity', 'fade', 'dots'];
  }

  connectedCallback() {
    if (!this.style.display) this.style.display = 'block';
    this._instance = mountDualLattice(this, this._readAttrs());
  }

  attributeChangedCallback() {
    if (this._instance) {
      this._instance.setOptions(this._readAttrs());
    }
  }

  disconnectedCallback() {
    this._instance?.destroy();
    this._instance = null;
  }

  _readAttrs() {
    return {
      periodSec: this.hasAttribute('period') ? Number(this.getAttribute('period')) : 32,
      density: this.hasAttribute('density') ? Number(this.getAttribute('density')) : 0.5,
      maxAngleDeg: this.hasAttribute('angle') ? Number(this.getAttribute('angle')) : 2.6,
      grid: this.getAttribute('grid') === 'hex' ? 'hex' : 'square',
      opacity: this.hasAttribute('opacity') ? Number(this.getAttribute('opacity')) : 0.14,
      fade: this.getAttribute('fade') || 'radial',
      showDots: this.getAttribute('dots') !== 'false',
    };
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('dual-lattice-bg')) {
  customElements.define('dual-lattice-bg', DualLatticeBgElement);
}

/**
 * <harmonic-witness-field> Web Component & imperative mount helper.
 * Visualizes existential search (exists x in X : P(x)) as a calm breathing lattice
 * with periodic witness acquisition and verification lock.
 */


function resolveWitnessFieldColors(el) {
  const styles = getComputedStyle(el);
  const ink = styles.getPropertyValue('--kinetic-ink').trim() || styles.color || '#18181b';
  const witness = styles.getPropertyValue('--kinetic-witness').trim()
    || styles.getPropertyValue('--kinetic-accent').trim()
    || ink;
  return { ink, witness };
}

function applyRadialFade(ctx, width, height, fadeMode) {
  if (fadeMode === 'none') return;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  const cx = width * 0.5;
  const cy = height * 0.5;
  const maxR = Math.hypot(cx, cy);
  const grad = ctx.createRadialGradient(cx, cy, maxR * 0.22, cx, cy, maxR * 0.98);
  grad.addColorStop(0.0, 'rgba(0,0,0,1)');
  grad.addColorStop(0.75, 'rgba(0,0,0,0.88)');
  grad.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

/**
 * Imperatively mount Harmonic Witness Field into any container element.
 * @param {HTMLElement} container
 * @param {object} [options]
 * @returns {{ destroy: () => void, setOptions: (next: object) => void }}
 */
function mountWitnessField(container, options = {}) {
  const state = {
    periodSec: Number(options.periodSec ?? 24),
    witnessCycleSec: Number(options.witnessCycleSec ?? 11),
    density: Number(options.density ?? 0.55),
    opacity: clamp(Number(options.opacity ?? 0.24), 0.04, 0.85),
    fade: options.fade ?? 'radial',
    interactive: options.interactive !== false,
    showCrosshair: options.showCrosshair !== false,
    staticPhaseSec: Number(options.staticPhaseSec ?? 4.8), // Mid-lock frame for reduced motion
  };

  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = state.interactive ? 'auto' : 'none';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let isVisible = true;
  let startTimeMs = null;
  const pointer = { x: 0.5, y: 0.5, active: false };

  function resize() {
    const rect = container.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    render(motionQuery.matches ? state.staticPhaseSec : (startTimeMs ? (performance.now() - startTimeMs) / 1000 : 0));
  }

  function render(tSec) {
    if (!ctx || width <= 0 || height <= 0) return;
    const frame = computeWitnessFieldFrame(
      tSec,
      width,
      height,
      state,
      state.interactive ? pointer : null
    );
    const { ink, witness } = resolveWitnessFieldColors(container);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // 1. Subtle lattice guide lines linking neighbor nodes
    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.6;
    ctx.globalAlpha = state.opacity * 0.24;
    ctx.beginPath();
    const xs = new Set();
    const ys = new Set();
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const node of frame.nodes) {
      xs.add(node.x);
      ys.add(node.y);
      if (node.x < minX) minX = node.x;
      if (node.x > maxX) maxX = node.x;
      if (node.y < minY) minY = node.y;
      if (node.y > maxY) maxY = node.y;
    }
    for (const x of xs) {
      ctx.moveTo(x, minY);
      ctx.lineTo(x, maxY);
    }
    for (const y of ys) {
      ctx.moveTo(minX, y);
      ctx.lineTo(maxX, y);
    }
    ctx.stroke();
    ctx.restore();

    // 2. Candidate nodes modulated by travelling harmonic wave
    ctx.save();
    for (const node of frame.nodes) {
      ctx.fillStyle = node.isWitness && frame.witness.lockStrength > 0.15 ? witness : ink;
      ctx.globalAlpha = node.isWitness
        ? clamp(state.opacity * (0.7 + frame.witness.lockStrength * 2.1), 0.12, 0.92)
        : clamp(state.opacity * (0.25 + node.energy * 0.95), 0.03, 0.72);
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Witness verification halo & optional local coordinate crosshair
    if (frame.witness && frame.witness.lockStrength > 0.02) {
      const { x, y, lockStrength, ringRadius } = frame.witness;
      ctx.save();
      ctx.strokeStyle = witness;

      // Primary acquisition / lock ring
      ctx.lineWidth = 1.0;
      ctx.globalAlpha = clamp(state.opacity * 2.1 * lockStrength, 0.04, 0.78);
      ctx.beginPath();
      ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary outer harmonic echo
      ctx.lineWidth = 0.7;
      ctx.globalAlpha = clamp(state.opacity * 0.95 * lockStrength, 0.02, 0.38);
      ctx.beginPath();
      ctx.arc(x, y, ringRadius + frame.spacingPx * 0.42, 0, Math.PI * 2);
      ctx.stroke();

      // Hairline local crosshair (1.2 grid units)
      if (state.showCrosshair) {
        const arm = frame.spacingPx * 1.15 * lockStrength;
        ctx.lineWidth = 0.75;
        ctx.globalAlpha = clamp(state.opacity * 1.3 * lockStrength, 0.03, 0.5);
        ctx.beginPath();
        ctx.moveTo(x - arm, y);
        ctx.lineTo(x + arm, y);
        ctx.moveTo(x, y - arm);
        ctx.lineTo(x, y + arm);
        ctx.stroke();
      }
      ctx.restore();
    }

    applyRadialFade(ctx, width, height, state.fade);
  }

  function tick(nowMs) {
    if (!isVisible || document.hidden || motionQuery.matches) {
      rafId = null;
      return;
    }
    if (startTimeMs === null) startTimeMs = nowMs;
    render((nowMs - startTimeMs) / 1000);
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (motionQuery.matches) {
      render(state.staticPhaseSec);
      return;
    }
    if (rafId === null && isVisible && !document.hidden) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function onPointerMove(e) {
    if (!state.interactive) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    pointer.x = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    pointer.y = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    pointer.active = true;
    if (motionQuery.matches) render(state.staticPhaseSec);
  }

  function onPointerLeave() {
    pointer.active = false;
    if (motionQuery.matches) render(state.staticPhaseSec);
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', onPointerLeave);

  const ro = new ResizeObserver(resize);
  ro.observe(container);

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries.some((e) => e.isIntersecting);
      if (isVisible) start();
      else stop();
    },
    { threshold: 0.01 }
  );
  io.observe(container);

  const onVisibilityChange = () => {
    if (document.hidden) stop();
    else start();
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const onMotionChange = () => {
    if (motionQuery.matches) {
      stop();
      render(state.staticPhaseSec);
    } else {
      start();
    }
  };
  motionQuery.addEventListener?.('change', onMotionChange);

  resize();
  start();

  return {
    setOptions(next) {
      Object.assign(state, next);
      canvas.style.pointerEvents = state.interactive ? 'auto' : 'none';
      render(motionQuery.matches ? state.staticPhaseSec : (startTimeMs ? (performance.now() - startTimeMs) / 1000 : 0));
    },
    destroy() {
      stop();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener?.('change', onMotionChange);
      canvas.remove();
    },
  };
}

class HarmonicWitnessFieldElement extends HTMLElement {
  static get observedAttributes() {
    return ['period', 'witness-cycle', 'density', 'opacity', 'fade', 'interactive', 'crosshair'];
  }

  connectedCallback() {
    if (!this.style.display) this.style.display = 'block';
    this._instance = mountWitnessField(this, this._readAttrs());
  }

  attributeChangedCallback() {
    if (this._instance) {
      this._instance.setOptions(this._readAttrs());
    }
  }

  disconnectedCallback() {
    this._instance?.destroy();
    this._instance = null;
  }

  _readAttrs() {
    return {
      periodSec: this.hasAttribute('period') ? Number(this.getAttribute('period')) : 24,
      witnessCycleSec: this.hasAttribute('witness-cycle') ? Number(this.getAttribute('witness-cycle')) : 11,
      density: this.hasAttribute('density') ? Number(this.getAttribute('density')) : 0.55,
      opacity: this.hasAttribute('opacity') ? Number(this.getAttribute('opacity')) : 0.24,
      fade: this.getAttribute('fade') || 'radial',
      interactive: this.getAttribute('interactive') !== 'false',
      showCrosshair: this.getAttribute('crosshair') !== 'false',
    };
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('harmonic-witness-field')) {
  customElements.define('harmonic-witness-field', HarmonicWitnessFieldElement);
}

  globalScope.KineticGeometry = {
    computeDualLatticeFrame,
    computeWitnessFieldFrame,
    mountDualLattice,
    mountWitnessField,
  };
})(typeof window !== 'undefined' ? window : globalThis);
