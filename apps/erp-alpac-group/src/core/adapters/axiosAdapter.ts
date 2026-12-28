import axios, { AxiosError, type AxiosInstance } from "axios";
import type { IHttpHandler } from "@app/core/ports";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import { CookieStorageAdapter } from "@app/core/adapters/cookie-storage-adapter";
import type { CustomInternalAxiosRequestConfig } from "../interfaces/CustomInternalAxiosRequestConfig";
import type { IAuthenticationServices } from "@app/modules/auth/application/interfaces/IAuthenticationServices";
import type { LoginResponse } from "@app/modules/auth/domain/ApiContract/Responses/login.response";
import { AuthenticationServices } from "@app/modules/auth/infrastructure/services/AuthenticationServices";
import {
  INACTIVITY_TIMEOUT_MS,
  useInactivityStore,
} from "@app/shared/stores/useInactivityStore";
import { useServerErrorStore } from "@app/shared/stores/useServerErrorStore";
import {
  clearControlVacationsSelectionStorage,
  clearPayrollSelectionStorage,
  clearSessionPersistedStores,
} from "@app/modules/auth/utils/save-state-storage";
import { getDeviceName } from "@app/shared/utils/device-name.utils";
import { useUserStore } from "@app/shared/stores/useUserStore";

type ConfigType = {
  baseUrl?: string;
  apiKey?: string;
};

class AxiosHttpAdapter implements IHttpHandler {
  private instance: AxiosInstance;
  private apiKey: string;
  private authenticationService?: IAuthenticationServices;
  private static sharedAuthService?: IAuthenticationServices;
  private static inMemoryAccessToken: string | null = null;
  private static sharedRefreshPromise: Promise<LoginResponse | null> | null =
    null;
  private static sharedRefreshIntervalId?: ReturnType<typeof setInterval>;

  public static setAccessToken(token?: string | null) {
    AxiosHttpAdapter.inMemoryAccessToken = token ?? null;
  }

  public static getAccessToken(): string | null {
    return AxiosHttpAdapter.inMemoryAccessToken;
  }

  public static clearAccessToken() {
    AxiosHttpAdapter.inMemoryAccessToken = null;
  }

  public setAuthenticationService(
    authenticationService: IAuthenticationServices,
  ) {
    this.authenticationService = authenticationService;
    AxiosHttpAdapter.sharedAuthService = authenticationService;
  }

  constructor(config?: ConfigType) {
    const baseURL = config?.baseUrl || import.meta.env.VITE_API_URL;
    this.apiKey = (config?.apiKey || import.meta.env.VITE_API_KEY || "").trim();

    this.instance = axios.create({
      baseURL,
      withCredentials: true,
      headers: {
        "Content-Type": "application/json",
        ...(this.apiKey ? { "x-api-key": this.apiKey } : {}),
        "x-device-name": getDeviceName(),
      },
    });

    // Inicia un único intervalo compartido de refresh token cada 15 minutos
    AxiosHttpAdapter.ensureSharedRefreshInterval(
      15 * 60 * 1000,
      () => this.refreshToken(),
      () => this.logout(),
    );

    // Interceptor to request: garantiza x-api-key y adjunta X-CSRF-Token en peticiones mutantes (los JWT viajan en cookies HttpOnly)
    this.instance.interceptors.request.use((config) => {
      if (this.apiKey) {
        if (typeof config.headers?.set === "function") {
          config.headers.set("x-api-key", this.apiKey);
        } else {
          config.headers["x-api-key"] = this.apiKey;
        }
      }

      const isLoginRequest = config.url?.includes("/auth/login");
      const isRefreshRequest = config.url?.includes("/auth/refresh-token");

      if (
        AxiosHttpAdapter.inMemoryAccessToken &&
        !isLoginRequest &&
        !isRefreshRequest
      ) {
        if (typeof config.headers?.set === "function") {
          config.headers.set(
            "Authorization",
            `Bearer ${AxiosHttpAdapter.inMemoryAccessToken}`,
          );
        } else {
          config.headers["Authorization"] =
            `Bearer ${AxiosHttpAdapter.inMemoryAccessToken}`;
        }
      }

      const method = (config.method ?? "get").toLowerCase();
      const isMutating = ["post", "put", "patch", "delete"].includes(method);

      if (isMutating && !isLoginRequest) {
        const csrfToken = CookieStorageAdapter.getCsrfToken();
        if (csrfToken) {
          if (typeof config.headers?.set === "function") {
            config.headers.set("X-CSRF-Token", csrfToken);
          } else {
            config.headers["X-CSRF-Token"] = csrfToken;
          }
        }
      }

      return config;
    });

    // Interceptor to response
    this.instance.interceptors.response.use(
      (response) => {
        useServerErrorStore.getState().clearServerError();
        return response;
      },
      async (error: AxiosError<ApiErrorResponse>) => {
        const httpStatus = error.response?.status;

        const customError: ApiErrorResponse = {
          status: httpStatus ?? 500,
          error: {
            typeError:
              error.response?.data?.error?.typeError || "INTERNAL_CLIENT_ERROR",
            description:
              error.response?.data?.error?.description ||
              "Ocurrio un error inesperado en la comunicacion.",
          },
          createdAt:
            error.response?.data?.createdAt || new Date().toISOString(),
        };

        const originalRequest =
          error.config as CustomInternalAxiosRequestConfig;

        if (
          httpStatus === 401 &&
          customError.error.typeError === "Session_Revoked"
        ) {
          if (typeof window !== "undefined") {
            try {
              window.sessionStorage.setItem(
                "erp_session_revoked_message",
                customError.error.description,
              );
            } catch {
              // ignore storage errors
            }
          }
          this.logout();
          return Promise.reject(customError);
        }

        const isCsrfMismatch =
          httpStatus === 403 &&
          customError.error.typeError === "Invalid_Csrf_Token";

        if (
          (httpStatus === 401 || isCsrfMismatch) &&
          originalRequest &&
          !originalRequest._retry &&
          !originalRequest.url?.includes("auth/login") &&
          !originalRequest.url?.includes("auth/refresh-token")
        ) {
          // Marcar que ya se esta intentando renovar el token
          originalRequest._retry = true;

          try {
            // Intento renovar las cookies HttpOnly (compartiendo la promesa en vuelo si hay varios 401 paralelos)
            const response = await this.refreshToken();

            if (response) {
              if (response.access_token) {
                AxiosHttpAdapter.setAccessToken(response.access_token);
                if (typeof originalRequest.headers?.set === "function") {
                  originalRequest.headers.set(
                    "Authorization",
                    `Bearer ${response.access_token}`,
                  );
                } else {
                  originalRequest.headers["Authorization"] =
                    `Bearer ${response.access_token}`;
                }
              }

              const updatedCsrf = CookieStorageAdapter.getCsrfToken();
              if (updatedCsrf) {
                if (typeof originalRequest.headers?.set === "function") {
                  originalRequest.headers.set("X-CSRF-Token", updatedCsrf);
                } else {
                  originalRequest.headers["X-CSRF-Token"] = updatedCsrf;
                }
              }

              // Reintento la peticion original con el nuevo token en memoria y cookies HttpOnly
              return this.instance(originalRequest);
            } else {
              throw new Error("No se pudo renovar la sesión");
            }
          } catch (refreshTokenError) {
            const refreshErr = refreshTokenError as Partial<ApiErrorResponse> | undefined;
            const refreshStatus = refreshErr?.status;
            // Solo cerramos sesión si el servidor rechazó el refresh (401/403).
            // Evita cerrar sesión por micro-cortes de red al refrescar en móvil.
            if (refreshStatus === 401 || refreshStatus === 403) {
              this.logout();
            }

            // Rechazo la promesa para que el codigo que llama al servicio pueda manejar el error
            return Promise.reject(refreshTokenError);
          }
        }

        if (httpStatus === 503) {
          useServerErrorStore.getState().showServerError({
            status: httpStatus,
          });
        }

        return Promise.reject(customError);
      },
    );
  }

