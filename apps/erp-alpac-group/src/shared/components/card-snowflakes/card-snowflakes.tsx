import { useMemo } from "react";
import { motion } from "framer-motion";

interface FloatingFlake {
  id: number;
  left: number;
  top: number;
  size: number;
  dx1: number;
  dx2: number;
  dy1: number;
  dy2: number;
  rotateTo: number;
  duration: number;
  delay: number;
  opacity: number;
  color: string;
}

const FLAKE_COLORS = ["#93C5FD", "#BFDBFE", "#BAE6FD", "#CBD5E1"];

export const CardSnowflakes = ({ count = 18 }: { count?: number }) => {
  const flakes = useMemo<FloatingFlake[]>(
    () =>
      Array.from({ length: count }, (_, id) => ({
        id,
        left: Math.random() * 92 + 4,
        top: Math.random() * 90 + 5,
        size: Math.random() * 10 + 10,
        dx1: (Math.random() - 0.5) * 44,
        dx2: (Math.random() - 0.5) * 44,
        dy1: (Math.random() - 0.5) * 38,
        dy2: (Math.random() - 0.5) * 38,
        rotateTo: (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 240),
        duration: 9 + Math.random() * 8,
        delay: Math.random() * 3,
        opacity: 0.25 + Math.random() * 0.28,
        color: FLAKE_COLORS[id % FLAKE_COLORS.length],
      })),
    [count],
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {flakes.map((flake) => (
        <motion.svg
          key={flake.id}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            position: "absolute",
            left: `${flake.left}%`,
            top: `${flake.top}%`,
            width: flake.size,
            height: flake.size,
          }}
          initial={{ x: 0, y: 0, rotate: 0, opacity: flake.opacity }}
          animate={{
            x: [0, flake.dx1, flake.dx2, 0],
            y: [0, flake.dy1, flake.dy2, 0],
            rotate: [0, flake.rotateTo],
            opacity: [
              flake.opacity * 0.7,
              flake.opacity,
              flake.opacity * 0.8,
              flake.opacity * 0.7,
            ],
          }}
          transition={{
            duration: flake.duration,
            delay: flake.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <g
            stroke={flake.color}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="2" x2="12" y2="22" />
            <line x1="3.34" y1="7" x2="20.66" y2="17" />
            <line x1="20.66" y1="7" x2="3.34" y2="17" />
            <path d="M9.5 4.5 L12 7 L14.5 4.5" />
            <path d="M9.5 19.5 L12 17 L14.5 19.5" />
            <path d="M4.5 10.2 L7.5 9.4 L6.7 6.4" />
            <path d="M19.5 13.8 L16.5 14.6 L17.3 17.6" />
            <path d="M17.3 6.4 L16.5 9.4 L19.5 10.2" />
            <path d="M6.7 17.6 L7.5 14.6 L4.5 13.8" />
          </g>
        </motion.svg>
      ))}
    </div>
  );
};
