import { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  phase: number;
  rotation: number;
  rotationSpeed: number;
  isCrystal: boolean;
}

interface SnowSurface {
  left: number;
  top: number;
  width: number;
  seed: number;
}

interface SnowfallOverlayProps {
  flakeCount?: number;
  showStaticSnow?: boolean;
  showCardSnow?: boolean;
  showSnowman?: boolean;
}

export const SNOWMAN_BUILT_STORAGE_KEY = "erp_snowman_built_shown";

const STATIC_DRIFT_HEIGHT_PX = 48;
const SNOWMAN_BUILD_DURATION_SEC = 8.5;
const CARD_SNOW_START_DELAY_MS = 450; // Espera a que termine la animación de entrada de las cards
const CARD_SNOW_BUILD_DURATION_SEC = 8;
const TARGET_FRAME_MS = 1000 / 32; // ~32 FPS: nieve fluida con mitad de uso de CPU/GPU

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOutQuad = (t: number) => {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
};

export const SnowfallOverlay = ({
  flakeCount = 48,
  showStaticSnow = false,
  showCardSnow = false,
  showSnowman = false,
}: SnowfallOverlayProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    // Detección de hardware modesto para adaptar densidad de partículas
    const cpuCores = navigator.hardwareConcurrency ?? 4;
    const isLowEndDevice = cpuCores <= 4;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const mountedAt = performance.now();
    let lastRenderAt = mountedAt;
    let lastSimAt = mountedAt;
    let isDarkCached = document.documentElement.classList.contains("dark");
    let surfaces: SnowSurface[] = [];
    let surfacesReady = false;
    let scrollScheduled = false;
    let resizeTimeoutId: number | undefined;

    // Canvas offscreen para cachear el muñeco y el sprite de copo de nieve cristalino
    let snowmanCacheCanvas: HTMLCanvasElement | null = null;
    let snowmanCacheKey = "";
    let flakeSpriteCanvas: HTMLCanvasElement | null = null;
    let flakeSpriteIsDark: boolean | null = null;

    const getFlakeSprite = (isDark: boolean): HTMLCanvasElement => {
      if (flakeSpriteCanvas && flakeSpriteIsDark === isDark) {
        return flakeSpriteCanvas;
      }

      const sprite = document.createElement("canvas");
      sprite.width = 24;
      sprite.height = 24;
      const sctx = sprite.getContext("2d");
      if (sctx) {
        sctx.translate(12, 12);
        sctx.strokeStyle = isDark ? "#FFFFFF" : "#EFF6FF";
        sctx.lineWidth = 1.75;
        sctx.lineCap = "round";
        if (!isDark) {
          sctx.shadowColor = "rgba(148, 163, 184, 0.45)";
          sctx.shadowBlur = 1.5;
        }

        for (let arm = 0; arm < 6; arm++) {
          sctx.save();
          sctx.rotate((arm * Math.PI) / 3);
          sctx.beginPath();
          sctx.moveTo(0, 0);
          sctx.lineTo(0, -9.5);
          // Ramitas laterales del copo
          sctx.moveTo(0, -5.2);
          sctx.lineTo(-2.6, -7.4);
          sctx.moveTo(0, -5.2);
          sctx.lineTo(2.6, -7.4);
          sctx.stroke();
          sctx.restore();
        }
      }

      flakeSpriteCanvas = sprite;
      flakeSpriteIsDark = isDark;
      return sprite;
    };

    const alreadyBuilt =
      typeof window !== "undefined" &&
      window.sessionStorage.getItem(SNOWMAN_BUILT_STORAGE_KEY) === "1";
    let snowmanProgress = alreadyBuilt ? 1 : 0;
    let cardSnowProgress = 0;
    let markedBuilt = alreadyBuilt;

    const scanCardSurfaces = () => {
      if (!showCardSnow) {
        surfaces = [];
        return;
      }

      const cards = document.querySelectorAll<HTMLElement>(
        '[data-snow-card="true"]',
      );
      const found: SnowSurface[] = [];

      for (const el of cards) {
        const rect = el.getBoundingClientRect();
        if (
          rect.width < 60 ||
          rect.height < 40 ||
          rect.top < 16 ||
          rect.top > height - 40 ||
          rect.right < 0 ||
          rect.left > width
        ) {
          continue;
        }

        found.push({
          left: Math.max(4, rect.left + 6),
          top: rect.top,
          width: Math.max(0, rect.width - 12),
          seed: ((rect.left * 13 + rect.top * 7) % 100) / 100,
        });
      }

      surfaces = found;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      snowmanCacheCanvas = null;
      snowmanCacheKey = "";
      if (surfacesReady) {
        scanCardSurfaces();
      }
    };

    const onResize = () => {
      if (resizeTimeoutId !== undefined) {
        window.clearTimeout(resizeTimeoutId);
      }
      resizeTimeoutId = window.setTimeout(resize, 120);
    };

    const onScroll = () => {
      if (!showCardSnow || !surfacesReady || scrollScheduled) return;
      scrollScheduled = true;
      window.requestAnimationFrame(() => {
        scrollScheduled = false;
        scanCardSurfaces();
      });
    };

    // Observar cambios de tema (dark/light) sin leer classList en cada frame
    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== isDarkCached) {
        isDarkCached = nextDark;
        snowmanCacheCanvas = null;
        snowmanCacheKey = "";
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    // Esperar a que las cards terminen de animarse al entrar al Dashboard antes de medir
    const initialScanTimer = window.setTimeout(() => {
      surfacesReady = true;
      scanCardSurfaces();
    }, CARD_SNOW_START_DELAY_MS);

    // Re-escanear una vez más si las cards llegaron por fetch asíncrono
    const lateScanTimer = window.setTimeout(() => {
      if (showCardSnow && surfaces.length === 0) {
        scanCardSurfaces();
      }
    }, 1400);

    resize();
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });

    const maxFlakes = isLowEndDevice ? Math.min(flakeCount, 26) : flakeCount;
    const flakes: Snowflake[] = Array.from({ length: maxFlakes }, (_, i) => {
      const isCrystal = i % 3 !== 0; // ~67% copos cristalinos, ~33% puntitos suaves de profundidad
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: isCrystal ? Math.random() * 6 + 7 : Math.random() * 1.8 + 1.1,
        speedY: Math.random() * 34 + 22, // px/seg (independiente del framerate)
        speedX: Math.random() * 14 - 7,
        opacity: isCrystal
          ? Math.random() * 0.35 + 0.58
          : Math.random() * 0.32 + 0.45,
        phase: Math.random() * Math.PI * 2,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.55),
        isCrystal,
      };
    });

    const drawStaticSnowDrift = (
      isDark: boolean,
      maxHeight: number,
      freqA: number,
      freqB: number,
      phaseOffset: number,
      alpha: number,
    ) => {
      const topY = height - maxHeight;
      const grad = ctx.createLinearGradient(0, topY - 12, 0, height);
      if (isDark) {
        grad.addColorStop(0, `rgba(241, 245, 249, ${(alpha * 0.85).toFixed(3)})`);
        grad.addColorStop(1, `rgba(255, 255, 255, ${alpha.toFixed(3)})`);
      } else {
        grad.addColorStop(0, `rgba(191, 219, 254, ${(alpha * 0.85).toFixed(3)})`);
        grad.addColorStop(1, `rgba(241, 245, 249, ${alpha.toFixed(3)})`);
      }

      ctx.beginPath();
      ctx.moveTo(0, height);

      const step = Math.max(24, Math.floor(width / 40));
      for (let x = 0; x <= width + step; x += step) {
        const clampedX = Math.min(x, width);
        const wave =
          Math.sin((clampedX / width) * Math.PI * freqA + phaseOffset) * 8 +
          Math.cos((clampedX / width) * Math.PI * freqB - phaseOffset * 0.7) * 4;
        const y = height - Math.max(4, maxHeight + wave);
        ctx.lineTo(clampedX, y);
      }

      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    };

    const drawCardSnowCaps = (
      progress: number,
      isDark: boolean,
      isMobile: boolean,
    ) => {
      if (progress <= 0.01 || surfaces.length === 0) return;

      const eased = easeOutCubic(progress);
      const capHeight = (isMobile ? 4.5 : 6) * eased;
      const fill = isDark
        ? `rgba(248, 250, 252, ${(0.85 * eased).toFixed(3)})`
        : `rgba(224, 242, 254, ${(0.92 * eased).toFixed(3)})`;
      const highlight = isDark
        ? `rgba(255, 255, 255, ${(0.95 * eased).toFixed(3)})`
        : `rgba(147, 197, 253, ${(0.7 * eased).toFixed(3)})`;

      ctx.fillStyle = fill;
      ctx.strokeStyle = highlight;
      ctx.lineWidth = 1;

      for (const s of surfaces) {
        if (s.width < 24) continue;
        const segments = Math.max(4, Math.min(7, Math.floor(s.width / 38)));
        const segW = s.width / segments;

        ctx.beginPath();
        ctx.moveTo(s.left, s.top + 1);
        for (let i = 0; i < segments; i++) {
          const x1 = s.left + i * segW;
          const x2 = x1 + segW;
          const midX = (x1 + x2) / 2;
          const mound =
            capHeight * (0.65 + 0.35 * Math.sin(i * 1.9 + s.seed * 6.28));
          ctx.quadraticCurveTo(midX, s.top - mound, x2, s.top + 1);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    };

    const drawRollingSnowball = (
      targetCtx: CanvasRenderingContext2D,
      cx: number,
      cy: number,
      radius: number,
      rotation: number,
      alpha: number,
      isDark: boolean,
    ) => {
      if (radius <= 0.5 || alpha <= 0.01) return;

      targetCtx.save();
      targetCtx.globalAlpha = alpha;
      targetCtx.translate(cx, cy);

      const grad = targetCtx.createRadialGradient(
        -radius * 0.3,
        -radius * 0.3,
        radius * 0.15,
        0,
        0,
        radius,
      );
      grad.addColorStop(0, "#FFFFFF");
      grad.addColorStop(0.75, isDark ? "#E2E8F0" : "#E0F2FE");
      grad.addColorStop(1, isDark ? "#CBD5E1" : "#BAE6FD");

      targetCtx.beginPath();
      targetCtx.arc(0, 0, radius, 0, Math.PI * 2);
      targetCtx.fillStyle = grad;
      targetCtx.fill();

      targetCtx.rotate(rotation);
      targetCtx.fillStyle = isDark
        ? "rgba(148, 163, 184, 0.35)"
        : "rgba(125, 175, 235, 0.35)";
      targetCtx.beginPath();
      targetCtx.arc(radius * 0.42, 0, Math.max(1.5, radius * 0.12), 0, Math.PI * 2);
      targetCtx.arc(
        -radius * 0.35,
        radius * 0.25,
        Math.max(1.2, radius * 0.09),
        0,
        Math.PI * 2,
      );
      targetCtx.fill();

      targetCtx.restore();
    };

    const drawSnowmanDetails = (
      targetCtx: CanvasRenderingContext2D,
      targetX: number,
      groundY: number,
      scale: number,
      alpha: number,
    ) => {
      targetCtx.save();
      targetCtx.globalAlpha = alpha;
      targetCtx.translate(targetX, groundY);
      targetCtx.scale(scale, scale);

      const localBaseY = -28 + 3;
      const localTorsoY = localBaseY - 28 - 20 + 6;
      const localHeadY = localTorsoY - 20 - 13.5 + 5;

      targetCtx.strokeStyle = "#78350F";
      targetCtx.lineWidth = 2.6;
      targetCtx.lineCap = "round";
      targetCtx.beginPath();
      targetCtx.moveTo(-18, localTorsoY - 2);
      targetCtx.lineTo(-38, localTorsoY - 12);
      targetCtx.moveTo(-31, localTorsoY - 8);
      targetCtx.lineTo(-35, localTorsoY - 17);
      targetCtx.moveTo(18, localTorsoY - 2);
      targetCtx.lineTo(38, localTorsoY - 12);
      targetCtx.moveTo(31, localTorsoY - 8);
      targetCtx.lineTo(35, localTorsoY - 17);
      targetCtx.stroke();

      targetCtx.fillStyle = "#DC2626";
      targetCtx.beginPath();
      targetCtx.roundRect(-15, localHeadY + 10.5, 30, 6, 3);
      targetCtx.fill();
      targetCtx.beginPath();
      targetCtx.roundRect(4, localHeadY + 14.5, 6, 14, 2.5);
      targetCtx.fill();

      targetCtx.fillStyle = "#1E293B";
      for (const dy of [-6, 1.5, 9]) {
        targetCtx.beginPath();
        targetCtx.arc(0, localTorsoY + dy, 2, 0, Math.PI * 2);
        targetCtx.fill();
      }

      targetCtx.beginPath();
      targetCtx.arc(-4.5, localHeadY - 2.5, 1.8, 0, Math.PI * 2);
      targetCtx.arc(4.5, localHeadY - 2.5, 1.8, 0, Math.PI * 2);
      targetCtx.fill();

      targetCtx.fillStyle = "#F97316";
      targetCtx.beginPath();
      targetCtx.moveTo(0, localHeadY + 0.5);
      targetCtx.lineTo(11, localHeadY + 3);
      targetCtx.lineTo(0, localHeadY + 4.2);
      targetCtx.closePath();
      targetCtx.fill();

      targetCtx.fillStyle = "#1E293B";
      for (const [dx, dy] of [
        [-5, 5],
        [-2.5, 6.8],
        [0, 7.2],
        [2.5, 6.8],
        [5, 5],
      ]) {
        targetCtx.beginPath();
        targetCtx.arc(dx, localHeadY + dy, 1.1, 0, Math.PI * 2);
        targetCtx.fill();
      }

      targetCtx.fillStyle = "#0F172A";
      targetCtx.beginPath();
      targetCtx.roundRect(-14, localHeadY - 15.5, 28, 4, 2);
      targetCtx.fill();
      targetCtx.beginPath();
      targetCtx.roundRect(-9, localHeadY - 30.5, 18, 16, 2.5);
      targetCtx.fill();
      targetCtx.fillStyle = "#DC2626";
      targetCtx.fillRect(-9, localHeadY - 19, 18, 3);

      targetCtx.restore();
    };

    const drawCompletedSnowmanCached = (isDark: boolean, isMobile: boolean) => {
      const scale = isMobile ? 0.72 : 1;
      const cacheKey = `${isDark ? "d" : "l"}-${scale}`;
      const spriteW = Math.ceil(110 * scale);
      const spriteH = Math.ceil(145 * scale);

      if (!snowmanCacheCanvas || snowmanCacheKey !== cacheKey) {
        const off = document.createElement("canvas");
        off.width = spriteW;
        off.height = spriteH;
        const octx = off.getContext("2d");
        if (octx) {
          const cx = spriteW / 2;
          const gy = spriteH;
          const r1 = 28 * scale;
          const r2 = 20 * scale;
          const r3 = 13.5 * scale;
          const baseY = gy - r1 + 3 * scale;
          const torsoY = baseY - r1 - r2 + 6 * scale;
          const headY = torsoY - r2 - r3 + 5 * scale;

          drawRollingSnowball(octx, cx, baseY, r1, 0.4, 1, isDark);
          drawRollingSnowball(octx, cx, torsoY, r2, -0.3, 1, isDark);
          drawRollingSnowball(octx, cx, headY, r3, 0.2, 1, isDark);
          drawSnowmanDetails(octx, cx, gy, scale, 1);
        }
        snowmanCacheCanvas = off;
        snowmanCacheKey = cacheKey;
      }

      const targetX = isMobile
        ? 46
        : Math.max(100, width - Math.min(130, width * 0.12));

      ctx.drawImage(
        snowmanCacheCanvas,
        Math.round(targetX - spriteW / 2),
        Math.round(height - spriteH),
      );
    };

    const drawSnowmanSequence = (
      progress: number,
      isDark: boolean,
      isMobile: boolean,
    ) => {
      if (progress <= 0.005) return;

      // Cuando ya está 100% armado, usar el sprite cacheado (1 solo drawImage)
      if (progress >= 1) {
        drawCompletedSnowmanCached(isDark, isMobile);
        return;
      }

      const scale = isMobile ? 0.72 : 1;
      const groundY = height;
      const targetX = isMobile
        ? 46
        : Math.max(100, width - Math.min(130, width * 0.12));

      const r1 = 28 * scale;
      const r2 = 20 * scale;
      const r3 = 13.5 * scale;

      const baseY = groundY - r1 + 3 * scale;
      const torsoY = baseY - r1 - r2 + 6 * scale;
      const headY = torsoY - r2 - r3 + 5 * scale;

      // 1) Bola base rodando desde la derecha
      const p1 = easeOutCubic(progress / 0.3);
      const startX1 = width + r1 + 30;
      const x1 = startX1 + (targetX - startX1) * p1;
      const radius1 = r1 * (0.45 + 0.55 * p1);
      const y1 = groundY - radius1 + 3 * scale;
      drawRollingSnowball(
        ctx,
        x1,
        y1,
        radius1,
        (x1 - startX1) / r1,
        Math.min(1, progress * 8),
        isDark,
      );

      // 2) Bola media rodando desde la izquierda y subiendo
      if (progress > 0.28) {
        const raw2 = clamp01((progress - 0.28) / 0.32);
        const rollPhase = clamp01(raw2 / 0.72);
        const hopPhase = clamp01((raw2 - 0.72) / 0.28);

        const startX2 = -r2 - 30;
        const approachX2 = targetX - r1 - r2 - 6 * scale;
        const radius2 = r2 * (0.5 + 0.5 * rollPhase);

        let x2: number;
        let y2: number;
        if (hopPhase <= 0) {
          x2 = startX2 + (approachX2 - startX2) * easeInOutQuad(rollPhase);
          y2 = groundY - radius2 + 3 * scale;
        } else {
          const eHop = easeOutCubic(hopPhase);
          x2 = approachX2 + (targetX - approachX2) * eHop;
          const startY = groundY - r2 + 3 * scale;
          y2 = startY + (torsoY - startY) * eHop - Math.sin(hopPhase * Math.PI) * 30 * scale;
        }
        drawRollingSnowball(ctx, x2, y2, radius2, (x2 - startX2) / r2, 1, isDark);
      }

      // 3) Bola cabeza rodando desde la derecha y saltando al torso
      if (progress > 0.56) {
        const raw3 = clamp01((progress - 0.56) / 0.28);
        const rollPhase = clamp01(raw3 / 0.68);
        const hopPhase = clamp01((raw3 - 0.68) / 0.32);

        const startX3 = width + r3 + 25;
        const approachX3 = targetX + r1 + r3 + 8 * scale;
        const radius3 = r3 * (0.55 + 0.45 * rollPhase);

        let x3: number;
        let y3: number;
        if (hopPhase <= 0) {
          x3 = startX3 + (approachX3 - startX3) * easeInOutQuad(rollPhase);
          y3 = groundY - radius3 + 3 * scale;
        } else {
          const eHop = easeOutCubic(hopPhase);
          x3 = approachX3 + (targetX - approachX3) * eHop;
          const startY = groundY - r3 + 3 * scale;
          y3 = startY + (headY - startY) * eHop - Math.sin(hopPhase * Math.PI) * 36 * scale;
        }
        drawRollingSnowball(ctx, x3, y3, radius3, (x3 - startX3) / r3, 1, isDark);
      }

      // 4) Detalles finales
      if (progress > 0.82) {
        const detailAlpha = easeOutCubic((progress - 0.82) / 0.18);
        drawSnowmanDetails(ctx, targetX, groundY, scale, detailAlpha);
      }
    };

    const render = (now: number) => {
      animationFrameId = window.requestAnimationFrame(render);

      // Pausar trabajo si la pestaña está oculta
      if (document.hidden) {
        lastSimAt = now;
        lastRenderAt = now;
        return;
      }

      // Limitar a ~32 FPS para mantener CPU/GPU liviano en PCs de gama baja
      if (now - lastRenderAt < TARGET_FRAME_MS) {
        return;
      }
      lastRenderAt = now;

      const dt = Math.min((now - lastSimAt) / 1000, 0.1);
      lastSimAt = now;

      if (showCardSnow && surfacesReady && cardSnowProgress < 1) {
        cardSnowProgress = Math.min(
          1,
          cardSnowProgress + dt / CARD_SNOW_BUILD_DURATION_SEC,
        );
      }

      if (showSnowman && snowmanProgress < 1) {
        snowmanProgress = Math.min(
          1,
          snowmanProgress + dt / SNOWMAN_BUILD_DURATION_SEC,
        );
        if (
          snowmanProgress >= 1 &&
          !markedBuilt &&
          typeof window !== "undefined"
        ) {
          window.sessionStorage.setItem(SNOWMAN_BUILT_STORAGE_KEY, "1");
          markedBuilt = true;
        }
      }

      ctx.clearRect(0, 0, width, height);

      const isDark = isDarkCached;
      const isMobile = width < 640;
      const baseRgb = isDark ? "255, 255, 255" : "235, 244, 255";
      const activeFlakeLimit = isMobile
        ? Math.min(flakes.length, 22)
        : flakes.length;

      // Copos cayendo suavemente (sprite cristalino pre-renderizado + puntitos de profundidad)
      const flakeSprite = getFlakeSprite(isDark);
      for (let i = 0; i < activeFlakeLimit; i++) {
        const flake = flakes[i];
        flake.phase += 0.75 * dt;
        flake.y += flake.speedY * dt;
        flake.x += (flake.speedX + Math.sin(flake.phase) * 18) * dt;
        flake.rotation += flake.rotationSpeed * dt;

        if (flake.y > height + flake.size) {
          flake.y = -flake.size;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + flake.size) {
          flake.x = -flake.size;
        } else if (flake.x < -flake.size) {
          flake.x = width + flake.size;
        }

        if (flake.isCrystal) {
          const half = flake.size / 2;
          ctx.save();
          ctx.globalAlpha = flake.opacity;
          ctx.translate(flake.x, flake.y);
          ctx.rotate(flake.rotation);
          ctx.drawImage(flakeSprite, -half, -half, flake.size, flake.size);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(flake.x, flake.y, flake.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${baseRgb}, ${flake.opacity})`;
          ctx.fill();
        }
      }

      // Nieve sutil acumulándose solo arriba de las cards (tras asentarse su entrada)
      if (showCardSnow && surfacesReady) {
        drawCardSnowCaps(cardSnowProgress, isDark, isMobile);
      }

      // Banco inferior opcional
      if (showStaticSnow) {
        drawStaticSnowDrift(
          isDark,
          STATIC_DRIFT_HEIGHT_PX,
          2.2,
          4.6,
          0.6,
          isDark ? 0.35 : 0.5,
        );
        drawStaticSnowDrift(
          isDark,
          STATIC_DRIFT_HEIGHT_PX * 0.62,
          1.7,
          3.8,
          2.1,
          isDark ? 0.65 : 0.78,
        );
      }

      if (showSnowman) {
        drawSnowmanSequence(snowmanProgress, isDark, isMobile);
      }
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.clearTimeout(initialScanTimer);
      window.clearTimeout(lateScanTimer);
      if (resizeTimeoutId !== undefined) {
        window.clearTimeout(resizeTimeoutId);
      }
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, { capture: true });
    };
  }, [flakeCount, showStaticSnow, showCardSnow, showSnowman]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
};
