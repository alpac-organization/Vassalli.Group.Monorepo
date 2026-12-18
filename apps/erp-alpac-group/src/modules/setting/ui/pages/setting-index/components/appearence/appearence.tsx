import { Check, Moon, Sun } from "lucide-react";
import { useTheme } from "@alpac/design-system";

export const Appearance = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  const handleSelectTheme = (target: "light" | "dark") => {
    if (theme !== target) {
      toggleTheme();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-700/80 dark:bg-[#1f232b]">
        <div>
          <h3 className="m-0 text-base font-semibold text-slate-900 dark:text-white">
            Tema de la interfaz
          </h3>
          <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Elige el aspecto visual que prefieras para trabajar en el ERP. El cambio se guarda automáticamente.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Tarjeta Modo Claro */}
          <button
            type="button"
            onClick={() => handleSelectTheme("light")}
            className={`group relative flex cursor-pointer flex-col gap-3 rounded-xl border p-4 text-left transition-all ${
              !isDark
                ? "border-alpac-primary-500 bg-alpac-primary-500/5 ring-2 ring-alpac-primary-500/25"
                : "border-slate-200 bg-slate-50/50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-slate-600"
            }`}
          >
            {/* Mini preview visual */}
            <div className="flex h-24 w-full flex-col gap-2 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 p-2.5">
              <div className="flex items-center justify-between">
                <div className="h-2.5 w-16 rounded-full bg-slate-300" />
                <div className="flex gap-1">
                  <div className="h-2 w-2 rounded-full bg-slate-300" />
                  <div className="h-2 w-2 rounded-full bg-alpac-primary-500" />
                </div>
              </div>
              <div className="grid flex-1 grid-cols-3 gap-2">
                <div className="rounded-md bg-white shadow-2xs" />
                <div className="col-span-2 rounded-md bg-white shadow-2xs" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                  <Sun size={16} />
                </div>
                <div>
                  <p className="m-0 text-sm font-semibold text-slate-900 dark:text-white">
                    Modo claro
                  </p>
                  <p className="m-0 text-xs text-slate-500 dark:text-slate-400">
                    Alto contraste ideal para entornos iluminados
                  </p>
                </div>
              </div>

              {!isDark && (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-alpac-primary-600 text-white">
                  <Check size={14} />
                </span>
              )}
            </div>
          </button>

          {/* Tarjeta Modo Oscuro */}
          <button
            type="button"
            onClick={() => handleSelectTheme("dark")}
            className={`group relative flex cursor-pointer flex-col gap-3 rounded-xl border p-4 text-left transition-all ${
              isDark
                ? "border-alpac-primary-500 bg-alpac-primary-500/10 ring-2 ring-alpac-primary-500/25"
                : "border-slate-200 bg-slate-50/50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-slate-600"
            }`}
          >
            {/* Mini preview visual */}
            <div className="flex h-24 w-full flex-col gap-2 overflow-hidden rounded-lg border border-slate-700 bg-[#1c1f26] p-2.5">
              <div className="flex items-center justify-between">
                <div className="h-2.5 w-16 rounded-full bg-slate-600" />
                <div className="flex gap-1">
                  <div className="h-2 w-2 rounded-full bg-slate-600" />
                  <div className="h-2 w-2 rounded-full bg-sky-400" />
                </div>
              </div>
              <div className="grid flex-1 grid-cols-3 gap-2">
                <div className="rounded-md bg-[#272b34]" />
                <div className="col-span-2 rounded-md bg-[#272b34]" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-sky-400">
                  <Moon size={16} />
                </div>
                <div>
                  <p className="m-0 text-sm font-semibold text-slate-900 dark:text-white">
                    Modo oscuro
                  </p>
                  <p className="m-0 text-xs text-slate-500 dark:text-slate-400">
                    Menor fatiga visual para jornadas largas
                  </p>
                </div>
              </div>

              {isDark && (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-alpac-primary-600 text-white">
                  <Check size={14} />
                </span>
              )}
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
