import { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  phase: number;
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
const SNOWMAN_BUILD_DURATION_SEC = 9;
const CARD_SNOW_BUILD_DURATION_SEC = 10;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOutQuad = (t: number) => {
  const c = clamp01(t);
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
};

export const SnowfallOverlay = ({
  flakeCount = 60,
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

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let lastFrameAt = performance.now();
    let lastSurfaceScanAt = 0;
    let surfaces: SnowSurface[] = [];

    // Si ya se armó en este login, queda armado; si es login nuevo, rueda y se arma una vez
    const alreadyBuilt =
      typeof window !== "undefined" &&
      window.sessionStorage.getItem(SNOWMAN_BUILT_STORAGE_KEY) === "1";
    let snowmanProgress = alreadyBuilt ? 1 : 0;
    let cardSnowProgress = 0;
    let markedBuilt = alreadyBuilt;

    const scanCardSurfaces = () => {
      const cards = document.querySelectorAll<HTMLElement>('[data-snow-card="true"]');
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
      scanCardSurfaces();
    };

    const onScroll = () => {
      scanCardSurfaces();
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });

    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.3 + 1.1,
      speedY: Math.random() * 0.85 + 0.45,
      speedX: Math.random() * 0.4 - 0.2,
      opacity: Math.random() * 0.45 + 0.35,
      phase: Math.random() * Math.PI * 2,
    }));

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

      const step = Math.max(16, Math.floor(width / 64));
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

    const drawCardSnowCaps = (progress: number, isDark: boolean, isMobile: boolean) => {
      if (progress <= 0.01 || surfaces.length === 0) return;

      const eased = easeOutCubic(progress);
      const capHeight = (isMobile ? 4.5 : 6) * eased;
      const fill = isDark
        ? `rgba(248, 250, 252, ${(0.85 * eased).toFixed(3)})`
        : `rgba(224, 242, 254, ${(0.92 * eased).toFixed(3)})`;
      const highlight = isDark
        ? `rgba(255, 255, 255, ${(0.95 * eased).toFixed(3)})`
        : `rgba(147, 197, 253, ${(0.7 * eased).toFixed(3)})`;

      for (const s of surfaces) {
        if (s.width < 24) continue;
        const segments = Math.max(4, Math.min(8, Math.floor(s.width / 34)));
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
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = highlight;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    };

    const drawRollingSnowball = (
      cx: number,
      cy: number,
      radius: number,
      rotation: number,
      alpha: number,
      isDark: boolean,
    ) => {
      if (radius <= 0.5 || alpha <= 0.01) return;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, cy);

      const grad = ctx.createRadialGradient(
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

      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.rotate(rotation);
      ctx.fillStyle = isDark
        ? "rgba(148, 163, 184, 0.35)"
        : "rgba(125, 175, 235, 0.35)";
      ctx.beginPath();
      ctx.arc(radius * 0.42, 0, Math.max(1.5, radius * 0.12), 0, Math.PI * 2);
      ctx.arc(
        -radius * 0.35,
        radius * 0.25,
        Math.max(1.2, radius * 0.09),
        0,
        Math.PI * 2,
      );
      ctx.fill();

      ctx.restore();
    };

    const drawSnowmanSequence = (progress: number, isDark: boolean, isMobile: boolean) => {
      if (progress <= 0.005) return;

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
      drawRollingSnowball(x1, y1, radius1, (x1 - startX1) / r1, Math.min(1, progress * 8), isDark);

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
        drawRollingSnowball(x2, y2, radius2, (x2 - startX2) / r2, 1, isDark);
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
        drawRollingSnowball(x3, y3, radius3, (x3 - startX3) / r3, 1, isDark);
      }

      // 4) Detalles del muñeco de nieve escalados proporcionalmente
      if (progress > 0.82) {
        const detailAlpha = easeOutCubic((progress - 0.82) / 0.18);
        ctx.save();
        ctx.globalAlpha = detailAlpha;
        ctx.translate(targetX, groundY);
        ctx.scale(scale, scale);

        const localBaseY = -28 + 3;
        const localTorsoY = localBaseY - 28 - 20 + 6;
        const localHeadY = localTorsoY - 20 - 13.5 + 5;

        ctx.strokeStyle = "#78350F";
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-18, localTorsoY - 2);
        ctx.lineTo(-38, localTorsoY - 12);
        ctx.moveTo(-31, localTorsoY - 8);
        ctx.lineTo(-35, localTorsoY - 17);
        ctx.moveTo(18, localTorsoY - 2);
        ctx.lineTo(38, localTorsoY - 12);
        ctx.moveTo(31, localTorsoY - 8);
        ctx.lineTo(35, localTorsoY - 17);
        ctx.stroke();

        ctx.fillStyle = "#DC2626";
        ctx.beginPath();
        ctx.roundRect(-15, localHeadY + 10.5, 30, 6, 3);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(4, localHeadY + 14.5, 6, 14, 2.5);
        ctx.fill();

        ctx.fillStyle = "#1E293B";
        for (const dy of [-6, 1.5, 9]) {
          ctx.beginPath();
          ctx.arc(0, localTorsoY + dy, 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(-4.5, localHeadY - 2.5, 1.8, 0, Math.PI * 2);
        ctx.arc(4.5, localHeadY - 2.5, 1.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#F97316";
        ctx.beginPath();
        ctx.moveTo(0, localHeadY + 0.5);
        ctx.lineTo(11, localHeadY + 3);
        ctx.lineTo(0, localHeadY + 4.2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#1E293B";
        for (const [dx, dy] of [
          [-5, 5],
          [-2.5, 6.8],
          [0, 7.2],
          [2.5, 6.8],
          [5, 5],
        ]) {
          ctx.beginPath();
          ctx.arc(dx, localHeadY + dy, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = "#0F172A";
        ctx.beginPath();
        ctx.roundRect(-14, localHeadY - 15.5, 28, 4, 2);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(-9, localHeadY - 30.5, 18, 16, 2.5);
        ctx.fill();
        ctx.fillStyle = "#DC2626";
        ctx.fillRect(-9, localHeadY - 19, 18, 3);

        ctx.restore();
      }
    };

    const render = (now: number) => {
      const dt = Math.min((now - lastFrameAt) / 1000, 0.1);
      lastFrameAt = now;

      if ((showStaticSnow || showCardSnow) && now - lastSurfaceScanAt > 600) {
        scanCardSurfaces();
        lastSurfaceScanAt = now;
      }

      if (showCardSnow && cardSnowProgress < 1) {
        cardSnowProgress = Math.min(1, cardSnowProgress + dt / CARD_SNOW_BUILD_DURATION_SEC);
      }

      if (showSnowman && snowmanProgress < 1) {
        snowmanProgress = Math.min(1, snowmanProgress + dt / SNOWMAN_BUILD_DURATION_SEC);
        if (snowmanProgress >= 1 && !markedBuilt && typeof window !== "undefined") {
          window.sessionStorage.setItem(SNOWMAN_BUILT_STORAGE_KEY, "1");
          markedBuilt = true;
        }
      }

      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");
      const isMobile = width < 640;
      const baseRgb = isDark ? "255, 255, 255" : "125, 175, 235";
      const activeFlakeLimit = isMobile ? Math.min(flakes.length, 28) : flakes.length;

      // Copos cayendo suavemente
      for (let i = 0; i < activeFlakeLimit; i++) {
        const flake = flakes[i];
        flake.phase += 0.012;
        flake.y += flake.speedY;
        flake.x += flake.speedX + Math.sin(flake.phase) * 0.35;

        if (flake.y > height + flake.radius) {
          flake.y = -flake.radius;
          flake.x = Math.random() * width;
        }
        if (flake.x > width + flake.radius) {
          flake.x = -flake.radius;
        } else if (flake.x < -flake.radius) {
          flake.x = width + flake.radius;
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${baseRgb}, ${flake.opacity})`;
        ctx.fill();
      }

      // Nieve sutil acumulándose solo arriba de las cards
      if (showCardSnow) {
        drawCardSnowCaps(cardSnowProgress, isDark, isMobile);
      }

      // Banco inferior opcional (desactivado en Dashboard)
      if (showStaticSnow) {
        drawStaticSnowDrift(isDark, STATIC_DRIFT_HEIGHT_PX, 2.2, 4.6, 0.6, isDark ? 0.35 : 0.5);
        drawStaticSnowDrift(isDark, STATIC_DRIFT_HEIGHT_PX * 0.62, 1.7, 3.8, 2.1, isDark ? 0.65 : 0.78);
      }

      if (showSnowman) {
        drawSnowmanSequence(snowmanProgress, isDark, isMobile);
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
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
