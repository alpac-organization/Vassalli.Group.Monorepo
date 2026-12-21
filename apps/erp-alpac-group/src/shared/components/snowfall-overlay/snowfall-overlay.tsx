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

interface SnowfallOverlayProps {
  flakeCount?: number;
  showStaticSnow?: boolean;
  showSnowman?: boolean;
}

export const SNOWMAN_BUILT_STORAGE_KEY = "erp_snowman_built_shown";

const STATIC_DRIFT_HEIGHT_PX = 48;
const SNOWMAN_BUILD_DURATION_SEC = 8.5;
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
    const getIsDark = () =>
      document.documentElement.getAttribute("data-theme") === "dark" ||
      document.documentElement.classList.contains("dark");

    let isDarkCached = getIsDark();
    let resizeTimeoutId: number | undefined;

    // Canvas offscreen para cachear el muñeco, el árbol de navidad y el sprite de copo
    let snowmanCacheCanvas: HTMLCanvasElement | null = null;
    let snowmanCacheKey = "";
    let treeCacheCanvas: HTMLCanvasElement | null = null;
    let treeCacheScale = 0;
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
        sctx.strokeStyle = isDark ? "#FFFFFF" : "#93C5FD";
        sctx.lineWidth = 1.75;
        sctx.lineCap = "round";
        if (!isDark) {
          sctx.shadowColor = "rgba(100, 116, 139, 0.35)";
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
    let markedBuilt = alreadyBuilt;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      snowmanCacheCanvas = null;
      snowmanCacheKey = "";
      treeCacheCanvas = null;
      treeCacheScale = 0;
    };

    const onResize = () => {
      if (resizeTimeoutId !== undefined) {
        window.clearTimeout(resizeTimeoutId);
      }
      resizeTimeoutId = window.setTimeout(resize, 120);
    };

    // Observar cambios de tema (dark/light) sin leer DOM en cada frame
    const themeObserver = new MutationObserver(() => {
      const nextDark = getIsDark();
      if (nextDark !== isDarkCached) {
        isDarkCached = nextDark;
        snowmanCacheCanvas = null;
        snowmanCacheKey = "";
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    resize();
    window.addEventListener("resize", onResize, { passive: true });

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

    const drawChristmasTree = (progress: number, isMobile: boolean) => {
      if (progress <= 0.005) return;
      const scale = isMobile ? 0.72 : 1;
      const spriteW = Math.ceil(120 * scale);
      const spriteH = Math.ceil(160 * scale);

      if (!treeCacheCanvas || treeCacheScale !== scale) {
        const off = document.createElement("canvas");
        off.width = spriteW;
        off.height = spriteH;
        const octx = off.getContext("2d");
        if (octx) {
          octx.save();
          octx.translate(spriteW / 2, spriteH);
          octx.scale(scale, scale);

          // Sombra en la base
          octx.fillStyle = "rgba(15, 23, 42, 0.12)";
          octx.beginPath();
          octx.ellipse(0, -3, 36, 5, 0, 0, Math.PI * 2);
          octx.fill();

          // Tronco
          octx.fillStyle = "#78350F";
          octx.beginPath();
          octx.roundRect(-8, -24, 16, 22, 2);
          octx.fill();

          // Capas del pino (de abajo hacia arriba)
          const tiers = [
            { yBase: -20, yTop: -68, halfW: 48, c1: "#15803D", c2: "#166534" },
            { yBase: -52, yTop: -98, halfW: 38, c1: "#16A34A", c2: "#15803D" },
            { yBase: -82, yTop: -128, halfW: 26, c1: "#22C55E", c2: "#16A34A" },
          ];

          for (const t of tiers) {
            const grad = octx.createLinearGradient(0, t.yTop, 0, t.yBase);
            grad.addColorStop(0, t.c1);
            grad.addColorStop(1, t.c2);
            octx.fillStyle = grad;
            octx.beginPath();
            octx.moveTo(0, t.yTop);
            octx.lineTo(t.halfW, t.yBase);
            octx.quadraticCurveTo(0, t.yBase + 6, -t.halfW, t.yBase);
            octx.closePath();
            octx.fill();
          }

          // Esferas navideñas
          const ornaments = [
            { x: -18, y: -32, color: "#EF4444" },
            { x: 16, y: -36, color: "#F59E0B" },
            { x: 0, y: -48, color: "#3B82F6" },
            { x: -14, y: -64, color: "#F59E0B" },
            { x: 13, y: -70, color: "#EF4444" },
            { x: -5, y: -92, color: "#EC4899" },
            { x: 8, y: -102, color: "#F59E0B" },
          ];
          for (const orb of ornaments) {
            octx.fillStyle = orb.color;
            octx.beginPath();
            octx.arc(orb.x, orb.y, 3.8, 0, Math.PI * 2);
            octx.fill();
            octx.fillStyle = "rgba(255,255,255,0.6)";
            octx.beginPath();
            octx.arc(orb.x - 1.1, orb.y - 1.1, 1.1, 0, Math.PI * 2);
            octx.fill();
          }

          // Estrella en la punta
          octx.fillStyle = "#FACC15";
          octx.beginPath();
          const starY = -134;
          for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? 9 : 4;
            const angle = (i * Math.PI) / 5 - Math.PI / 2;
            const sx = Math.cos(angle) * r;
            const sy = starY + Math.sin(angle) * r;
            if (i === 0) octx.moveTo(sx, sy);
            else octx.lineTo(sx, sy);
          }
          octx.closePath();
          octx.fill();

          octx.restore();
        }
        treeCacheCanvas = off;
        treeCacheScale = scale;
      }

      const targetX = isMobile
        ? 46
        : Math.max(100, width - Math.min(130, width * 0.12));
      const appear = easeOutCubic(Math.min(1, progress * 3));

      ctx.save();
      ctx.globalAlpha = appear;
      ctx.drawImage(
        treeCacheCanvas,
        Math.round(targetX - spriteW / 2),
        Math.round(height - spriteH * appear),
        spriteW,
        Math.round(spriteH * appear),
      );
      ctx.restore();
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
        if (isDark) {
          drawSnowmanSequence(snowmanProgress, isDark, isMobile);
        } else {
          drawChristmasTree(snowmanProgress, isMobile);
        }
      }
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      if (resizeTimeoutId !== undefined) {
        window.clearTimeout(resizeTimeoutId);
      }
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [flakeCount, showStaticSnow, showSnowman]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
    />
  );
};
