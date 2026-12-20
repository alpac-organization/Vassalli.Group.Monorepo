import { Bell, BellRing, Mail } from "lucide-react";

interface DisabledNotificationChannel {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const NOTIFICATION_CHANNELS: DisabledNotificationChannel[] = [
  {
    icon: <BellRing size={17} />,
    title: "Permitir notificaciones",
    description: "Habilita o deshabilita el permiso general de notificaciones en este dispositivo.",
  },
  {
    icon: <Bell size={17} />,
    title: "Notificaciones Push",
    description: "Permitir recibir alertas en tiempo real en este dispositivo.",
  },
  {
    icon: <Mail size={17} />,
    title: "Correo electrónico",
    description: "Permitir el envío de notificaciones a tu correo corporativo.",
  },
];

export const NotificationsSettings = () => {
  return (
    <section id="notificaciones" className="scroll-mt-8 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="m-0 text-base font-semibold tracking-tight text-slate-900 dark:text-white">
            Notificaciones
          </h2>
          <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Permisos y recepción de notificaciones en este dispositivo.
          </p>
        </div>

        <span className="shrink-0 rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-transparent dark:text-slate-400">
          Deshabilitado
        </span>
      </div>

      <div className="divide-y divide-slate-300 rounded-2xl border border-slate-400/80 bg-white px-5 py-1 shadow-xs sm:px-6 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="divide-y divide-ui-border rounded-2xl border border-ui-border bg-white px-5 py-1 shadow-xs sm:px-6 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.03]">
        {NOTIFICATION_CHANNELS.map((item) => (
          <div
            key={item.title}
            className="flex items-center justify-between gap-5 py-4"
          >
            <div className="flex items-center gap-3.5 opacity-75">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
                {item.icon}
              </div>
              <div className="min-w-0">
                <p className="m-0 text-sm font-medium text-slate-900 dark:text-white">
                  {item.title}
                </p>
                <p className="m-0 mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={false}
              disabled
              className="relative inline-flex h-6 w-11 shrink-0 cursor-not-allowed items-center rounded-full bg-slate-200/90 opacity-65 dark:bg-white/10"
            >
              <span className="inline-block h-4.5 w-4.5 translate-x-1 transform rounded-full bg-white shadow-xs dark:bg-slate-400" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};
