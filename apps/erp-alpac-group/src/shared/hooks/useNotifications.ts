import { getToken, onMessage, type Messaging } from 'firebase/messaging';
import { getMessagingInstance } from '@app/firebase-config';
import { useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNotificationConfig } from '@app/modules/dashboard/ui/hooks/useNotificationConfig';
import { useNotificationPreferences } from '@app/modules/dashboard/ui/hooks/useNotificationManagement';
import {
   IN_APP_NOTIFICATIONS_QUERY_KEY,
   playNotificationSound,
} from '@app/modules/dashboard/ui/hooks/useInAppNotifications';
import { useUserStore } from '../stores/useUserStore';
import {
   getDeviceInstallationId,
   getDeviceName,
   getDevicePlatform,
} from '@app/shared/utils/device-name.utils';

export type PermissionRequestOutcome = "granted" | "denied" | "no-prompt";

interface UseNotificationResult {
   permissionGranted: boolean | null;
   requestPermission: () => Promise<PermissionRequestOutcome>;
   isLoading: boolean;
   needsInstallOnIOS: boolean;
   isIOS: boolean;
   fcmToken: string | null;
}

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY;

// Estado singleton a nivel de módulo: evita que múltiples componentes que usen
// useNotification() (ej. Navbar + Configuración) registren el token o escuchen
// onMessage más de una vez (lo que multiplicaba las push x2 o x4).
let globalSyncedCompanyId: string | null = null;
let globalSyncedToken: string | null = null;
let globalSyncInFlight: Promise<boolean> | null = null;
let foregroundListenerRefs = 0;
let foregroundUnsubscribe: (() => void) | undefined;
let foregroundLatestCompanyId: string | null = null;
let foregroundLatestQueryClient: ReturnType<typeof useQueryClient> | null = null;
const recentForegroundKeys = new Map<string, number>();

function isDuplicateForegroundPush(key: string): boolean {
   const now = Date.now();
   for (const [k, ts] of recentForegroundKeys) {
      if (now - ts > 8000) recentForegroundKeys.delete(k);
   }
   if (recentForegroundKeys.has(key)) return true;
   recentForegroundKeys.set(key, now);
   return false;
}

const isIOSDevice = (): boolean => {
   return (
      typeof navigator !== 'undefined' &&
      typeof window !== 'undefined' &&
      /iPad|iPhone|iPod/.test(navigator.userAgent) &&
      !('MSStream' in window)
   );
};

const isStandalone = (): boolean => {
   if (typeof window === 'undefined') return false;
   const nav = window.navigator as Navigator & { standalone?: boolean };
   return (
      window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true
   );
};

export const getFirebaseCloudMessagingToken = async (messaging: Messaging) => {
   const registration = await navigator.serviceWorker.ready;

   return await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: registration,
   });
}

