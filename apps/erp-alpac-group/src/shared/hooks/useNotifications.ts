import { getToken, onMessage, type Messaging } from 'firebase/messaging';
import { getMessagingInstance } from '@app/firebase-config';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNotificationConfig } from '@app/modules/dashboard/ui/hooks/useNotificationConfig';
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

export const useNotification = (): UseNotificationResult => {

   const { RegisterPushToken } = useNotificationConfig();
   const queryClient = useQueryClient();
   const companyId = useUserStore((state) => state.companyId);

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
   const [fcmToken, setFcmToken] = useState<string | null>(null);

   const lastSyncedCompanyRef = useRef<string | null>(null);
   const lastSyncedTokenRef = useRef<string | null>(null);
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

   // Obtiene el token FCM y lo envía al backend en AWS
   const getAndSendToken = useCallback(async (): Promise<boolean> => {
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

         lastSyncedCompanyRef.current = companyId;
         lastSyncedTokenRef.current = token;
         return true;
      }
      catch (error) {
         console.error('Error obteniendo/enviando el token FCM:', error);
         return false;
      }

   }, [registerPushToken, companyId]);

   // Sincroniza automáticamente al iniciar sesión, al cambiar de empresa (Switch Tenant)
   // o si el token FCM rotó en el navegador.
   useEffect(() => {
      if (isIOS && !isStandalone()) return;
      if (!companyId) return;
      if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
      if (lastSyncedCompanyRef.current === companyId && lastSyncedTokenRef.current) return;

      void getAndSendToken();
   }, [companyId, getAndSendToken, isIOS]);

   // Listener de primer plano (foreground): onBackgroundMessage en sw.ts NO se
   // ejecuta cuando la pestaña está abierta y enfocada.
   useEffect(() => {
      if (typeof window === "undefined") return;
      let unsubscribe: (() => void) | undefined;
      let isDisposed = false;

      void getMessagingInstance().then((messaging) => {
         if (!messaging || isDisposed) return;

         unsubscribe = onMessage(messaging, (payload) => {
            const data = payload.data ?? {};
            const title = payload.notification?.title ?? data.title ?? "ALPAC";
            const body = payload.notification?.body ?? data.body ?? "";
            const icon = data.icon ?? "/web-app-manifest-192x192.png";
            const url = data.url ?? data.path ?? "/";

            // Refresca la bandeja y contador en la campana al instante y reproduce sonido.
            playNotificationSound();
            if (companyId) {
               void queryClient.invalidateQueries({
                  queryKey: [IN_APP_NOTIFICATIONS_QUERY_KEY, companyId],
               });
            }

            if (typeof Notification !== "undefined" && Notification.permission === "granted") {
               void navigator.serviceWorker?.ready
                  .then((reg) =>
                     reg.showNotification(title, {
                        body,
                        icon,
                        badge: icon,
                        data: { url },
                        tag: payload.messageId ?? `fg-${Date.now()}`,
                     }),
                  )
                  .catch(() => {
                     // Fallback para navegadores sin SW ready en dev
                     try {
                        new Notification(title, { body, icon });
                     } catch {
                        // ignore
                     }
                  });
            }
         });
      });

      return () => {
         isDisposed = true;
         unsubscribe?.();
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
         await getAndSendToken();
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
            await getAndSendToken();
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