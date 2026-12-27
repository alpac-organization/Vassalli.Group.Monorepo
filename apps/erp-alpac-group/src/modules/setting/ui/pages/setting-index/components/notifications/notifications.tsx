import { useState } from "react";
import { Alert, Badges, Button, Switch } from "@alpac/design-system";
import {
  Bell,
  BellOff,
  BellRing,
  CheckCircle2,
  Mail,
  RefreshCw,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import { useNotification } from "@app/shared/hooks/useNotifications";
import { useNotificationConfig } from "@app/modules/dashboard/ui/hooks/useNotificationConfig";
import { useNotificationPreferences } from "@app/modules/dashboard/ui/hooks/useNotificationManagement";
import { useUserStore } from "@app/shared/stores/useUserStore";

const PREFS_STORAGE_KEY = "alpac_notification_prefs_v1";

interface LocalNotificationPrefs {
  inAppEnabled: boolean;
  pushEnabled: boolean;
  emailEnabled: boolean;
}

function readLocalPrefs(): LocalNotificationPrefs {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw)
      return { inAppEnabled: true, pushEnabled: true, emailEnabled: true };
    const parsed = JSON.parse(raw) as Partial<LocalNotificationPrefs>;
    return {
      inAppEnabled: parsed.inAppEnabled ?? true,
      pushEnabled: parsed.pushEnabled ?? true,
      emailEnabled: parsed.emailEnabled ?? true,
    };
  } catch {
    return { inAppEnabled: true, pushEnabled: true, emailEnabled: true };
  }
}

