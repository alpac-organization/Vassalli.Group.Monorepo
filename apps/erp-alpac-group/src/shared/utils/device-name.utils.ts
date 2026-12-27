import { getBrowserName } from "@app/core/enums/user-agent.enum";

const Devices = {
   ["iPhone"]: "iPhone",
   ["iPad"]: "iPad",
   ["Android"]: "Android",
   ["Windows"]: "Windows",
   ["Macintosh"]: "Mac",
   ["CrOS"]: "Chrome OS",
   ["Linux"]: "Linux",
} as const;

const DEVICE_INSTALLATION_ID_KEY = "alpac_device_installation_id";

export type DevicePlatform = "web" | "pwa_desktop" | "pwa_mobile" | "android" | "ios";

export const getDeviceInstallationId = (): string => {
   if (typeof window === "undefined") return "server";
   try {
      const existing = localStorage.getItem(DEVICE_INSTALLATION_ID_KEY);
      if (existing && existing.trim().length > 0) return existing.trim();

      const generated =
         typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
            ? crypto.randomUUID()
            : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

      localStorage.setItem(DEVICE_INSTALLATION_ID_KEY, generated);
      return generated;
   } catch {
      return `dev-${Date.now()}`;
   }
};

export const isInstalledApp = (): boolean => {
   if (typeof window === "undefined") return false;
   const nav = window.navigator as Navigator & { standalone?: boolean };
   return Boolean(
      window.matchMedia?.("(display-mode: standalone)").matches ||
      window.matchMedia?.("(display-mode: window-controls-overlay)").matches ||
      window.matchMedia?.("(display-mode: minimal-ui)").matches ||
      window.matchMedia?.("(display-mode: fullscreen)").matches ||
      nav.standalone === true,
   );
};

export const getDevicePlatform = (): DevicePlatform => {
   if (typeof navigator === "undefined" || typeof window === "undefined") return "web";
   const ua = navigator.userAgent;
   const standalone = isInstalledApp();

   const isIOS = /iPad|iPhone|iPod/.test(ua) && !("MSStream" in window);
   const isAndroid = /Android/i.test(ua);
   const isMobile = isIOS || isAndroid || /Mobi/i.test(ua);

   if (isIOS) return "ios";
   if (isAndroid) return standalone ? "pwa_mobile" : "android";
   if (isMobile) return standalone ? "pwa_mobile" : "web";
   return standalone ? "pwa_desktop" : "web";
};

export const getDeviceName = () => {

   const userAgent = navigator.userAgent;
   const browser = getBrowserName(userAgent);

   const device = Object.keys(Devices).find((key) => userAgent.includes(key));
   const deviceName = Devices[device as keyof typeof Devices] ?? "Dispositivo";

   return `${browser} ${deviceName}`;
}