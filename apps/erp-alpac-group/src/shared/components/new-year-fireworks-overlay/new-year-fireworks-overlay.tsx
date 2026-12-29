import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

export interface NewYearFireworksOverlayHandle {
  burstConfetti: (x: number, y: number) => void;
}

interface NewYearFireworksOverlayProps {
  isPaused?: boolean;
  ref?: Ref<NewYearFireworksOverlayHandle>;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  spin: number;
  life: number;
  maxLife: number;
  width: number;
  height: number;
  color: string;
}

interface AmbientStar {
  /** Posición relativa (0..1) para conservarse al redimensionar */
  nx: number;
  ny: number;
  radius: number;
  baseOpacity: number;
  phase: number;
  speed: number;
}

// ─── Fuego artificial "2027" (módulo propio con capa canvas dedicada) ───

type Pt = [number, number];

interface YearSpark {
  cx: number;
  cy: number;
  tx: number;
  ty: number;
  age: number;
  dur: number;
  life: number;
  s: number;
  ph: number;
  k: number;
  h: Pt[];
}

interface YearEmber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  k: number;
}

interface YearRocket {
  i: number;
  x: number;
  y: number;
  t: number;
  size: number;
  left: number;
}

const YEAR_GOLD_BRIGHT = "#ffe9a8";
const YEAR_GOLD = "#ffbe45";
const YEAR_EMBER = "#ff7a1f";

const zeroGlyph: Pt[] = Array.from({ length: 31 }, (_, i): Pt => {
  const a = (i / 30) * Math.PI * 2;
  return [0.43 + Math.sin(a) * 0.43, 0.5 - Math.cos(a) * 0.5];
});
const twoGlyph: Pt[] = [
  [0, 0.24],
  [0.1, 0.07],
  [0.3, 0],
  [0.58, 0],
  [0.78, 0.08],
  [0.86, 0.24],
  [0.79, 0.42],
  [0.55, 0.6],
  [0.25, 0.79],
  [0, 1],
  [0.86, 1],
];
const sevenGlyph: Pt[] = [
  [0, 0],
  [0.88, 0],
  [0.62, 0.33],
  [0.43, 0.66],
  [0.32, 1],
];
const YEAR_GLYPHS = [twoGlyph, zeroGlyph, twoGlyph, sevenGlyph];

const makeGlowSprite = (color: string) => {
  const s = document.createElement("canvas");
  s.width = s.height = 64;
  const g = s.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "#ffffff");
  r.addColorStop(0.12, color);
  r.addColorStop(0.35, `${color}44`);
  r.addColorStop(1, `${color}00`);
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return s;
};

