import { Clock, Cookie, ShieldCheck } from "lucide-react";
import { useUserStore } from "@app/shared/stores/useUserStore";

export const SecuritySettings = () => {
  const { companyName } = useUserStore();

  const securityItems = [
    {
      icon: <Cookie size={17} />,
      title: "Sesión protegida con Cookies HttpOnly",
      description:
        "Tu token de renovación viaja únicamente en cookies seguras inaccesibles desde scripts externos.",
      status: "Activo",
    },
    {
      icon: <ShieldCheck size={17} />,
      title: "Protección CSRF y validación de empresa",
      description: `Todas tus operaciones están restringidas exclusivamente a ${companyName || "tu empresa activa"}.`,
      status: "Verificado",
    },
    {
      icon: <Clock size={17} />,
      title: "Cierre automático por inactividad",
      description:
        "Para resguardar tu cuenta, la sesión se cierra automáticamente si permaneces inactivo.",
      status: "Habilitado",
    },
  ];

  return (
    <section id="seguridad" className="scroll-mt-8 flex flex-col gap-4">
      <div>
        <h2 className="m-0 text-base font-semibold tracking-tight text-slate-900 dark:text-white">
          Seguridad y sesión
        </h2>
        <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Protecciones activas en tu cuenta y control de la sesión actual.
        </p>
      </div>

      <div className="flex flex-col gap-1 divide-y divide-ui-border rounded-2xl border border-ui-border bg-white px-5 py-4 shadow-xs sm:px-6 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.03]">
        {securityItems.map((item) => (
          <div
            key={item.title}
            className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0"
          >
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                {item.icon}
              </div>
              <div>
                <p className="m-0 text-sm font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/25">
              {item.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};
