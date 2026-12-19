/**
 * =========================================================================
 *  CUSTOMIZE YOUR 7 PORTRAITS HERE
 * =========================================================================
 *  Replace `src: ""` with your image URL or local file path
 *  (e.g., "./portraits/portrait-1.jpg" or "https://...").
 */
const PORTRAITS = [
  { src: "./Asset/Portrait 1.jpg", title: "Birthday 2025", subtitle: "24/09/2025", gradient: "linear-gradient(155deg, #1b2845 0%, #274060 55%, #0f172a 100%)", isFinal: false },
  { src: "./Asset/Portrait 2.jpg", title: "Valentine's Day", subtitle: "14/02/2026", gradient: "linear-gradient(155deg, #2b1d2e 0%, #4a2e46 55%, #16111c 100%)", isFinal: false },
  { src: "./Asset/Portrait 3.jpg", title: "Valentine's Day", subtitle: "14/02/2026", gradient: "linear-gradient(155deg, #16302b 0%, #234d44 55%, #0c1917 100%)", isFinal: false },
  { src: "./Asset/Portrait 4.jpg", title: "Birthday Day 1", subtitle: "23/09/2026", gradient: "linear-gradient(155deg, #2f2419 0%, #523b26 55%, #17120d 100%)", isFinal: false },
  { src: "./Asset/Portrait 5.jpg", title: "Birthday Day 2", subtitle: "24/09/2026", gradient: "linear-gradient(155deg, #1e2433 0%, #333f59 55%, #0e1118 100%)", isFinal: false },
  { src: "./Asset/Portrait 6.jpg", title: "Birthday Day 2", subtitle: "24/09/2026", gradient: "linear-gradient(155deg, #331c22 0%, #592935 55%, #1a0d11 100%)", isFinal: false },
  { src: "./Asset/Portrait 7.jpg", title: "Portrait no.7 — 25/12/2026", subtitle: "My Christmas Present🎄🎁🫶", gradient: "linear-gradient(155deg, #3b2a14 0%, #7a5422 45%, #1c1308 100%)", isFinal: true },
];

// =========================================================================
//  CANVAS REFERENCES & STATE
// =========================================================================
const skyCanvas = document.getElementById("sky-canvas");
const treeCanvas = document.getElementById("tree-canvas");
const fwCanvas = document.getElementById("fireworks-canvas");

const skyCtx = skyCanvas.getContext("2d");
const treeCtx = treeCanvas.getContext("2d");
const fwCtx = fwCanvas.getContext("2d");

let width = window.innerWidth;
let height = window.innerHeight;
let dpr = Math.min(window.devicePixelRatio || 1, 2);

let stars = [];
let snowflakes = [];
let treeParticles = [];
let treeBaseRings = [];
let treeGifts = [];
let starBurstParticles = [];
let fwParticles = [];

const BUILD_DURATION_MS = 3000;
let buildProgress = 0;
let buildStartTime = null;
let hasTriggeredStarBurst = false;
let isBuildComplete = false;

// Interactive Christmas tree touch-follow particles
const treeTouch = {
  active: false,
  x: 0,
  y: 0,
  prevX: 0,
  prevY: 0,
  vx: 0,
  vy: 0,
};

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// =========================================================================
//  LAYER 1: STARRY NIGHT SKY, MOON, SANTA SLEIGH & SNOW
// =========================================================================
function initSky() {
  const isMobile = width < 768;
  const starCount = isMobile ? 80 : 150;
  const snowCount = isMobile ? 42 : 85;

  stars = Array.from({ length: starCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * (height * 0.85),
    r: Math.random() * 1.4 + 0.4,
    alpha: Math.random() * 0.65 + 0.25,
    speed: Math.random() * 0.015 + 0.005,
    phase: Math.random() * Math.PI * 2,
  }));

  snowflakes = Array.from({ length: snowCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 2.1 + 0.7,
    vy: Math.random() * 0.65 + 0.28,
    vx: (Math.random() - 0.5) * 0.35,
    alpha: Math.random() * 0.55 + 0.2,
    wobble: Math.random() * Math.PI * 2,
  }));
}