const createFireworks2027 = (canvas: HTMLCanvasElement) => {
  const ctx = canvas.getContext("2d")!;
  const sprites: Record<string, HTMLCanvasElement> = {};
  for (const c of [YEAR_GOLD_BRIGHT, YEAR_GOLD, YEAR_EMBER]) {
    sprites[c] = makeGlowSprite(c);
  }

  let width = 0;
  let height = 0;
  let sparks: YearSpark[] = [];
  let embers: YearEmber[] = [];
  let rockets: YearRocket[] = [];

  const dot = (x: number, y: number, r: number, color: string, alpha: number) => {
    if (alpha <= 0) return;
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.drawImage(sprites[color], x - r, y - r, r * 2, r * 2);
  };

  const tail = (h: Pt[], color: string, w: number, alpha: number) => {
    ctx.strokeStyle = color;
    for (let i = 1; i < h.length; i++) {
      const q = i / h.length;
      ctx.globalAlpha = Math.max(0, alpha * q * q);
      ctx.lineWidth = w * q;
      ctx.beginPath();
      ctx.moveTo(h[i - 1][0], h[i - 1][1]);
      ctx.lineTo(h[i][0], h[i][1]);
      ctx.stroke();
    }
  };

  const explodeDigit = (r: YearRocket) => {
    const glyph = YEAR_GLYPHS[r.i];
    const gw = r.size * 0.62;
    const ox = r.x - gw / 2;
    const top = r.y - r.size / 2;
    const k = Math.max(0.55, r.size / 150);
    const lengths = glyph.slice(1).map((p, i) =>
      Math.hypot(
        ((p[0] - glyph[i][0]) * gw) / 0.86,
        (p[1] - glyph[i][1]) * r.size,
      ),
    );
    const total = lengths.reduce((a, b) => a + b, 0);
    const n = Math.max(1, Math.round(total / (2.2 * k)));

    for (let p = 0; p <= n; p++) {
      let s = (p / n) * total;
      let j = 0;
      while (j < lengths.length - 1 && s > lengths[j]) s -= lengths[j++];
      const f = s / lengths[j];
      const a = glyph[j];
      const b = glyph[j + 1];
      sparks.push({
        cx: r.x,
        cy: r.y,
        tx: ox + ((a[0] + (b[0] - a[0]) * f) * gw) / 0.86 + rand(-2.2, 2.2) * k,
        ty: top + (a[1] + (b[1] - a[1]) * f) * r.size + rand(-2.2, 2.2) * k,
        age: 0,
        dur: rand(0.65, 0.85),
        life: rand(3.4, 4.8),
        s: rand(0.95, 1.7),
        ph: rand(0, 9),
        k,
        h: [],
      });
    }
    dot(r.x, r.y, 75 * k, YEAR_GOLD, 0.8);
  };

  return {
    resize(w: number, h: number, dpr: number) {
      width = w;
      height = h;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },

    clear() {
      rockets = [];
      sparks = [];
      embers = [];
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, width, height);
    },

    /** Lanza los cuatro cohetes del 2027 centrados en (cx, cy) */
    launch(cx: number, cy: number, totalWidth: number) {
      const size = totalWidth / 3.14;
      const gw = size * 0.62;
      const gap = size * 0.22;
      const x0 = cx - (gw * 4 + gap * 3) / 2;
      YEAR_GLYPHS.forEach((_, i) => {
        rockets.push({
          i,
          x: x0 + i * (gw + gap) + gw / 2,
          y: cy,
          t: -i * 0.18,
          size,
          left: 0.85,
        });
      });
    },

    step(dt: number) {
      if (dt <= 0) return;

      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 1;
      ctx.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.72, dt * 60)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      rockets = rockets.filter((r) => {
        r.t += dt;
        const q = r.t / r.left;
        if (q < 0) return true;
        if (q >= 1) {
          explodeDigit(r);
          return false;
        }
        const y = height - (height - r.y) * (1 - (1 - q) * (1 - q));
        const x = r.x + Math.sin(q * 18 + r.i) * 1.5;
        dot(x, y, 7, YEAR_GOLD_BRIGHT, 1);
        embers.push({
          x,
          y,
          vx: rand(-12, 12),
          vy: rand(30, 90),
          life: rand(0.2, 0.6),
          max: 0.6,
          color: YEAR_GOLD,
          k: 1,
        });
        return true;
      });

      for (const p of sparks) {
        p.age += dt;
        if (p.age > p.life) continue;
        const e = 1 - Math.pow(1 - Math.min(1, p.age / p.dur), 4);
        const fall = Math.max(0, p.age - 2.3);
        const x = p.cx + (p.tx - p.cx) * e;
        const y =
          p.cy +
          (p.ty - p.cy) * e +
          (e * p.age * 1.5 + fall * fall * 14) * p.k;
        p.h.push([x, y]);
        if (p.h.length > (fall > 0 ? 16 : 9)) p.h.shift();

        const color =
          p.age < 0.5 ? YEAR_GOLD_BRIGHT : p.age < 3 ? YEAR_GOLD : YEAR_EMBER;
        const fade = Math.min(1, (p.life - p.age) / 1.3);
        // Parpadeo suave por debajo de 3 Hz (accesibilidad de destellos)
        const twinkle =
          p.age < 1 ? 1 : 0.6 + 0.4 * Math.sin(p.age * 11 + p.ph);
        tail(p.h, color, 1.6 * p.s * p.k, fade * 0.55);
        dot(x, y, 6.5 * p.s * p.k, color, fade * twinkle);

        if (p.age > 1.2 && Math.random() < dt * 2.2) {
          dot(
            x + rand(-5, 5),
            y + rand(-5, 5),
            rand(4, 8) * p.k,
            YEAR_GOLD_BRIGHT,
            fade,
          );
        }
        if (p.age > 1.5 && Math.random() < dt * 0.8) {
          embers.push({
            x,
            y,
            vx: rand(-8, 8),
            vy: rand(0, 25),
            life: rand(0.6, 1.4),
            max: 1.4,
            color: YEAR_EMBER,
            k: p.k,
          });
        }
      }
      sparks = sparks.filter((p) => p.age <= p.life);

      for (const m of embers) {
        m.life -= dt;
        if (m.life <= 0) continue;
        m.vy += 75 * dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        dot(m.x, m.y, 4.5 * m.k, m.color, m.life / m.max);
      }
      embers = embers.filter((m) => m.life > 0);
      ctx.globalAlpha = 1;
    },
  };
};