function saveLocalPrefs(prefs: LocalNotificationPrefs) {
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

export const NotificationsSettings = () => {
  const companyId = useUserStore((state) => state.companyId);
  const companyName = useUserStore((state) => state.companyName);
  const companyAlias = useUserStore((state) => state.companyAlias);

  const {
    requestPermission,
    isLoading,
    needsInstallOnIOS,
    isIOS,
    fcmToken,
  } = useNotification();
  const { UnlinkPushToken } = useNotificationConfig();
  const { preferencesQuery, savePreferences } =
    useNotificationPreferences(companyId);

  const [prefs, setPrefs] = useState<LocalNotificationPrefs>(readLocalPrefs);
  const resolvedInApp = preferencesQuery.data?.allow_in_app ?? prefs.inAppEnabled;
  const resolvedPush = preferencesQuery.data?.allow_push ?? prefs.pushEnabled;
  const resolvedEmail = preferencesQuery.data?.allow_email ?? prefs.emailEnabled;
  const [feedback, setFeedback] = useState<{
    type: "success" | "warning" | "error" | "info";
    title: string;
    message: string;
  } | null>(null);
  const [isUnlinking, setIsUnlinking] = useState(false);

  const isSupported =
    typeof window !== "undefined" && typeof Notification !== "undefined";
  const browserPermission: NotificationPermission | "unsupported" = isSupported
    ? Notification.permission
    : "unsupported";

  const statusMeta = (() => {
    if (!isSupported) {
      return {
        label: "No compatible",
        color: "bg-slate-500/15 text-slate-400 border border-slate-500/30",
        description:
          "Este navegador no admite notificaciones push del sistema.",
      };
    }
    if (needsInstallOnIOS) {
      return {
        label: "Instalar aplicación",
        color: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
        description:
          "En iPhone o iPad agrega la aplicación a tu pantalla de inicio para recibir alertas.",
      };
    }
    if (browserPermission === "granted") {
      return {
        label: "Activas",
        color:
          "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
        description:
          "Tu navegador permite notificaciones y este dispositivo puede recibir alertas push.",
      };
    }
    if (browserPermission === "denied") {
      return {
        label: "Bloqueadas",
        color: "bg-red-500/15 text-red-400 border border-red-500/30",
        description:
          "El navegador bloqueó el permiso. Debes habilitarlo manualmente en la configuración del sitio.",
      };
    }
    return {
      label: "Pendiente",
      color: "bg-blue-500/15 text-blue-400 border border-blue-500/30",
      description:
        "Activa el permiso para recibir aprobaciones, rechazos y recordatorios al instante.",
    };
  })();

  const syncPermissionStatus = (status: string) => {
    if (!companyId) return;
    savePreferences.mutate({
      module_id: null,
      allow_in_app: resolvedInApp,
      allow_push: resolvedPush,
      allow_email: resolvedEmail,
      push_permission_status: status,
    });
  };

  const handleEnableOrSync = async () => {
    setFeedback(null);
    const outcome = await requestPermission();

    if (outcome === "granted") {
      syncPermissionStatus("granted");
      setFeedback({
        type: "success",
        title: "Notificaciones activadas",
        message:
          "Este dispositivo quedó registrado para recibir alertas push en la empresa actual.",
      });
      return;
    }

    if (outcome === "denied") {
      syncPermissionStatus("denied");
      setFeedback({
        type: "warning",
        title: "Permiso bloqueado en el navegador",
        message:
          "Haz clic en el ícono de candado/ajustes junto a la barra de direcciones, permite Notificaciones y recarga la página.",
      });
      return;
    }

    syncPermissionStatus("default");
    setFeedback({
      type: "info",
      title: "No se activaron las notificaciones",
      message: isIOS
        ? "En iPhone/iPad abre la app desde el ícono instalado en tu pantalla de inicio e inténtalo de nuevo."
        : "El navegador descartó la solicitud de permiso. Vuelve a intentarlo cuando estés listo.",
    });
  };

  const handleDisablePush = async () => {
    setFeedback(null);
    if (!companyId || !fcmToken) {
      setFeedback({
        type: "info",
        title: "Sin token activo en esta sesión",
        message:
          "Si deseas bloquear por completo las notificaciones push, desactívalas desde los permisos del navegador.",
      });
      return;
    }

    try {
      setIsUnlinking(true);
      await UnlinkPushToken.mutateAsync({
        company_id: companyId,
        token: fcmToken,
      });
      setFeedback({
        type: "success",
        title: "Dispositivo desvinculado",
        message:
          "Ya no recibirás notificaciones push de esta empresa en este dispositivo.",
      });
    } catch {
      setFeedback({
        type: "error",
        title: "No se pudo desvincular",
        message:
          "Intenta de nuevo en unos momentos o revisa tu conexión.",
      });
    } finally {
      setIsUnlinking(false);
    }
  };

  const updatePref = (key: keyof LocalNotificationPrefs, next: boolean) => {
    const updated = {
      inAppEnabled: key === "inAppEnabled" ? next : resolvedInApp,
      pushEnabled: key === "pushEnabled" ? next : resolvedPush,
      emailEnabled: key === "emailEnabled" ? next : resolvedEmail,
    };
    setPrefs(updated);
    saveLocalPrefs(updated);

    if (companyId) {
      savePreferences.mutate({
        module_id: null,
        allow_in_app: updated.inAppEnabled,
        allow_push: updated.pushEnabled,
        allow_email: updated.emailEnabled,
        push_permission_status:
          typeof Notification !== "undefined" &&
          typeof Notification.permission === "string"
            ? Notification.permission
            : "default",
      });
    }
  };

  return (
    <section
      id="notificaciones"
      className="scroll-mt-8 flex flex-col gap-3 sm:gap-4"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0! text-sm font-semibold leading-tight tracking-tight text-slate-900 sm:text-base dark:text-white">
            Notificaciones
          </h2>
          <p className="m-0! text-[11px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
            Administra los permisos de alerta para{" "}
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {companyName || companyAlias || "tu empresa actual"}
            </span>
            .
          </p>
        </div>

        <div className="self-start sm:self-auto">
          <Badges label={statusMeta.label} color={statusMeta.color} />
        </div>
      </div>

      {feedback && (
        <Alert
          type={feedback.type}
          title={feedback.title}
          message={feedback.message}
        />
      )}

      {/* Card principal de estado de permisos del dispositivo */}
      <div className="rounded-xl border border-slate-200/80 bg-white/80 p-4 shadow-2xs backdrop-blur-xs sm:rounded-2xl sm:p-5 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                browserPermission === "granted"
                  ? "bg-emerald-500/15 text-emerald-500 dark:text-emerald-400"
                  : browserPermission === "denied"
                    ? "bg-red-500/15 text-red-500 dark:text-red-400"
                    : "bg-alpac-primary-500/15 text-alpac-primary-600 dark:text-alpac-primary-400"
              }`}
            >
              {browserPermission === "granted" ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : browserPermission === "denied" ? (
                <BellOff className="h-5 w-5" />
              ) : (
                <BellRing className="h-5 w-5" />
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="m-0! text-sm font-semibold leading-tight text-slate-900 dark:text-white">
                {browserPermission === "granted"
                  ? "Notificaciones habilitadas en este dispositivo"
                  : browserPermission === "denied"
                    ? "Notificaciones bloqueadas por el navegador"
                    : "Activa las notificaciones en este dispositivo"}
              </p>
              <p className="m-0! text-xs leading-snug text-slate-500 dark:text-slate-400">
                {statusMeta.description}
              </p>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
            {browserPermission === "granted" ? (
              <>
                <Button
                  type="button"
                  size="giant"
                  label={isLoading ? "Sincronizando..." : "Resincronizar"}
                  icon={<RefreshCw size={15} />}
                  disabled={isLoading}
                  onClick={() => void handleEnableOrSync()}
                  className="w-full! sm:w-auto! px-4! text-[13px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-slate-600!"
                />
                <Button
                  type="button"
                  size="giant"
                  label={isUnlinking ? "Desvinculando..." : "Desvincular"}
                  disabled={isUnlinking || !fcmToken}
                  onClick={() => void handleDisablePush()}
                  className="w-full! sm:w-auto! px-4! text-[13px]! rounded-md! bg-red-500/15! text-red-500! dark:text-red-400! border! border-red-500/30!"
                />
              </>
            ) : (
              <Button
                type="button"
                size="giant"
                label={
                  isLoading
                    ? "Solicitando..."
                    : browserPermission === "denied"
                      ? "Reintentar verificación"
                      : "Permitir notificaciones"
                }
                icon={<BellRing size={15} />}
                disabled={!isSupported || isLoading}
                onClick={() => void handleEnableOrSync()}
                className="w-full! sm:w-auto! px-4! text-[13px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
              />
            )}
          </div>
        </div>

        {browserPermission === "denied" && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Para volver a activarlas: haz clic en el ícono de configuración
              del sitio junto a la URL, cambia{" "}
              <strong>Notificaciones</strong> a <strong>Permitir</strong> y
              recarga la aplicación.
            </span>
          </div>
        )}

        {needsInstallOnIOS && (
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-blue-800 dark:text-blue-200">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              En Safari (iPhone/iPad), pulsa <strong>Compartir</strong> y elige{" "}
              <strong>Agregar a pantalla de inicio</strong>. Luego abre ALPAC
              desde ese ícono y activa las notificaciones aquí.
            </span>
          </div>
        )}
      </div>

      {/* Canales de recepción */}
      <div className="divide-y divide-slate-200/75 rounded-xl border border-slate-200/80 bg-white/80 px-4 py-0.5 shadow-2xs backdrop-blur-xs sm:rounded-2xl sm:px-5 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex items-center justify-between gap-3 py-3 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400">
              <Bell className="h-[17px] w-[17px]" />
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="m-0! text-xs font-medium leading-tight text-slate-900 sm:text-sm dark:text-white">
                Notificaciones push del sistema
              </p>
              <p className="m-0! text-[11px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
                Permite que el sistema envíe alertas push a tus dispositivos
                vinculados. Requiere el permiso del dispositivo.
              </p>
            </div>
          </div>

          <Switch
            checked={resolvedPush}
            onChange={(checked) => updatePref("pushEnabled", checked)}
          />
        </div>

        <div className="flex items-center justify-between gap-3 py-3 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500 dark:text-indigo-400">
              <BellRing className="h-[17px] w-[17px]" />
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="m-0! text-xs font-medium leading-tight text-slate-900 sm:text-sm dark:text-white">
                Alertas en el sistema
              </p>
              <p className="m-0! text-[11px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
                Muestra el contador y la bandeja en vivo en la campana superior.
              </p>
            </div>
          </div>

          <Switch
            checked={resolvedInApp}
            onChange={(checked) => updatePref("inAppEnabled", checked)}
          />
        </div>

        <div className="flex items-center justify-between gap-3 py-3 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 dark:text-amber-400">
              <Mail className="h-[17px] w-[17px]" />
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="m-0! text-xs font-medium leading-tight text-slate-900 sm:text-sm dark:text-white">
                Correo electrónico
              </p>
              <p className="m-0! text-[11px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
                Recibe resúmenes y eventos importantes en tu correo corporativo.
              </p>
            </div>
          </div>

          <Switch
            checked={resolvedEmail}
            onChange={(checked) => updatePref("emailEnabled", checked)}
          />
        </div>
      </div>
    </section>
  );
};
