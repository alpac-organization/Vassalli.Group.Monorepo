/// <reference lib="webworker" />
import { clientsClaim } from "workbox-core";
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from "workbox-precaching";
import type { PrecacheEntry } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import { initializeApp } from "firebase/app";
import { getMessaging, onBackgroundMessage } from "firebase/messaging/sw";

declare let self: ServiceWorkerGlobalScope & typeof globalThis & {
  __WB_MANIFEST: (string | PrecacheEntry)[];
};

// TypeScript no incluye estos campos en NotificationOptions por defecto,
// aunque sí son válidos en el spec real de Service Workers.
interface ExtendedNotificationOptions extends NotificationOptions {
  image?: string;
  actions?: { action: string; title: string; icon?: string }[];
  vibrate?: number[];
}

self.addEventListener("install", () => {
  void self.skipWaiting();
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    void self.skipWaiting();
  }
});
clientsClaim();

// Precache de assets compilados
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

try {
  registerRoute(new NavigationRoute(createHandlerBoundToURL("index.html")));
}
catch (e) {
  console.warn("Navegación Workbox no disponible en modo dev estricto:", e);
}

const firebaseApp = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

const messaging = getMessaging(firebaseApp);

onBackgroundMessage(messaging, (payload) => {
  // Si el payload trae 'notification', el SDK de Firebase lo muestra
  // automáticamente (tanto en Android/Chrome como en iOS/Safari). Volver a
  // renderizarlo acá duplica el aviso (2 push por cada envío). Por eso, para
  // tener UN solo aviso, NO mostramos nada cuando existe 'notification'.
  if (payload.notification) {
    return;
  }

  // Los mensajes de solo 'data' no se muestran solos: el Service Worker debe
  // renderizarlos. Fusionamos los datos para que funcione en ambas plataformas.
  const data = payload.data ?? {};
  const title = data.title ?? "ALPAC";
  const body = data.body ?? "";
  const image = typeof data.image === "string" && data.image.trim().length > 0
    ? data.image.trim()
    : undefined;
  const icon = (data.icon && data.icon.trim()) || "/web-app-manifest-192x192.png";
  const url = data.url ?? data.path ?? "/";

  const uniqueTag =
    data.notification_id ??
    payload.messageId ??
    `notif-${Date.now()}-${Math.random().toString(36).slice(2)}`;

  const notificationOptions: ExtendedNotificationOptions = {
    body,
    icon,
    badge: icon,
    tag: uniqueTag,
    data: { url },
    vibrate: [200, 100, 200],
  };

  if (image) {
    notificationOptions.image = image;
  }

  return self.registration
    .showNotification(title, notificationOptions)
    .catch(() =>
      // Respaldo para navegadores/WebKit estrictos (ej. iOS PWA) si rechazan alguna opción extendida
      self.registration.showNotification(title, {
        body,
        icon,
        tag: uniqueTag,
        data: { url },
      }),
    );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const rawData = event.notification.data as
    | {
        url?: string;
        path?: string;
        FCM_MSG?: { data?: { url?: string; path?: string } };
      }
    | undefined;

  const rawUrl =
    rawData?.url ??
    rawData?.path ??
    rawData?.FCM_MSG?.data?.url ??
    rawData?.FCM_MSG?.data?.path ??
    "/";

  const normalizedPath = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`;

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(async (clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            let targetUrl = normalizedPath;
            try {
              const currentPathname = new URL(client.url).pathname;
              const firstSegment = currentPathname.split("/").filter(Boolean)[0];
              if (
                firstSegment &&
                firstSegment !== "auth" &&
                normalizedPath !== "/" &&
                !normalizedPath.startsWith(`/${firstSegment}/`) &&
                normalizedPath !== `/${firstSegment}`
              ) {
                targetUrl = `/${firstSegment}${normalizedPath}`;
              }
            } catch {
              // ignore URL parse error
            }

            if (targetUrl !== "/") {
              client.postMessage({
                type: "NOTIFICATION_NAVIGATE",
                url: targetUrl,
              });
              if ("navigate" in client && typeof client.navigate === "function") {
                try {
                  await client.navigate(targetUrl);
                } catch {
                  // postMessage fallback handles SPA navigation
                }
              }
            }

            return client.focus();
          }
        }
        return self.clients.openWindow(normalizedPath);
      }),
  );
});