type Fireworks2027Controller = ReturnType<typeof createFireworks2027>;

// ─── Fondo general del login ───

const GOLD_PALETTES = [
  ["#FDE68A", "#FCD34D", "#FBBF24", "#F59E0B", "#FEF3C7"],
  ["#FFFBEB", "#FEF3C7", "#FDE68A", "#FCD34D"],
  ["#FBBF24", "#F59E0B", "#FCD34D", "#FEF08A"],
];

const ACCENT_PALETTE = ["#FDE68A", "#FDA4AF", "#FBCFE8", "#FCD34D"];
const CONFETTI_COLORS = [
  "#FDE68A",
  "#FCD34D",
  "#FBBF24",
  "#F59E0B",
  "#FEF3C7",
  "#D97706",
  "#FDA4AF",
];

const ROCKET_GRAVITY = 320;
const PARTICLE_GRAVITY = 95;
const CONFETTI_GRAVITY = 260;
const MAX_PARTICLES = 700;
const MAX_CONFETTI = 320;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

const pickPalette = (): string[] =>
  Math.random() < 0.18
    ? ACCENT_PALETTE
    : GOLD_PALETTES[Math.floor(Math.random() * GOLD_PALETTES.length)];

/**
 * Elige puntos de explosión alrededor de la card del login para no tapar el formulario.
 */
const pickBurstPoint = (
  width: number,
  height: number,
): { x: number; targetY: number } => {
  // Ancho aproximado de la card en desktop (~22rem–26rem + margen de seguridad)
  const sideSpace = (width - 440) / 2;

  if (width >= 768 && sideSpace > 150) {
    const fromLeft = Math.random() < 0.5;
    const minX = fromLeft ? sideSpace * 0.28 : width - sideSpace * 0.85;
    const maxX = fromLeft ? sideSpace * 0.85 : width - sideSpace * 0.28;
    return {
      x: rand(minX, Math.max(minX + 20, maxX)),
      targetY: rand(height * 0.14, height * 0.72),
    };
  }

  // En pantallas donde la card ocupa casi todo el ancho: cielo superior / inferior
  if (Math.random() < 0.7) {
    return {
      x: rand(width * 0.12, width * 0.88),
      targetY: rand(height * 0.06, height * 0.12),
    };
  }

  return {
    x: rand(width * 0.12, width * 0.88),
    targetY: rand(height * 0.88, height * 0.93),
  };
};

/**
 * Franja vertical libre para los 4 cohetes del "2027": como suben desde el borde
 * inferior hasta su punto de explosión, necesitan un pasillo lateral libre de la card.
 */
const getYearLaunchTarget = (
  width: number,
  height: number,
  side: "left" | "right",
): { cx: number; cy: number; totalWidth: number } | null => {
  // Mitad de la card (~208 px) + margen de seguridad lateral
  const innerLimit = width / 2 - 235;
  const outerMargin = 16;
  const flankWidth = innerLimit - outerMargin;

  // Solo se lanza cuando los 4 cohetes caben enteros fuera de la card
  if (flankWidth < 230) return null;

  const totalWidth = Math.min(340, flankWidth - 16);
  const cx =
    side === "left"
      ? outerMargin + flankWidth / 2
      : width - outerMargin - flankWidth / 2;

  return {
    cx,
    cy: rand(height * 0.2, height * 0.32),
    totalWidth,
  };
};

const createAmbientStars = (count: number): AmbientStar[] =>
  Array.from({ length: count }, () => ({
    nx: Math.random(),
    ny: Math.random(),
    radius: rand(0.8, 1.8),
    baseOpacity: rand(0.2, 0.55),
    phase: rand(0, Math.PI * 2),
    speed: rand(0.45, 0.85),
  }));

