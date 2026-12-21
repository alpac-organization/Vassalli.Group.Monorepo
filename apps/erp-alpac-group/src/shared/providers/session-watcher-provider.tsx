import { useEffect } from "react";
import { AxiosHttpAdapter } from "@app/core/adapters/axiosAdapter";
import { CookieStorageAdapter } from "@app/core/adapters/cookie-storage-adapter";
import {
  clearControlVacationsSelectionStorage,
  clearPayrollSelectionStorage,
  clearSessionPersistedStores,
} from "@app/modules/auth/utils/save-state-storage";
import { useInactivityStore } from "@app/shared/stores/useInactivityStore";
import { useUserStore } from "@app/shared/stores/useUserStore";

const DEFAULT_REVOKED_MESSAGE =
  "Tu sesión fue cerrada porque se inició sesión en otro dispositivo.";
const RECONNECT_DELAY_MS = 5_000;

function forceRevokedLogout(message?: string) {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(
        "erp_session_revoked_message",
        message || DEFAULT_REVOKED_MESSAGE,
      );
    } catch {
      // ignore storage errors
    }
  }

  AxiosHttpAdapter.clearAccessToken();
  clearControlVacationsSelectionStorage();
  clearPayrollSelectionStorage();
  clearSessionPersistedStores();
  CookieStorageAdapter.clearAuth();
  useInactivityStore.getState().recordActivity();

  if (typeof window !== "undefined" && window.location.pathname !== "/auth") {
    window.location.href = "/auth";
  }
}

export const SessionWatcherProvider = () => {
  const companyId = useUserStore((state) => state.companyId);

  useEffect(() => {
    if (!companyId || !CookieStorageAdapter.hasSession()) return;
    if (typeof window !== "undefined" && window.location.pathname === "/auth") {
      return;
    }

    const baseUrl = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
    const apiKey = (import.meta.env.VITE_API_KEY || "").trim();
    if (!baseUrl) return;

    let isDisposed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let abortController: AbortController | null = null;

    const scheduleReconnect = () => {
      if (isDisposed || !CookieStorageAdapter.hasSession()) return;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(() => {
        void connect();
      }, RECONNECT_DELAY_MS);
    };

    const connect = async () => {
      if (isDisposed || !CookieStorageAdapter.hasSession()) return;

      abortController?.abort();
      abortController = new AbortController();

      const headers: Record<string, string> = {
        Accept: "text/event-stream",
      };

      if (apiKey) {
        headers["x-api-key"] = apiKey;
      }

      const token = AxiosHttpAdapter.getAccessToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      try {
        const response = await fetch(
          `${baseUrl}/companies/${companyId}/auth/session-events`,
          {
            method: "GET",
            credentials: "include",
            headers,
            signal: abortController.signal,
            cache: "no-store",
          },
        );

        if (response.status === 401) {
          try {
            const body = (await response.json()) as {
              error?: { typeError?: string; description?: string };
            };
            if (body?.error?.typeError === "Session_Revoked") {
              forceRevokedLogout(body.error.description);
              return;
            }
          } catch {
            // ignore json parse errors
          }

          scheduleReconnect();
          return;
        }

        if (!response.ok || !response.body) {
          scheduleReconnect();
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";
        let currentEvent = "";

        while (!isDisposed) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";

          for (const rawLine of lines) {
            const line = rawLine.trim();

            if (line === "") {
              currentEvent = "";
              continue;
            }

            if (line.startsWith(":")) {
              continue;
            }

            if (line.startsWith("event:")) {
              currentEvent = line.slice("event:".length).trim();
              continue;
            }

            if (line.startsWith("data:") && currentEvent === "session_revoked") {
              const rawData = line.slice("data:".length).trim();
              let message = DEFAULT_REVOKED_MESSAGE;
              try {
                const parsed = JSON.parse(rawData) as { description?: string };
                if (parsed?.description) {
                  message = parsed.description;
                }
              } catch {
                // fallback to default message
              }
              forceRevokedLogout(message);
              return;
            }
          }
        }

        scheduleReconnect();
      } catch (error) {
        if ((error as { name?: string })?.name === "AbortError") {
          return;
        }
        scheduleReconnect();
      }
    };

    void connect();

    return () => {
      isDisposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      abortController?.abort();
    };
  }, [companyId]);

  return null;
};
