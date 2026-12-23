import { Bell, BellRing, Mail } from "lucide-react";

interface DisabledNotificationChannel {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const NOTIFICATION_CHANNELS: DisabledNotificationChannel[] = [
  {
    icon: <BellRing className="h-3.5 w-3.5 sm:h-[17px] sm:w-[17px]" />,
    title: "Permitir notificaciones",
    description: "Habilita o deshabilita el permiso general de notificaciones en este dispositivo.",
  },
  {
    icon: <Bell className="h-3.5 w-3.5 sm:h-[17px] sm:w-[17px]" />,
    title: "Notificaciones Push",
    description: "Permitir recibir alertas en tiempo real en este dispositivo.",
  },
  {
    icon: <Mail className="h-3.5 w-3.5 sm:h-[17px] sm:w-[17px]" />,
    title: "Correo electrónico",
    description: "Permitir el envío de notificaciones a tu correo corporativo.",
  },
];

export const NotificationsSettings = () => {
  return (
    <section id="notificaciones" className="scroll-mt-8 flex flex-col gap-2.5 sm:gap-4">
      <div className="flex items-center justify-between gap-2.5">
        <div>
          <h2 className="m-0 text-xs font-semibold tracking-tight text-slate-900 sm:text-base dark:text-white">
            Notificaciones
          </h2>
          <p className="m-0 mt-0.5 text-[10px] text-slate-500 sm:text-xs dark:text-slate-400">
            Permisos y recepción de notificaciones en este dispositivo.
          </p>
        </div>

        <span className="shrink-0 rounded-full border border-slate-200/80 px-2 py-0.5 text-[10px] font-medium text-slate-500 sm:px-2.5 sm:text-[11px] dark:border-white/10 dark:text-slate-400">
          Deshabilitado
        </span>
      </div>

      <div className="divide-y divide-slate-200/75 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-0.5 shadow-2xs backdrop-blur-xs sm:rounded-2xl sm:px-6 sm:py-1 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.03]">
        {NOTIFICATION_CHANNELS.map((item) => (
          <div
            key={item.title}
            className="flex items-center justify-between gap-2.5 py-2.5 sm:gap-5 sm:py-4"
          >
            <div className="flex min-w-0 items-center gap-2.5 opacity-75 sm:gap-3.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 sm:h-9 sm:w-9 sm:rounded-xl dark:bg-white/[0.06] dark:text-slate-400">
                {item.icon}
              </div>
              <div className="min-w-0">
                <p className="m-0 text-xs font-medium leading-snug text-slate-900 sm:text-sm dark:text-white">
                  {item.title}
                </p>
                <p className="m-0 mt-0.5 text-[10px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={false}
              disabled
              className="relative inline-flex h-5 w-9 shrink-0 cursor-not-allowed items-center rounded-full bg-slate-200/90 opacity-65 sm:h-6 sm:w-11 dark:bg-white/10"
            >
              <span className="inline-block h-3.5 w-3.5 translate-x-0.5 transform rounded-full bg-white shadow-xs sm:h-4.5 sm:w-4.5 sm:translate-x-1 dark:bg-slate-400" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};