export const NewYearFireworksOverlay = ({
  isPaused = false,
  ref,
}: NewYearFireworksOverlayProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const yearCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const yearFxRef = useRef<Fireworks2027Controller | null>(null);
  const yearCanvasSizeRef = useRef<{ w: number; h: number; dpr: number } | null>(
    null,
  );

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  const rocketsRef = useRef<Rocket[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const confettiRef = useRef<ConfettiPiece[]>([]);
  const starsRef = useRef<AmbientStar[] | null>(null);
  const nextLaunchRef = useRef<number>(0.4);
  const nextTextLaunchRef = useRef<number>(1.8);
  const nextTextSideRef = useRef<"left" | "right">("left");
  const elapsedRef = useRef<number>(0);

  useImperativeHandle(
    ref,
    () => ({
      burstConfetti: (x: number, y: number) => {
        if (isPaused || prefersReducedMotion) return;

        const count = 56;
        for (let i = 0; i < count; i++) {
          const angle = rand(0, Math.PI * 2);
          const speed = rand(70, 250);
          const life = rand(1.8, 2.4);

          confettiRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 70,
            rotation: rand(0, Math.PI * 2),
            spin: rand(-6, 6),
            life,
            maxLife: life,
            width: rand(3.2, 5.5),
            height: rand(2, 3.2),
            color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          });
        }

        if (confettiRef.current.length > MAX_CONFETTI) {
          confettiRef.current.splice(0, confettiRef.current.length - MAX_CONFETTI);
        }
      },
    }),
    [isPaused, prefersReducedMotion],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event: MediaQueryListEvent) =>
      setPrefersReducedMotion(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const yearCanvas = yearCanvasRef.current;
    if (!canvas || !yearCanvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!yearFxRef.current) {
      yearFxRef.current = createFireworks2027(yearCanvas);
    }
    const yearFx = yearFxRef.current;

    if (!starsRef.current) {
      const isCompact = window.innerWidth < 640;
      starsRef.current = createAmbientStars(isCompact ? 26 : 48);
    }
    const stars = starsRef.current;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const launchRocket = () => {
      const { x, targetY } = pickBurstPoint(width, height);
      const palette = pickPalette();
      const startY = height + 12;
      const vx = rand(-22, 22);
      const vy = -Math.sqrt(
        2 * ROCKET_GRAVITY * Math.max(60, startY - targetY),
      );

      rocketsRef.current.push({
        x,
        y: startY,
        vx,
        vy,
        targetY,
        color: palette[Math.floor(Math.random() * palette.length)],
        trail: [],
      });
    };

    const launchYearFirework = () => {
      const side = nextTextSideRef.current;
      nextTextSideRef.current = side === "left" ? "right" : "left";

      const target = getYearLaunchTarget(width, height, side);
      if (!target) return;
      yearFx.launch(target.cx, target.cy, target.totalWidth);
    };

    const explode = (rocket: Rocket) => {
      const palette = pickPalette();
      const count = width < 640 ? 40 : 62;
      const maxSpeed = Math.min(
        165,
        Math.max(85, Math.min(width, height) * 0.17),
      );

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + rand(-0.08, 0.08);
        const speedFactor = i % 3 === 0 ? rand(0.45, 0.65) : rand(0.85, 1.05);
        const speed = maxSpeed * speedFactor;
        const life = rand(1.7, 2.5);

        particlesRef.current.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life,
          maxLife: life,
          size: rand(1.1, 2.1),
          color: palette[i % palette.length],
        });
      }

      if (particlesRef.current.length > MAX_PARTICLES) {
        particlesRef.current.splice(
          0,
          particlesRef.current.length - MAX_PARTICLES,
        );
      }
    };

    const drawStaticFestiveScene = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#FDE68A";
      for (const star of stars) {
        ctx.globalAlpha = star.baseOpacity * 0.85;
        ctx.beginPath();
        ctx.arc(star.nx * width, star.ny * height, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 3; i++) {
        const { x, targetY } = pickBurstPoint(width, height);
        const palette = GOLD_PALETTES[i % GOLD_PALETTES.length];
        const radius = Math.min(
          95,
          Math.max(55, Math.min(width, height) * 0.11),
        );

        for (let p = 0; p < 28; p++) {
          const angle = (p / 28) * Math.PI * 2;
          const distance = radius * (p % 2 === 0 ? 1 : 0.65);
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = palette[p % palette.length];
          ctx.beginPath();
          ctx.arc(
            x + Math.cos(angle) * distance,
            targetY + Math.sin(angle) * distance,
            1.6,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const renderFrame = (dt: number) => {
      elapsedRef.current += dt;
      ctx.clearRect(0, 0, width, height);

      // Estrellas doradas de fondo
      ctx.fillStyle = "#FDE68A";
      for (const star of stars) {
        ctx.globalAlpha =
          star.baseOpacity *
          (0.75 +
            0.25 * Math.sin(elapsedRef.current * star.speed + star.phase));
        ctx.beginPath();
        ctx.arc(star.nx * width, star.ny * height, star.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.globalCompositeOperation = "lighter";

      // Cohetes
      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.vy += ROCKET_GRAVITY * dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;

        if (r.trail.length > 1) {
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 1.6;
          ctx.lineCap = "round";
          for (let t = 1; t < r.trail.length; t++) {
            ctx.globalAlpha = (t / r.trail.length) * 0.55;
            ctx.beginPath();
            ctx.moveTo(r.trail[t - 1].x, r.trail[t - 1].y);
            ctx.lineTo(r.trail[t].x, r.trail[t].y);
            ctx.stroke();
          }
        }

        ctx.globalAlpha = 0.9;
        ctx.fillStyle = "#FEF3C7";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 1.8, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -30) {
          explode(r);
          rocketsRef.current.splice(i, 1);
        }
      }

      // Partículas de fuegos artificiales con desvanecimiento suave
      const drag = Math.pow(0.985, dt * 60);
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.life -= dt;
        if (p.life <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        p.vx *= drag;
        p.vy = p.vy * drag + PARTICLE_GRAVITY * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const ratio = Math.min(1, p.life / p.maxLife);
        const alpha = ratio * ratio * 0.9;

        ctx.globalAlpha = alpha * 0.18;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";

      // Confeti manual (papeles dorados girando y cayendo)
      const confettiDrag = Math.pow(0.975, dt * 60);
      for (let i = confettiRef.current.length - 1; i >= 0; i--) {
        const c = confettiRef.current[i];
        c.life -= dt;
        if (c.life <= 0) {
          confettiRef.current.splice(i, 1);
          continue;
        }

        c.vx *= confettiDrag;
        c.vy = c.vy * confettiDrag + CONFETTI_GRAVITY * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rotation += c.spin * dt;

        const ratio = Math.max(0, c.life / c.maxLife);
        ctx.globalAlpha = ratio < 0.35 ? ratio / 0.35 : 1;
        ctx.fillStyle = c.color;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rotation);
        // Simula el giro del papel al caer modulando su ancho visible
        const visibleWidth = Math.max(
          0.8,
          c.width * Math.abs(Math.cos(c.rotation)),
        );
        ctx.fillRect(-visibleWidth / 2, -c.height / 2, visibleWidth, c.height);
        ctx.restore();
      }

      ctx.globalAlpha = 1;

      if (dt > 0) {
        nextLaunchRef.current -= dt;
        if (nextLaunchRef.current <= 0) {
          launchRocket();
          nextLaunchRef.current = rand(1.6, 2.8);
        }

        // El 2027 solo corre su reloj cuando cabe completo fuera de la card
        const targetPreview = getYearLaunchTarget(
          width,
          height,
          nextTextSideRef.current,
        );
        if (targetPreview) {
          nextTextLaunchRef.current -= dt;
          if (nextTextLaunchRef.current <= 0) {
            launchYearFirework();
            nextTextLaunchRef.current = rand(12, 15);
          }
        }
      }
    };

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Solo redimensiona (y limpia) la capa 2027 si cambió el tamaño real:
      // así al pausar/reanudar se conserva intacto el frame congelado.
      const lastSize = yearCanvasSizeRef.current;
      if (!lastSize || lastSize.w !== width || lastSize.h !== height || lastSize.dpr !== dpr) {
        yearFx.resize(width, height, dpr);
        yearCanvasSizeRef.current = { w: width, h: height, dpr };
      }

      if (isPaused || prefersReducedMotion) {
        if (prefersReducedMotion) {
          drawStaticFestiveScene();
        } else {
          renderFrame(0);
        }
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    if (prefersReducedMotion) {
      yearFx.clear();
      drawStaticFestiveScene();
      return () => {
        window.removeEventListener("resize", resizeCanvas);
      };
    }

    let rafId: number | null = null;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      renderFrame(dt);
      yearFx.step(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null || isPaused || document.hidden) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (isPaused) {
      // No se toca yearFx: conserva los píxeles exactos del último frame dibujado
      renderFrame(0);
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isPaused, prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
      <canvas
        ref={yearCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
      />
    </div>
  );
};
