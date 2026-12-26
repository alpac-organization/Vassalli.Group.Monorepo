import { createRoot } from "react-dom/client"
import { QueryClient } from "@tanstack/react-query"
import { createBrowserRouter } from "react-router-dom"
import { registerSW } from "virtual:pwa-register"

import Main from "@app/main"
import { MainRouter } from "@app/routers/main-router"
import { DatePickerProvider, ThemeProvider } from "@alpac/design-system"
import { InactivityProvider } from "@app/shared/providers/inactivity-provider"
import { SessionWatcherProvider } from "@app/shared/providers/session-watcher-provider"
import { MotionConfig } from "framer-motion"
import { withErrorElement } from "./shared/components/error-boundary/error-boundary.helper"

const SW_UPDATE_INTERVAL_MS = 30 * 60 * 1000;

registerSW({
   immediate: true,
   onRegisteredSW(_swUrl, registration) {
      if (!registration) return;

      // Verifica actualizaciones cada 30 min y al volver a la pestaña/PWA (sin forzar recarga ni parpadeo)
      window.setInterval(() => {
         if (document.visibilityState === "visible") {
            void registration.update();
         }
      }, SW_UPDATE_INTERVAL_MS);

      document.addEventListener("visibilitychange", () => {
         if (document.visibilityState === "visible") {
            void registration.update();
         }
      });
   },
});

const queryClient = new QueryClient()
const router = createBrowserRouter(withErrorElement(MainRouter));
const container = document.getElementById("root")!

const root = createRoot(container)

root.render(
   <ThemeProvider>
      <DatePickerProvider>
         <InactivityProvider />
         <SessionWatcherProvider />

         <MotionConfig reducedMotion="user">
            <Main
               router={router}
               queryClient={queryClient}
            />
         </MotionConfig>
      </DatePickerProvider>
   </ThemeProvider>
)