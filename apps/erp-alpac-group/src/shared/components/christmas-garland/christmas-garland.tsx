export const ChristmasGarland = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-20 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 420 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="h-11 w-full sm:h-12 drop-shadow-[0_3px_6px_rgba(0,0,0,0.22)]"
      >
        {/* Sombra trasera de guirnalda de pino */}
        <path
          d="M-6 4 Q105 38 210 12 Q315 38 426 4"
          stroke="#052E16"
          strokeWidth="16"
          strokeLinecap="round"
        />
        {/* Capa media verde bosque */}
        <path
          d="M-6 3 Q105 35 210 10 Q315 35 426 3"
          stroke="#14532D"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Capa frontal verde pino con textura */}
        <path
          d="M-6 2 Q105 33 210 9 Q315 33 426 2"
          stroke="#16A34A"
          strokeWidth="7"
          strokeDasharray="6 4"
          strokeLinecap="round"
        />
        {/* Escarcha / nieve suave sobre la guirnalda */}
        <path
          d="M-6 1 Q105 30 210 7 Q315 30 426 1"
          stroke="#F1F5F9"
          strokeOpacity="0.7"
          strokeWidth="2.4"
          strokeDasharray="5 9"
          strokeLinecap="round"
        />

        {/* Cable dorado de luces */}
        <path
          d="M0 9 Q105 42 210 15 Q315 42 420 9"
          stroke="#FACC15"
          strokeOpacity="0.65"
          strokeWidth="1.2"
        />

        {/* Moño rojo central */}
        <g transform="translate(210, 12)">
          <path d="M0 0 L-12 -6 L-10 6 Z" fill="#DC2626" />
          <path d="M0 0 L12 -6 L10 6 Z" fill="#DC2626" />
          <path d="M-1.5 2 L-7 15 L-1.5 11.5 Z" fill="#B91C1C" />
          <path d="M1.5 2 L7 15 L1.5 11.5 Z" fill="#B91C1C" />
          <circle cx="0" cy="0" r="3.4" fill="#EF4444" />
        </g>

        {/* Esferas colgantes izquierda y derecha */}
        {[
          { x: 105, y: 31, color: "#EF4444", shine: "#FCA5A5" },
          { x: 315, y: 31, color: "#F59E0B", shine: "#FDE68A" },
        ].map((b) => (
          <g key={`ornament-${b.x}`}>
            <line
              x1={b.x}
              y1={b.y - 9}
              x2={b.x}
              y2={b.y - 4}
              stroke="#FACC15"
              strokeWidth="1.2"
            />
            <rect
              x={b.x - 2.2}
              y={b.y - 5.5}
              width="4.4"
              height="2.5"
              rx="0.8"
              fill="#FACC15"
            />
            <circle cx={b.x} cy={b.y + 3} r="6.5" fill={b.color} />
            <circle cx={b.x - 2} cy={b.y + 0.8} r="1.9" fill={b.shine} fillOpacity="0.75" />
          </g>
        ))}

        {/* Luces cálidas parpadeantes */}
        {[
          { x: 32, y: 18, color: "#FDE047", delay: "0s" },
          { x: 68, y: 26, color: "#FB7185", delay: "0.45s" },
          { x: 142, y: 26, color: "#38BDF8", delay: "0.9s" },
          { x: 176, y: 18, color: "#FDE047", delay: "0.25s" },
          { x: 244, y: 18, color: "#4ADE80", delay: "0.7s" },
          { x: 278, y: 26, color: "#FDE047", delay: "1.1s" },
          { x: 352, y: 26, color: "#FB7185", delay: "0.35s" },
          { x: 388, y: 18, color: "#38BDF8", delay: "0.8s" },
        ].map((light) => (
          <g
            key={`light-${light.x}`}
            className="animate-pulse"
            style={{ animationDelay: light.delay, animationDuration: "2.1s" }}
          >
            <circle cx={light.x} cy={light.y} r="6" fill={light.color} fillOpacity="0.28" />
            <circle cx={light.x} cy={light.y} r="2.8" fill={light.color} />
            <circle cx={light.x - 0.7} cy={light.y - 0.7} r="1" fill="#FFFFFF" />
          </g>
        ))}
      </svg>
    </div>
  );
};
