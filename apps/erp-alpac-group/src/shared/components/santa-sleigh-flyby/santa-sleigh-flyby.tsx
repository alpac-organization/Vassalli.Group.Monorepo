import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export const SANTA_FLYBY_STORAGE_KEY = "erp_santa_flyby_shown";

export const SantaSleighFlyby = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    if (window.sessionStorage.getItem(SANTA_FLYBY_STORAGE_KEY) === "1") {
      return;
    }

    window.sessionStorage.setItem(SANTA_FLYBY_STORAGE_KEY, "1");
    setVisible(true);
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-60 overflow-hidden select-none"
    >
      <motion.div
        initial={{ x: "-380px", y: 90, opacity: 0.95 }}
        animate={{
          x: "calc(100vw + 420px)",
          y: [90, 52, 82, 44, 68],
          rotate: [-3, 2, -2, 2, -1],
        }}
        transition={{
          duration: 4.8,
          ease: "easeInOut",
        }}
        onAnimationComplete={() => setVisible(false)}
        className="absolute top-6 left-0 flex items-center"
      >
        <svg
          width="320"
          height="110"
          viewBox="0 0 320 110"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_6px_14px_rgba(0,0,0,0.28)]"
        >
          {/* Estela mágica dorada */}
          <circle cx="14" cy="68" r="2.2" fill="#FDE047" fillOpacity="0.85" />
          <circle cx="30" cy="60" r="1.8" fill="#FEF08A" fillOpacity="0.8" />
          <circle cx="44" cy="74" r="2.5" fill="#FACC15" fillOpacity="0.75" />
          <circle cx="60" cy="56" r="1.6" fill="#FFFFFF" fillOpacity="0.8" />
          <path
            d="M8 70 Q42 62 72 72"
            stroke="#FDE047"
            strokeWidth="2"
            strokeDasharray="4 5"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />

          {/* Bolsa de regalos */}
          <ellipse cx="96" cy="54" rx="16" ry="14" fill="#92400E" />
          <rect x="86" y="38" width="9" height="9" rx="1.5" fill="#16A34A" />
          <rect x="97" y="36" width="8" height="10" rx="1.5" fill="#EAB308" />

          {/* Papá Noel */}
          <circle cx="123" cy="48" r="11" fill="#DC2626" />
          <circle cx="125" cy="34" r="7.5" fill="#FED7AA" />
          {/* Barba blanca */}
          <path
            d="M120 37 C121 45, 130 46, 133 38 C131 35, 123 35, 120 37 Z"
            fill="#FFFFFF"
          />
          {/* Gorro de Santa */}
          <path d="M117 31 C119 21, 130 20, 134 29 Z" fill="#DC2626" />
          <rect x="116" y="29" width="18" height="4" rx="2" fill="#FFFFFF" />
          <circle cx="115" cy="24" r="2.8" fill="#FFFFFF" />

          {/* Trineo rojo y dorado */}
          <path
            d="M78 58 L142 58 C148 58 152 64 148 70 L138 78 L88 78 C80 78 75 70 78 58 Z"
            fill="#B91C1C"
          />
          <path
            d="M82 62 L141 62"
            stroke="#FACC15"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Patines del trineo */}
          <path
            d="M74 86 L150 86 C158 86 164 81 166 74"
            stroke="#FACC15"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
          <line x1="94" y1="78" x2="94" y2="86" stroke="#FACC15" strokeWidth="3" />
          <line x1="132" y1="78" x2="132" y2="86" stroke="#FACC15" strokeWidth="3" />

          {/* Riendas doradas */}
          <path
            d="M134 48 Q175 62 212 52 Q242 60 278 46"
            stroke="#FDE047"
            strokeWidth="1.6"
            fill="none"
          />

          {/* Reno 1 (trasero) */}
          <g transform="translate(190, 34)">
            <ellipse cx="24" cy="26" rx="15" ry="8" fill="#A16207" />
            <circle cx="38" cy="17" r="6" fill="#A16207" />
            <path d="M37 11 L35 4 M37 11 L41 6 M40 12 L45 7" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M13 31 L6 43 M20 33 L16 45 M30 32 L34 44 M35 30 L43 40" stroke="#854D0E" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="44" cy="18" r="1.8" fill="#1F2937" />
          </g>

          {/* Reno 2 (Rodolfo al frente con nariz roja brillante) */}
          <g transform="translate(248, 26)">
            <ellipse cx="24" cy="26" rx="16" ry="8.5" fill="#92400E" />
            <circle cx="39" cy="17" r="6.2" fill="#92400E" />
            <path d="M38 11 L36 3 M38 11 L42 5 M41 12 L46 6" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M13 31 L5 43 M20 33 L15 46 M31 32 L36 44 M36 30 L45 39" stroke="#78350F" strokeWidth="2.6" strokeLinecap="round" />
            {/* Nariz roja luminosa de Rodolfo */}
            <circle cx="46" cy="18" r="4.5" fill="#EF4444" fillOpacity="0.35" />
            <circle cx="46" cy="18" r="2.4" fill="#EF4444" />
          </g>
        </svg>
      </motion.div>
    </div>
  );
};
