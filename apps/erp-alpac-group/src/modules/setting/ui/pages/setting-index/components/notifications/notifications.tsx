import { useState } from "react";
import { Alert, Badges, Button, Switch } from "@alpac/design-system";
import { Bell, BellRing, Mail, ShieldAlert, ShieldCheck, Smartphone } from "lucide-react";
import { useNotification } from "@app/shared/hooks/useNotifications";
import { useNotificationConfig } from "@app/modules/dashboard/ui/hooks/useNotificationConfig";
import { useNotificationPreferences } from "@app/modules/dashboard/ui/hooks/useNotificationManagement";
import { useUserStore } from "@app/shared/stores/useUserStore";
import {
  getDeviceInstallationId,
  getDevicePlatform,
} from "@app/shared/utils/device-name.utils";
import {
  clearStandalonePushSynced,
  markStandalonePushSynced,
  STANDALONE_PUSH_PROMPT_KEY,
} from "@app/shared/components/notification/notification-banner/notification-banner";

const PREFS_STORAGE_KEY = "alpac_notification_prefs_v1";

interface LocalNotificationPrefs {
  inAppEnabled: boolean;
  emailEnabled: boolean;
  pushEnabled: boolean;
}

function readLocalPrefs(): LocalNotificationPrefs {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { inAppEnabled: true, emailEnabled: true, pushEnabled: false };
    const parsed = JSON.parse(raw) as Partial<LocalNotificationPrefs>;
    return {
      inAppEnabled: parsed.inAppEnabled ?? true,
      emailEnabled: parsed.emailEnabled ?? true,
      pushEnabled: parsed.pushEnabled ?? false,
    };
  } catch {
    return { inAppEnabled: true, emailEnabled: true, pushEnabled: false };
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
    permissionGranted,
    requestPermission,
    isLoading,
    needsInstallOnIOS,
    isIOS,
    fcmToken,
  } = useNotification({ autoSync: false });
  const { UnlinkPushToken } = useNotificationConfig();
  const { preferencesQuery, savePreferences } =
    useNotificationPreferences(companyId);

  const [prefs, setPrefs] = useState<LocalNotificationPrefs>(readLocalPrefs);
  const [feedback, setFeedback] = useState<{
    type: "success" | "warning" | "error" | "info";
    title: string;
    message: string;
  } | null>(null);
  const [isUpdatingPush, setIsUpdatingPush] = useState(false);

  const resolvedInApp = preferencesQuery.data?.allow_in_app ?? prefs.inAppEnabled;
  const resolvedEmail = preferencesQuery.data?.allow_email ?? prefs.emailEnabled;
  const resolvedAllowPush = preferencesQuery.data?.allow_push ?? prefs.pushEnabled;

  const isSupported =
    typeof window !== "undefined" && typeof Notification !== "undefined";
  const browserPermission: NotificationPermission | "unsupported" = isSupported
    ? Notification.permission
    : "unsupported";

  const platform = getDevicePlatform();
  const isNativeOrInstalled =
    platform === "ios" ||
    platform === "android" ||
    platform === "pwa_mobile" ||
    platform === "pwa_desktop";

  const isStandaloneSynced = (() => {
    if (!isNativeOrInstalled) return true;
    try {
      return (
        localStorage.getItem(STANDALONE_PUSH_PROMPT_KEY) ===
        `synced:${getDeviceInstallationId()}`
      );
    } catch {
      return true;
    }
  })();

  const hasDevicePermission = permissionGranted === true && isStandaloneSynced;
  const isPushSwitchOn = hasDevicePermission && resolvedAllowPush;

  const statusMeta = (() => {
    if (!isSupported) {
      return {
        label: "No compatible",
        color: "bg-slate-500/15 text-slate-400 border border-slate-500/30",
      };
    }
    if (needsInstallOnIOS) {
      return {
        label: "Instalar aplicación",
        color: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
      };
    }
    if (browserPermission === "denied") {
      return {
        label: "Bloqueadas",
        color: "bg-red-500/15 text-red-400 border border-red-500/30",
      };
    }
    if (!hasDevicePermission) {
      return {
        label: "Pendiente de permiso",
        color: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
      };
    }
    if (isPushSwitchOn) {
      return {
        label: "Activas",
        color:
          "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
      };
    }
    return {
      label: "Permitidas (Push apagadas)",
      color: "bg-slate-500/15 text-slate-300 border border-slate-500/30",
    };
  })();

  const persistPrefs = (next: LocalNotificationPrefs, permissionOverride?: string) => {
    setPrefs(next);
    saveLocalPrefs(next);

    if (companyId) {
      savePreferences.mutate({
        module_id: null,
        allow_in_app: next.inAppEnabled,
        allow_push: next.pushEnabled,
        allow_email: next.emailEnabled,
        push_permission_status:
          permissionOverride ??
          (typeof Notification !== "undefined" ? Notification.permission : "default"),
      });
    }
  };

  // Paso 1: Permitir notificaciones en este dispositivo (solicita permiso nativo + registra token)
  const handleAllowDevicePermission = async (alsoEnablePush: boolean) => {
    setFeedback(null);
    try {
      setIsUpdatingPush(true);
      const outcome = await requestPermission();

      if (outcome === "granted") {
        markStandalonePushSynced();
        persistPrefs(
          {
            inAppEnabled: resolvedInApp,
            emailEnabled: resolvedEmail,
            pushEnabled: alsoEnablePush,
          },
          "granted",
        );
        setFeedback({
          type: "success",
          title: alsoEnablePush
            ? "Permiso otorgado y notificaciones push activadas"
            : "Permiso otorgado en este dispositivo",
          message: alsoEnablePush
            ? "Este dispositivo quedó vinculado y habilitado para recibir notificaciones push."
            : "El dispositivo ya tiene permiso. Ahora puedes activar el switch de Notificaciones push cuando gustes.",
        });
        return;
      }

      if (outcome === "denied") {
        persistPrefs(
          {
            inAppEnabled: resolvedInApp,
            emailEnabled: resolvedEmail,
            pushEnabled: false,
          },
          "denied",
        );
        setFeedback({
          type: "warning",
          title: "Permiso bloqueado en el dispositivo",
          message: isNativeOrInstalled
            ? "Abre Ajustes del dispositivo → Aplicaciones → Grupo Vassalli → Notificaciones y actívalas."
            : "Haz clic en el ícono de configuración junto a la dirección del sitio, permite Notificaciones y recarga.",
        });
        return;
      }

      setFeedback({
        type: "info",
        title: "Permiso pendiente",
        message: isIOS
          ? "Agrega esta aplicación a tu pantalla de inicio y ábrela desde ese ícono para permitir notificaciones."
          : "Acepta el aviso del navegador para permitir las notificaciones en este dispositivo.",
      });
    } finally {
      setIsUpdatingPush(false);
    }
  };

  // Paso 2: Activar o desactivar Push (requiere permiso previo)
  const handleTogglePush = async (checked: boolean) => {
    setFeedback(null);

    if (checked) {
      await handleAllowDevicePermission(true);
      return;
    }

    try {
      setIsUpdatingPush(true);
      if (companyId && fcmToken) {
        await UnlinkPushToken.mutateAsync({
          company_id: companyId,
          token: fcmToken,
        });
      }

      clearStandalonePushSynced();
      persistPrefs({
        inAppEnabled: resolvedInApp,
        emailEnabled: resolvedEmail,
        pushEnabled: false,
      });

      setFeedback({
        type: "info",
        title: "Notificaciones push desactivadas",
        message: isNativeOrInstalled
          ? "Ya no recibirás notificaciones push en este dispositivo. Si también deseas revocar el permiso del sistema, abre Ajustes del dispositivo → Aplicaciones → Grupo Vassalli → Notificaciones."
          : "Ya no recibirás notificaciones push de esta empresa en este dispositivo.",
      });
    } catch {
      setFeedback({
        type: "error",
        title: "No se pudo desactivar",
        message: "Intenta nuevamente en unos momentos.",
      });
    } finally {
      setIsUpdatingPush(false);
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
            Administra el permiso del dispositivo y los canales de alerta para{" "}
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

      {browserPermission === "denied" && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {isNativeOrInstalled
              ? "El permiso está bloqueado en el dispositivo. Ve a Ajustes → Aplicaciones → Grupo Vassalli → Notificaciones y habilítalo."
              : "El permiso está bloqueado en el navegador. Haz clic en el ícono de configuración junto a la URL, cambia Notificaciones a Permitir y recarga."}
          </span>
        </div>
      )}

      {needsInstallOnIOS && (
        <div className="flex items-start gap-2.5 rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-blue-800 dark:text-blue-200">
          <Smartphone className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            En Safari (iPhone/iPad), pulsa <strong>Compartir</strong> y elige{" "}
            <strong>Agregar a pantalla de inicio</strong>. Luego abre la
            aplicación desde ese ícono para permitir notificaciones.
          </span>
        </div>
      )}

      {/* Paso 1: Permitir notificaciones en este dispositivo */}
      {!hasDevicePermission && !needsInstallOnIOS && browserPermission !== "denied" && (
        <div className="flex flex-col gap-3 rounded-xl border border-blue-500/30 bg-blue-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-500 dark:text-blue-400">
              <ShieldCheck className="h-[18px] w-[18px]" />
            </div>
            <div className="flex flex-col gap-0.5">
              <p className="m-0! text-xs font-semibold text-slate-900 sm:text-sm dark:text-white">
                Paso 1 · Permitir notificaciones en este dispositivo
              </p>
              <p className="m-0! text-[11px] leading-snug text-slate-600 sm:text-xs dark:text-slate-300">
                Autoriza el permiso del navegador o aplicación instalada para poder recibir alertas push.
              </p>
            </div>
          </div>

          <Button
            type="button"
            size="medium"
            disabled={!isSupported || isLoading || isUpdatingPush}
            label={isLoading || isUpdatingPush ? "Solicitando..." : "Permitir notificaciones"}
            onClick={() => void handleAllowDevicePermission(true)}
            className="shrink-0! rounded-lg! bg-alpac-primary-500! px-4! py-2! text-xs! font-semibold! text-white! dark:bg-alpac-primary-700!"
          />
        </div>
      )}

      {/* Paso 2: Activar o desactivar canales */}
      <div className="divide-y divide-slate-200/75 rounded-xl border border-slate-200/80 bg-white/80 px-4 py-0.5 shadow-2xs backdrop-blur-xs sm:rounded-2xl sm:px-5 dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex items-center justify-between gap-3 py-3 sm:py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500 dark:text-blue-400">
              <Bell className="h-[17px] w-[17px]" />
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="m-0! text-xs font-medium leading-tight text-slate-900 sm:text-sm dark:text-white">
                Notificaciones push
              </p>
              <p className="m-0! text-[11px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
                {hasDevicePermission
                  ? "Recibe alertas en tiempo real en este dispositivo sobre aprobaciones, rechazos y comunicados."
                  : "Primero permite las notificaciones en este dispositivo para poder activar este canal."}
              </p>
            </div>
          </div>

          <Switch
            checked={isPushSwitchOn}
            disabled={!isSupported || isLoading || isUpdatingPush || needsInstallOnIOS}
            onChange={(e) => void handleTogglePush(e.target.checked)}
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
                Muestra el contador, sonido y bandeja en la campana superior.
              </p>
            </div>
          </div>

          <Switch
            checked={resolvedInApp}
            onChange={(e) =>
              persistPrefs({
                inAppEnabled: e.target.checked,
                emailEnabled: resolvedEmail,
                pushEnabled: resolvedAllowPush,
              })
            }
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
            onChange={(e) =>
              persistPrefs({
                inAppEnabled: resolvedInApp,
                emailEnabled: e.target.checked,
                pushEnabled: resolvedAllowPush,
              })
            }
          />
        </div>
      </div>
    </section>
  );
};