export const useNotification = (options?: { autoSync?: boolean }): UseNotificationResult => {
   const autoSync = options?.autoSync ?? true;

   const { RegisterPushToken } = useNotificationConfig();
   const queryClient = useQueryClient();
   const companyId = useUserStore((state) => state.companyId);
   const companyAlias = useUserStore((state) => state.companyAlias);
   const { preferencesQuery } = useNotificationPreferences(companyId, autoSync && Boolean(companyId));
   const isPushPreferenceEnabled = preferencesQuery.data?.allow_push ?? false;

   const [isIOS] = useState(isIOSDevice);
   const [isLoading, setIsLoading] = useState(false);
   const [needsInstallOnIOS, setNeedsInstallOnIOS] = useState(
      () => isIOSDevice() && !isStandalone(),
   );
   const [permissionGranted, setPermissionGranted] = useState<boolean | null>(() => {
      if (typeof window === 'undefined' || typeof Notification === 'undefined') {
         return null;
      }
      if (isIOSDevice() && !isStandalone()) {
         return null;
      }
      return Notification.permission === 'granted';
   });
   const [fcmToken, setFcmToken] = useState<string | null>(() => globalSyncedToken);

   const { mutateAsync: registerPushToken } = RegisterPushToken;

   useEffect(() => {
      if (isIOS && !isStandalone()) {
         setNeedsInstallOnIOS(true);
         return;
      }

      const syncPermission = () => {
         setPermissionGranted(Notification.permission === 'granted');
      }

      syncPermission();

      let permissionStatus: PermissionStatus | null = null;

      navigator.permissions
         .query({ name: "notifications" })
         .then((status: PermissionStatus) => {
            permissionStatus = status;
            status.onchange = syncPermission;
         });

      const handleVisibilityChange = () => {
         if (document.visibilityState === 'visible') syncPermission();
      }

      document.addEventListener("visibilitychange", handleVisibilityChange);

      return () => {
         if (permissionStatus) permissionStatus.onchange = null;
         document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
   }, [isIOS]);

   // Obtiene el token FCM y lo envía al backend en AWS (con dedup en vuelo)
   const getAndSendToken = useCallback(async (force = false): Promise<boolean> => {
      if (!force && globalSyncInFlight) {
         return globalSyncInFlight;
      }

      const task = (async (): Promise<boolean> => {
         try {
            const messaging = await getMessagingInstance();

            if (!messaging) {
               console.warn('Firebase Messaging no está soportado en este navegador.');
               return false;
            }

            if (!VAPID_KEY) {
               console.error('Falta VITE_FIREBASE_VAPID_KEY en las variables de entorno.');
               return false;
            }

            const token = await getFirebaseCloudMessagingToken(messaging);

            if (!token) {
               console.warn('No se pudo generar el token FCM.');
               return false;
            }

            setFcmToken(token);

            await registerPushToken({
               company_id: companyId,
               token,
               device_name: getDeviceName(),
               device_installation_id: getDeviceInstallationId(),
               platform: getDevicePlatform(),
            });

            globalSyncedCompanyId = companyId;
            globalSyncedToken = token;
            return true;
         }
         catch (error) {
            console.error('Error obteniendo/enviando el token FCM:', error);
            return false;
         }
         finally {
            if (globalSyncInFlight === task) {
               globalSyncInFlight = null;
            }
         }
      })();

      globalSyncInFlight = task;
      return task;
   }, [registerPushToken, companyId]);

   // Sincroniza automáticamente al iniciar sesión o al cambiar de empresa (Switch Tenant)
   // únicamente si el usuario ya otorgó permiso Y tiene activado allow_push en sus preferencias.
   useEffect(() => {
      if (!autoSync) return;
      if (!isPushPreferenceEnabled) return;
      if (isIOS && !isStandalone()) return;
      if (!companyId) return;
      if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
      if (globalSyncedCompanyId === companyId && globalSyncedToken) {
         setFcmToken(globalSyncedToken);
         return;
      }

      void getAndSendToken();
   }, [autoSync, companyId, getAndSendToken, isIOS, isPushPreferenceEnabled]);

   // Listener singleton de primer plano (foreground): garantiza 1 solo onMessage activo
   // en toda la pestaña aunque Navbar y Configuración monten useNotification a la vez.
   useEffect(() => {
      if (typeof window === "undefined") return;
      foregroundLatestCompanyId = companyId;
      foregroundLatestQueryClient = queryClient;
      foregroundListenerRefs += 1;

      let cancelled = false;

      if (!foregroundUnsubscribe) {
         void getMessagingInstance().then((messaging) => {
            if (!messaging || cancelled || foregroundUnsubscribe || foregroundListenerRefs <= 0) return;

            foregroundUnsubscribe = onMessage(messaging, (payload) => {
               const data = payload.data ?? {};
               const title = payload.notification?.title ?? data.title ?? "ALPAC";
               const body = payload.notification?.body ?? data.body ?? "";
               const icon = data.icon?.trim() || "/web-app-manifest-192x192.png";
               const rawUrl = data.url ?? data.path ?? "/";
               const cleanPath = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`;
               const url =
                  companyAlias &&
                  cleanPath !== "/" &&
                  !cleanPath.startsWith(`/${companyAlias}`)
                     ? `/${companyAlias}${cleanPath}`
                     : cleanPath;
               const dedupKey = data.notification_id ?? payload.messageId ?? `${title}::${body}`;

               if (isDuplicateForegroundPush(dedupKey)) {
                  return;
               }

               // Refresca la bandeja y contador en la campana al instante y reproduce sonido.
               playNotificationSound(dedupKey);
               if (foregroundLatestCompanyId && foregroundLatestQueryClient) {
                  void foregroundLatestQueryClient.invalidateQueries({
                     queryKey: [IN_APP_NOTIFICATIONS_QUERY_KEY, foregroundLatestCompanyId],
                  });
               }

               if (typeof Notification !== "undefined" && Notification.permission === "granted") {
                  const fgOptions: NotificationOptions & { image?: string } = {
                     body,
                     icon,
                     badge: icon,
                     image: data.image,
                     silent: false,
                     data: { url },
                     tag: dedupKey,
                  };

                  void navigator.serviceWorker?.ready
                     .then((reg) => reg.showNotification(title, fgOptions))
                     .catch(() => {
                        try {
                           new Notification(title, { body, icon });
                        } catch {
                           // ignore
                        }
                     });
               }
            });
         });
      }

      return () => {
         cancelled = true;
         foregroundListenerRefs = Math.max(0, foregroundListenerRefs - 1);
         if (foregroundListenerRefs === 0 && foregroundUnsubscribe) {
            foregroundUnsubscribe();
            foregroundUnsubscribe = undefined;
         }
      };
   }, [companyId, queryClient]);

   // Indica si el navegador puede levantar el popup nativo de permisos.
   // En iOS el popup nativo solo aparece si el PWA está instalado (standalone).
   const canAskNative = useCallback((): boolean => {
      if (typeof Notification === "undefined") return false;
      if (isIOS && !isStandalone()) return false;
      return true;
   }, [isIOS]);

   const requestPermission = useCallback(async (): Promise<PermissionRequestOutcome> => {

      if (!canAskNative()) {
         if (isIOS && !isStandalone()) setNeedsInstallOnIOS(true);
         return "no-prompt";
      }

      const currentPermission = Notification.permission;

      if (currentPermission === "granted") {
         setPermissionGranted(true);
         await getAndSendToken(true);
         return "granted";
      }

      if (currentPermission === "denied") {
         setPermissionGranted(false);
         return "denied";
      }

      try {
         setIsLoading(true);
         const result = await Notification.requestPermission();
         const granted = result === "granted";
         setPermissionGranted(granted);

         if (granted) {
            await getAndSendToken(true);
            return "granted";
         }

         // 'denied' => el usuario (o el navegador) lo bloqueó, no se repregunta.
         // 'default' => el popup no se levantó o se descartó: no se obtuvo permiso.
         return result === "denied" ? "denied" : "no-prompt";
      }
      catch (error) {
         console.error('Error solicitando permiso de notificaciones:', error);
         setPermissionGranted(false);
         return "no-prompt";
      }
      finally {
         setIsLoading(false);
      }
   }, [canAskNative, isIOS, getAndSendToken]);

   return {
      permissionGranted,
      requestPermission,
      isLoading,
      needsInstallOnIOS,
      isIOS,
      fcmToken,
   };
};