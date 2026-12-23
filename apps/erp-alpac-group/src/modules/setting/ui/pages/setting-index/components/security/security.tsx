import { Clock } from "lucide-react";

export const SecuritySettings = () => {
  return (
    <section id="seguridad" className="scroll-mt-8 flex flex-col gap-2.5 sm:gap-4">
      <div>
        <h2 className="m-0 text-xs font-semibold tracking-tight text-slate-900 sm:text-base dark:text-white">
          Seguridad y sesión
        </h2>
        <p className="m-0 mt-0.5 text-[10px] text-slate-500 sm:text-xs dark:text-slate-400">
          Protecciones activas en tu cuenta y control de la sesión actual.
        </p>
      </div>

      <div className="flex flex-col rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2.5 shadow-2xs backdrop-blur-xs sm:rounded-2xl sm:px-6 sm:py-4 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 sm:h-9 sm:w-9 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Clock className="h-3.5 w-3.5 sm:h-[17px] sm:w-[17px]" />
            </div>
            <div className="min-w-0">
              <p className="m-0 text-xs font-semibold leading-snug text-slate-900 sm:text-sm dark:text-white">
                Cierre automático por inactividad
              </p>
              <p className="m-0 mt-0.5 text-[10px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
                Para resguardar tu cuenta, la sesión se cierra automáticamente si permaneces inactivo.
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200 sm:px-2.5 sm:text-xs dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/25">
            Habilitado
          </span>
        </div>
      </div>
    </section>
  );
};
