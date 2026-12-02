import type { ModulePageHeaderProps } from "./module-page-header.types";

/**
 * Header reutilizable para páginas de módulo: título/subtítulo a la izquierda,
 * acciones (children) y logo de empresa a la derecha.
 * Sigue el patrón usado en otras secciones (p. ej. Solicitudes del Personal).
 */
export const ModulePageHeader = ({ title, subtitle, activeLogo, children }: ModulePageHeaderProps) => (
  <div className="flex flex-col">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-col justify-center">
        <h3 className="m-0! p-0! text-xl! font-semibold! text-slate-800 dark:text-white">{title}</h3>
        {subtitle ? (
          <small className="mt-1! text-sm! text-slate-500 dark:text-slate-400">{subtitle}</small>
        ) : null}
      </div>
      <div className="flex items-center gap-4">
        {children}
        {activeLogo ? (
          <img
            className="h-12 w-auto object-contain sm:h-16 md:h-20"
            src={activeLogo}
            alt="Logo Empresa"
            loading="lazy"
            decoding="async"
          />
        ) : null}
      </div>
    </div>
  </div>
);
