interface SantaHatBadgeProps {
  className?: string;
}

export const SantaHatBadge = ({ className = "" }: SantaHatBadgeProps) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none absolute drop-shadow-sm ${className}`}
    >
      {/* Gorro rojo principal */}
      <path
        d="M11 42C14 23 26 11 41 12C48 12.5 54 17.5 56 24.5C51 23 45.5 23.5 41.5 27.5C38.5 30.5 39 36.5 41 42H11Z"
        fill="#DC2626"
      />
      {/* Sombra sutil del pliegue */}
      <path
        d="M41 12C48 12.5 54 17.5 56 24.5C51 23 45.5 23.5 41.5 27.5C40 29 39.5 31.5 39.5 34.5C37 26.5 38 17 41 12Z"
        fill="#B91C1C"
      />
      {/* Brillo sutil */}
      <path
        d="M18 35C20.5 23.5 27.5 17 36 16"
        stroke="#FCA5A5"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Pompón blanco */}
      <circle cx="56" cy="26" r="5.5" fill="#F8FAFC" />
      <circle cx="54.5" cy="24.5" r="2" fill="#FFFFFF" />
      {/* Borde blanco esponjoso */}
      <rect x="7" y="39" width="38" height="10" rx="5" fill="#F8FAFC" />
      <rect x="9" y="40.5" width="34" height="3.5" rx="1.75" fill="#FFFFFF" />
    </svg>
  );
};