function drawSantaSleigh(ctx, time) {
  const cycle = (time * 0.000045) % 1;
  const sx = -140 + cycle * (width + 280);
  const sy = (width < 768 ? height * 0.2 : height * 0.19) + Math.sin(time * 0.0018) * 10;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(width < 768 ? 0.65 : 0.85, width < 768 ? 0.65 : 0.85);

  const trailGrad = ctx.createLinearGradient(-95, 0, -5, 0);
  trailGrad.addColorStop(0, "rgba(246, 211, 101, 0)");
  trailGrad.addColorStop(1, "rgba(246, 211, 101, 0.35)");
  ctx.strokeStyle = trailGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-95, 10);
  ctx.quadraticCurveTo(-50, 14 + Math.sin(time * 0.004) * 4, -8, 12);
  ctx.stroke();

  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.strokeStyle = "rgba(246, 211, 101, 0.35)";
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.roundRect(-24, 2, 26, 12, 4);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-28, 18);
  ctx.lineTo(8, 18);
  ctx.stroke();

  for (let i = 0; i < 2; i++) {
    const rx = 24 + i * 24;
    const ry = 8 + Math.sin(time * 0.006 + i) * 1.8;
    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.beginPath();
    ctx.ellipse(rx, ry, 7, 3.8, -0.1, 0, Math.PI * 2);
    ctx.fill();
    if (i === 1) {
      ctx.fillStyle = "#ff6b6b";
      ctx.shadowBlur = 6;
      ctx.shadowColor = "#ff6b6b";
      ctx.beginPath();
      ctx.arc(rx + 9, ry - 2.5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  ctx.restore();
}

function drawSky(time) {
  skyCtx.clearRect(0, 0, width, height);

  for (const s of stars) {
    const twinkle = 0.55 + 0.45 * Math.sin(time * s.speed * 0.06 + s.phase);
    skyCtx.fillStyle = `rgba(255, 250, 235, ${s.alpha * twinkle})`;
    skyCtx.beginPath();
    skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    skyCtx.fill();
  }

  const moonX = width < 640 ? width * 0.82 : width * 0.84;
  const moonY = width < 640 ? height * 0.13 : height * 0.17;
  const moonR = Math.min(Math.max(Math.min(width, height) * 0.055, 22), 46);

  const glow = skyCtx.createRadialGradient(moonX, moonY, moonR * 0.3, moonX, moonY, moonR * 4.2);
  glow.addColorStop(0, "rgba(254, 243, 199, 0.35)");
  glow.addColorStop(0.35, "rgba(254, 243, 199, 0.10)");
  glow.addColorStop(1, "rgba(254, 243, 199, 0)");
  skyCtx.fillStyle = glow;
  skyCtx.beginPath();
  skyCtx.arc(moonX, moonY, moonR * 4.2, 0, Math.PI * 2);
  skyCtx.fill();

  const moonGrad = skyCtx.createRadialGradient(moonX - moonR * 0.25, moonY - moonR * 0.25, 2, moonX, moonY, moonR);
  moonGrad.addColorStop(0, "#fffdf5");
  moonGrad.addColorStop(0.75, "#f3e5ab");
  moonGrad.addColorStop(1, "#e2c87a");
  skyCtx.fillStyle = moonGrad;
  skyCtx.beginPath();
  skyCtx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  skyCtx.fill();

  drawSantaSleigh(skyCtx, time);

  for (const f of snowflakes) {
    f.wobble += 0.015;
    f.y += f.vy;
    f.x += f.vx + Math.sin(f.wobble) * 0.2;

    if (f.y > height + 10) { f.y = -8; f.x = Math.random() * width; }
    if (f.x > width + 10) f.x = -8;
    if (f.x < -10) f.x = width + 8;

    skyCtx.fillStyle = `rgba(241, 245, 249, ${f.alpha})`;
    skyCtx.beginPath();
    skyCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    skyCtx.fill();
  }
}

// =========================================================================
//  LAYER 2: 3D PARTICLE CHRISTMAS TREE & GIFTS
// =========================================================================
function initTree() {
  const isMobile = width < 768;
  const count = isMobile ? 580 : 1100;
  treeParticles = [];

  const greens = ["#0f5132", "#146c43", "#198754", "#2ea06a"];
  const ornaments = ["#f6d365", "#fde047", "#ff6b6b", "#fff7ed"];

  for (let i = 0; i < count; i++) {
    const h = Math.pow(Math.random(), 0.72);
    const tierWave = 0.86 + 0.14 * Math.sin(h * Math.PI * 7.5);
    const maxRadius = h * tierWave;
    const angle = Math.random() * Math.PI * 2;
    const radiusFactor = Math.pow(Math.random(), 0.35);
    const isLight = Math.random() < 0.24;

    treeParticles.push({
      h,
      angle,
      r: maxRadius * radiusFactor,
      size: isLight ? (Math.random() * 2.2 + 1.5) : (Math.random() * 1.5 + 0.9),
      color: isLight
        ? ornaments[Math.floor(Math.random() * ornaments.length)]
        : greens[Math.floor(Math.random() * greens.length)],
      isLight,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.04 + 0.02,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      returnDelay: Math.random() * 0.65,
      stiffness: 0.035 + Math.random() * 0.045,
      damping: 0.84 + Math.random() * 0.07,
    });
  }

  treeBaseRings = Array.from({ length: isMobile ? 105 : 200 }, () => ({
    angle: Math.random() * Math.PI * 2,
    r: 0.75 + Math.random() * 0.85,
    size: Math.random() * 1.4 + 0.6,
    alpha: Math.random() * 0.45 + 0.15,
  }));

  treeGifts = [
    { ox: -0.58, oz: 0.28, w: 28, h: 24, color: "#7c1d26", ribbon: "#f6d365" },
    { ox: 0.48, oz: 0.32, w: 32, h: 22, color: "#1d3557", ribbon: "#f1faee" },
    { ox: -0.18, oz: 0.45, w: 24, h: 20, color: "#8f651d", ribbon: "#fff3c4" },
  ];
}

function resizeCanvases() {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);

  [skyCanvas, treeCanvas, fwCanvas].forEach((canvas) => {
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  });

  initSky();
  initTree();
}

function spawnStarBurst(cx, cy) {
  const count = width < 768 ? 22 : 34;
  starBurstParticles = Array.from({ length: count }, (_, i) => {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = Math.random() * 2.8 + 1.2;
    return {
      x: cx, y: cy,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      alpha: 1, decay: Math.random() * 0.02 + 0.018,
      size: Math.random() * 2.2 + 1.1,
      color: Math.random() < 0.65 ? "#fff6c7" : "#f6d365",
    };
  });
}

function completeTreeBuildUp() {
  if (isBuildComplete) return;
  isBuildComplete = true;
  buildProgress = 1;
  document.getElementById("landing-ui")?.classList.remove("is-building");
}

function drawStarShape(ctx, cx, cy, spikes, outerR, innerR, color) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawTree(time) {
  treeCtx.clearRect(0, 0, width, height);

  if (!isBuildComplete) {
    if (buildStartTime === null) buildStartTime = time;
    const rawProgress = Math.min(1, (time - buildStartTime) / BUILD_DURATION_MS);
    buildProgress = easeOutCubic(rawProgress);
    if (rawProgress >= 1) completeTreeBuildUp();
  }

  const centerX = width * 0.5;
  const treeHeight = Math.min(height * 0.56, 460);
  const treeRadius = treeHeight * 0.42;
  const topY = height * 0.16;
  const rot = time * 0.00028 + (1 - buildProgress) * 1.9;
  const baseY = topY + treeHeight;

  const treeGlow = treeCtx.createRadialGradient(centerX, topY + treeHeight * 0.55, 10, centerX, topY + treeHeight * 0.55, treeRadius * 1.9);
  treeGlow.addColorStop(0, `rgba(25, 135, 84, ${0.16 * buildProgress})`);
  treeGlow.addColorStop(0.5, `rgba(246, 211, 101, ${0.06 * buildProgress})`);
  treeGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
  treeCtx.fillStyle = treeGlow;
  treeCtx.beginPath();
  treeCtx.arc(centerX, topY + treeHeight * 0.55, treeRadius * 1.9, 0, Math.PI * 2);
  treeCtx.fill();

  const ringAlphaFactor = Math.min(1, buildProgress / 0.28);
  for (const p of treeBaseRings) {
    const a = p.angle + rot * 0.5;
    treeCtx.fillStyle = `rgba(226, 232, 240, ${p.alpha * ringAlphaFactor})`;
    treeCtx.beginPath();
    treeCtx.arc(centerX + Math.cos(a) * treeRadius * p.r, baseY + Math.sin(a) * treeRadius * 0.2 * p.r, p.size, 0, Math.PI * 2);
    treeCtx.fill();
  }

  const projected = [];
  const touchRadius = Math.max(110, treeRadius * 1.15);
  const canInteractWithTree = isBuildComplete && (!isGalleryUnlocked || isSceneHidden);

  for (const p of treeParticles) {
    const risePos = 1 - p.h;
    const localAlpha = Math.max(0, Math.min(1, (buildProgress - risePos * 0.82) / 0.16));
    if (localAlpha <= 0.01) continue;

    const a = p.angle + rot;
    const depth = Math.sin(a);
    const baseX = centerX + Math.cos(a) * p.r * treeRadius;
    const baseYPos = topY + p.h * treeHeight + depth * p.r * treeRadius * 0.13 + (1 - localAlpha) * 26;

    const curX = baseX + p.ox;
    const curY = baseYPos + p.oy;

    if (treeTouch.active && canInteractWithTree) {
      const dx = treeTouch.x - curX;
      const dy = treeTouch.y - curY;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist < touchRadius) {
        const pull = (1 - dist / touchRadius) * 1.45;
        const swirlX = -dy / dist;
        const swirlY = dx / dist;
        p.vx += (dx / dist) * pull + swirlX * pull * 0.35 + treeTouch.vx * 0.06;
        p.vy += (dy / dist) * pull + swirlY * pull * 0.35 + treeTouch.vy * 0.06;
      }
    } else {
      // Return particle-by-particle with staggered spring
      const k = p.stiffness * (0.55 + 0.45 * (1 - p.returnDelay));
      p.vx += (-p.ox) * k;
      p.vy += (-p.oy) * k;
    }

    p.vx *= p.damping;
    p.vy *= p.damping;
    p.ox += p.vx;
    p.oy += p.vy;

    // Clamp max drift so tree stays recognizable
    const maxOffset = Math.min(width, height) * 0.38;
    const drift = Math.hypot(p.ox, p.oy);
    if (drift > maxOffset) {
      p.ox = (p.ox / drift) * maxOffset;
      p.oy = (p.oy / drift) * maxOffset;
    }

    projected.push({
      p,
      x: baseX + p.ox,
      y: baseYPos + p.oy,
      depth,
      localAlpha,
    });
  }
  projected.sort((a, b) => a.depth - b.depth);

  for (const { p, x, y, depth, localAlpha } of projected) {
    const depthScale = (0.72 + 0.35 * ((depth + 1) * 0.5)) * (0.4 + 0.6 * localAlpha);
    const twinkle = p.isLight ? (0.55 + 0.45 * Math.sin(time * p.speed * 0.08 + p.phase)) : 0.85;
    treeCtx.globalAlpha = Math.min(1, (0.45 + 0.5 * ((depth + 1) * 0.5)) * twinkle * localAlpha);
    treeCtx.fillStyle = p.color;
    treeCtx.shadowBlur = p.isLight && depth > 0.1 ? 10 : 0;
    treeCtx.shadowColor = p.color;
    treeCtx.beginPath();
    treeCtx.arc(x, y, p.size * depthScale, 0, Math.PI * 2);
    treeCtx.fill();
  }
  treeCtx.shadowBlur = 0;
  treeCtx.globalAlpha = 1;

  const giftProgress = Math.max(0, Math.min(1, (buildProgress - 0.72) / 0.2));
  if (giftProgress > 0) {
    const giftScale = 0.5 + 0.5 * easeOutCubic(giftProgress);
    treeCtx.save();
    treeCtx.globalAlpha = giftProgress;
    for (const g of treeGifts) {
      const gx = centerX + g.ox * treeRadius;
      const gy = baseY + g.oz * treeRadius * 0.25 - g.h * 0.6;
      const gw = (width < 640 ? g.w * 0.8 : g.w) * giftScale;
      const gh = (width < 640 ? g.h * 0.8 : g.h) * giftScale;
      treeCtx.fillStyle = g.color;
      treeCtx.beginPath();
      treeCtx.roundRect(gx - gw / 2, gy + (1 - giftScale) * 10, gw, gh, 4);
      treeCtx.fill();
      treeCtx.fillStyle = g.ribbon;
      treeCtx.fillRect(gx - 2.5 * giftScale, gy + (1 - giftScale) * 10, 5 * giftScale, gh);
      treeCtx.fillRect(gx - gw / 2, gy + (1 - giftScale) * 10 + gh * 0.42, gw, 4 * giftScale);
    }
    treeCtx.restore();
  }

  const starProgress = Math.max(0, Math.min(1, (buildProgress - 0.86) / 0.14));
  if (starProgress > 0) {
    if (starProgress >= 0.98 && !hasTriggeredStarBurst) {
      hasTriggeredStarBurst = true;
      spawnStarBurst(centerX, topY - 4);
    }
    const starPulse = (1 + 0.12 * Math.sin(time * 0.004)) * easeOutCubic(starProgress);
    const starGlow = treeCtx.createRadialGradient(centerX, topY - 4, 2, centerX, topY - 4, 34 * starPulse);
    starGlow.addColorStop(0, `rgba(255, 248, 210, ${0.95 * starProgress})`);
    starGlow.addColorStop(0.35, `rgba(246, 211, 101, ${0.45 * starProgress})`);
    starGlow.addColorStop(1, "rgba(246, 211, 101, 0)");
    treeCtx.fillStyle = starGlow;
    treeCtx.beginPath();
    treeCtx.arc(centerX, topY - 4, 34 * starPulse, 0, Math.PI * 2);
    treeCtx.fill();
    drawStarShape(treeCtx, centerX, topY - 4, 5, 11 * starPulse, 5 * starPulse, "#fff6c7");
  }

  for (let i = starBurstParticles.length - 1; i >= 0; i--) {
    const sp = starBurstParticles[i];
    sp.x += sp.vx; sp.y += sp.vy; sp.vx *= 0.96; sp.vy *= 0.96; sp.alpha -= sp.decay;
    if (sp.alpha <= 0) { starBurstParticles.splice(i, 1); continue; }
    treeCtx.globalAlpha = Math.max(0, sp.alpha);
    treeCtx.fillStyle = sp.color;
    treeCtx.beginPath();
    treeCtx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
    treeCtx.fill();
  }
  treeCtx.globalAlpha = 1;

  if (treeTouch.active && isBuildComplete && (!isGalleryUnlocked || isSceneHidden)) {
    const fingerGlow = treeCtx.createRadialGradient(treeTouch.x, treeTouch.y, 2, treeTouch.x, treeTouch.y, 56);
    fingerGlow.addColorStop(0, "rgba(255, 248, 210, 0.32)");
    fingerGlow.addColorStop(0.5, "rgba(246, 211, 101, 0.12)");
    fingerGlow.addColorStop(1, "rgba(246, 211, 101, 0)");
    treeCtx.fillStyle = fingerGlow;
    treeCtx.beginPath();
    treeCtx.arc(treeTouch.x, treeTouch.y, 56, 0, Math.PI * 2);
    treeCtx.fill();
  }
}