  private static ensureSharedRefreshInterval(
    miliseconds: number,
    refreshCallback: () => Promise<LoginResponse | null>,
    logoutCallback: () => void,
  ) {
    if (AxiosHttpAdapter.sharedRefreshIntervalId) return;

    AxiosHttpAdapter.sharedRefreshIntervalId = setInterval(async () => {
      if (!CookieStorageAdapter.hasSession()) return;

      const { isInactive, lastActivity } = useInactivityStore.getState();
      const now = Date.now();

      if (isInactive || now - lastActivity >= INACTIVITY_TIMEOUT_MS) {
        logoutCallback();
        return;
      }

      try {
        await refreshCallback();
      } catch (error) {
        console.warn("No fue posible refrescar el token en segundo plano:", error);
      }
    }, miliseconds);
  }

  private logout() {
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

  private async refreshToken(): Promise<LoginResponse | null> {
    const { isInactive, lastActivity } = useInactivityStore.getState();
    if (isInactive || Date.now() - lastActivity >= INACTIVITY_TIMEOUT_MS) {
      return null;
    }

    if (AxiosHttpAdapter.sharedRefreshPromise) {
      return AxiosHttpAdapter.sharedRefreshPromise;
    }

    const authService =
      this.authenticationService ?? AxiosHttpAdapter.sharedAuthService;
    const companyId = useUserStore.getState().companyId;

    if (!companyId || !authService || !CookieStorageAdapter.hasSession()) {
      return null;
    }

    AxiosHttpAdapter.sharedRefreshPromise = (async () => {
      try {
        const response = await authService.StartProcessToRefreshToken({
          company_id: companyId,
          refresh_token: "",
        });

        AxiosHttpAdapter.setAccessToken(response.access_token);
        CookieStorageAdapter.setCsrfToken(response.csrf_token);
        CookieStorageAdapter.setSessionActive();

        return response;
      } finally {
        AxiosHttpAdapter.sharedRefreshPromise = null;
      }
    })();

    return AxiosHttpAdapter.sharedRefreshPromise;
  }

  async get<T>(url: string, config?: object): Promise<T> {
    const response = await this.instance.get<T>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: object, config?: object): Promise<T> {
    const response = await this.instance.post<T>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: object, config?: object): Promise<T> {
    const response = await this.instance.put<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: object): Promise<T> {
    const response = await this.instance.delete<T>(url, config);
    return response.data;
  }

  async patch<T>(url: string, data?: object, config?: object): Promise<T> {
    const response = await this.instance.patch<T>(url, data, config);
    return response.data;
  }
}

// Exportamos la clase y las instancias singleton con el servicio de autenticacion configurado en ambas
export { AxiosHttpAdapter };
export const httpHandler = new AxiosHttpAdapter();

export const warehouseHttpHandler = new AxiosHttpAdapter({
  baseUrl: import.meta.env.VITE_API_URL_WAREHOUSE ?? "/api-warehouse",
  apiKey: import.meta.env.VITE_API_KEY_WAREHOUSE,
});

const defaultAuthenticationService = new AuthenticationServices(httpHandler);
httpHandler.setAuthenticationService(defaultAuthenticationService);
warehouseHttpHandler.setAuthenticationService(defaultAuthenticationService);