// =========================================================================
//  LAYER 3: TIMED CELEBRATORY FIREWORKS
// =========================================================================
const fwColors = ["#f6d365", "#fae49c", "#fda4af", "#bae6fd", "#fef3c7"];

function spawnFireworkBurst(x, y) {
  const count = width < 640 ? 55 : 90;
  const primaryColor = fwColors[Math.floor(Math.random() * fwColors.length)];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
    const speed = Math.random() * 4.2 + 1.8;
    fwParticles.push({
      x, y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      alpha: 1, decay: Math.random() * 0.015 + 0.011,
      color: Math.random() < 0.7 ? primaryColor : fwColors[Math.floor(Math.random() * fwColors.length)],
      size: Math.random() * 2.2 + 1.2,
    });
  }
}

function triggerRevealFireworks() {
  spawnFireworkBurst(width * 0.5, height * 0.3);
  setTimeout(() => spawnFireworkBurst(width * 0.28, height * 0.35), 260);
  setTimeout(() => spawnFireworkBurst(width * 0.72, height * 0.33), 520);
  setTimeout(() => spawnFireworkBurst(width * 0.5, height * 0.22), 900);
  setTimeout(() => spawnFireworkBurst(width * 0.36, height * 0.28), 1350);
}

function drawFireworks() {
  fwCtx.clearRect(0, 0, width, height);
  for (let i = fwParticles.length - 1; i >= 0; i--) {
    const p = fwParticles[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.985; p.alpha -= p.decay;
    if (p.alpha <= 0) { fwParticles.splice(i, 1); continue; }
    fwCtx.globalAlpha = Math.max(0, p.alpha);
    fwCtx.fillStyle = p.color;
    fwCtx.beginPath();
    fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    fwCtx.fill();
  }
  fwCtx.globalAlpha = 1;
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let simTime = 0;
let lastFrameTime = null;

function animate(time) {
  if (lastFrameTime === null) lastFrameTime = time;
  const deltaMs = Math.min(Math.max(time - lastFrameTime, 0), 50);
  lastFrameTime = time;
  simTime += prefersReducedMotion ? deltaMs * 0.25 : deltaMs;

  drawSky(simTime);
  drawTree(simTime);
  drawFireworks();
  requestAnimationFrame(animate);
}

// =========================================================================
//  UI, ROULETTE, SWIPE GALLERY & ICON CONTROLS
// =========================================================================
const openGiftBtn = document.getElementById("open-gift-btn");
const landingUI = document.getElementById("landing-ui");
const sceneDim = document.getElementById("scene-dim");
const revealWrapper = document.getElementById("reveal-wrapper");
const polaroidCard = document.getElementById("polaroid-card");
const portraitImg = document.getElementById("portrait-img");
const portraitPlaceholder = document.getElementById("portrait-placeholder");
const placeholderLabel = document.getElementById("placeholder-label");
const finalBadge = document.getElementById("final-badge");
const polaroidTitle = document.getElementById("polaroid-title");
const polaroidSubtitle = document.getElementById("polaroid-subtitle");
const polaroidIndex = document.getElementById("polaroid-index");
const progressDots = document.getElementById("progress-dots");
const swipeHint = document.getElementById("swipe-hint");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const messageCard = document.getElementById("message-card");
const topControls = document.getElementById("top-controls");
const replayBtn = document.getElementById("replay-btn");
const viewSceneBtn = document.getElementById("view-scene-btn");
const eyeOpenIcon = document.getElementById("eye-open-icon");
const eyeClosedIcon = document.getElementById("eye-closed-icon");
const soundBtn = document.getElementById("sound-btn");
const soundIconOff = document.getElementById("sound-icon-off");
const soundIconOn = document.getElementById("sound-icon-on");
const bgMusic = document.getElementById("bg-music");

let isRouletteRunning = false;
let isGalleryUnlocked = false;
let isSceneHidden = false;
let isMusicPlaying = false;
let currentPortraitIndex = 0;
let rouletteTimers = [];

function buildProgressDots() {
  progressDots.innerHTML = "";
  PORTRAITS.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Go to portrait ${idx + 1}`);
    dot.className = "progress-dot-btn";

    const pill = document.createElement("span");
    pill.className = "progress-dot-pill";
    dot.appendChild(pill);

    dot.addEventListener("click", () => {
      if (isGalleryUnlocked) goToPortrait(idx);
    });
    progressDots.appendChild(dot);
  });
}

function updateProgressDots(activeIdx, isFinal = false) {
  const dots = progressDots.querySelectorAll("button");
  dots.forEach((dot, i) => {
    const pill = dot.querySelector(".progress-dot-pill");
    if (!pill) return;
    pill.classList.remove("is-active", "is-final");
    if (i === activeIdx) {
      pill.classList.add(isFinal ? "is-final" : "is-active");
    }
  });
}

function renderPortrait(idx) {
  currentPortraitIndex = idx;
  const item = PORTRAITS[idx];
  polaroidTitle.textContent = item.title;
  polaroidSubtitle.textContent = item.subtitle;
  polaroidIndex.textContent = `0${idx + 1} / 07`;

  if (item.src) {
    portraitImg.src = item.src;
    portraitImg.alt = item.title;
    portraitImg.classList.remove("hidden");
    portraitPlaceholder.classList.add("hidden");
  } else {
    portraitImg.classList.add("hidden");
    portraitPlaceholder.classList.remove("hidden");
    portraitPlaceholder.style.background = item.gradient;
    placeholderLabel.textContent = item.title;
  }

  if (item.isFinal) {
    polaroidCard.classList.add("is-final");
    finalBadge.classList.remove("hidden");
  } else {
    polaroidCard.classList.remove("is-final");
    finalBadge.classList.add("hidden");
  }

  updateProgressDots(idx, item.isFinal);
}

function goToPortrait(idx) {
  const nextIdx = (idx + PORTRAITS.length) % PORTRAITS.length;
  renderPortrait(nextIdx);
  polaroidCard.classList.remove("animate-snap");
  void polaroidCard.offsetWidth;
  polaroidCard.classList.add("animate-snap");
}

function clearRouletteTimers() {
  rouletteTimers.forEach((id) => clearTimeout(id));
  rouletteTimers = [];
}

function startRoulette() {
  if (isRouletteRunning) return;
  isRouletteRunning = true;
  isGalleryUnlocked = false;
  isSceneHidden = false;
  clearRouletteTimers();

  landingUI.classList.add("opacity-0", "pointer-events-none", "translate-y-4");
  sceneDim.classList.add("is-dimmed");
  revealWrapper.classList.remove("ui-hidden");

  messageCard.classList.add("hidden", "opacity-0", "translate-y-4");
  topControls.classList.add("opacity-0", "pointer-events-none");
  prevBtn.classList.add("hidden", "opacity-0");
  nextBtn.classList.add("hidden", "opacity-0");
  swipeHint.classList.add("hidden", "opacity-0");

  eyeOpenIcon.classList.remove("hidden");
  eyeClosedIcon.classList.add("hidden");
  viewSceneBtn.title = "View Scene";
  viewSceneBtn.setAttribute("aria-label", "View scene");

  const sequence = [0, 1, 2, 3, 4, 5, 2, 4, 6];
  let elapsed = 0;

  sequence.forEach((idx, step) => {
    const delay = step < 5 ? 140 : 230 + (step - 5) * 90;
    elapsed += delay;
    const tid = setTimeout(() => goToPortrait(idx), elapsed);
    rouletteTimers.push(tid);
  });

  const revealTid = setTimeout(() => {
    isRouletteRunning = false;
    isGalleryUnlocked = true;
    goToPortrait(PORTRAITS.length - 1);
    triggerRevealFireworks();

    messageCard.classList.remove("hidden");
    topControls.classList.remove("opacity-0", "pointer-events-none");
    prevBtn.classList.remove("hidden");
    nextBtn.classList.remove("hidden");
    swipeHint.classList.remove("hidden");

    requestAnimationFrame(() => {
      messageCard.classList.remove("opacity-0", "translate-y-4");
      prevBtn.classList.remove("opacity-0");
      nextBtn.classList.remove("opacity-0");
      swipeHint.classList.remove("opacity-0");
    });
  }, elapsed + 320);

  rouletteTimers.push(revealTid);
}

// Swipe & drag support
let dragStartX = 0;
let isDragging = false;

polaroidCard.addEventListener("pointerdown", (e) => {
  if (!isGalleryUnlocked) return;
  dragStartX = e.clientX;
  isDragging = true;
});

polaroidCard.addEventListener("pointerup", (e) => {
  if (!isGalleryUnlocked || !isDragging) return;
  isDragging = false;
  const deltaX = e.clientX - dragStartX;
  if (Math.abs(deltaX) > 45) {
    goToPortrait(deltaX < 0 ? currentPortraitIndex + 1 : currentPortraitIndex - 1);
  }
});

polaroidCard.addEventListener("pointercancel", () => { isDragging = false; });
prevBtn.addEventListener("click", () => { if (isGalleryUnlocked) goToPortrait(currentPortraitIndex - 1); });
nextBtn.addEventListener("click", () => { if (isGalleryUnlocked) goToPortrait(currentPortraitIndex + 1); });

window.addEventListener("keydown", (e) => {
  if (!isGalleryUnlocked) return;
  if (e.key === "ArrowLeft") goToPortrait(currentPortraitIndex - 1);
  if (e.key === "ArrowRight") goToPortrait(currentPortraitIndex + 1);
});

window.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button, a, [role='button']")) return;
  if (!isBuildComplete) {
    completeTreeBuildUp();
    hasTriggeredStarBurst = true;
    spawnStarBurst(width * 0.5, height * 0.16 - 4);
  }
  if (!e.target.closest("#polaroid-card, #message-card")) {
    treeTouch.active = true;
    treeTouch.x = e.clientX;
    treeTouch.y = e.clientY;
    treeTouch.prevX = e.clientX;
    treeTouch.prevY = e.clientY;
    treeTouch.vx = 0;
    treeTouch.vy = 0;
  }
});

window.addEventListener("pointermove", (e) => {
  if (!treeTouch.active) return;
  treeTouch.vx = e.clientX - treeTouch.prevX;
  treeTouch.vy = e.clientY - treeTouch.prevY;
  treeTouch.prevX = e.clientX;
  treeTouch.prevY = e.clientY;
  treeTouch.x = e.clientX;
  treeTouch.y = e.clientY;
});

function releaseTreeTouch() {
  treeTouch.active = false;
  treeTouch.vx = 0;
  treeTouch.vy = 0;
}

window.addEventListener("pointerup", releaseTreeTouch);
window.addEventListener("pointercancel", releaseTreeTouch);

openGiftBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  startRoulette();
});
replayBtn.addEventListener("click", startRoulette);

// Screenshot-friendly View Scene toggle (icon only)
viewSceneBtn.addEventListener("click", () => {
  isSceneHidden = !isSceneHidden;
  revealWrapper.classList.toggle("ui-hidden", isSceneHidden);
  sceneDim.classList.toggle("is-dimmed", !isSceneHidden);

  eyeOpenIcon.classList.toggle("hidden", isSceneHidden);
  eyeClosedIcon.classList.toggle("hidden", !isSceneHidden);
  viewSceneBtn.title = isSceneHidden ? "Show Gift" : "View Scene";
  viewSceneBtn.setAttribute("aria-label", isSceneHidden ? "Show gift" : "View scene");
});

// Sound toggle (safe placeholder kahit wala pang mp3 src)
soundBtn.addEventListener("click", async () => {
  const source = bgMusic.querySelector("source");
  if (!source || !source.getAttribute("src")) {
    soundBtn.classList.toggle("ring-1");
    soundBtn.classList.toggle("ring-amber-300/60");
    return;
  }

  if (isMusicPlaying) {
    bgMusic.pause();
    isMusicPlaying = false;
  } else {
    try {
      await bgMusic.play();
      isMusicPlaying = true;
    } catch (_) {
      isMusicPlaying = false;
    }
  }
  soundIconOff.classList.toggle("hidden", isMusicPlaying);
  soundIconOn.classList.toggle("hidden", !isMusicPlaying);
});

window.addEventListener("resize", resizeCanvases);
window.addEventListener("orientationchange", resizeCanvases);

window.addEventListener("load", () => {
  buildProgressDots();
  renderPortrait(0);
  resizeCanvases();
  requestAnimationFrame(animate);
});