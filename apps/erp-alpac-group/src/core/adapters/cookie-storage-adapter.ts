import Cookies from "js-cookie";

const STORAGE_KEYS = {
   CSRF_TOKEN: "erp_csrf_token",
   SESSION_ACTIVE: "erp_session_active",
   COMPANY_ALIAS: "company-data",
   USER_DATA: "user-data",
} as const;

const LEGACY_TOKEN_KEYS = ["erp_access_token", "erp_refresh_token"] as const;

type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

const COOKIE_PATH = "/";

const isSecureCookieContext = (): boolean =>
   typeof window !== "undefined" && window.location.protocol === "https:";

export const CookieStorageAdapter = {
   private_save: (key: StorageKey, value: string, expires: number) => {
      Cookies.set(key, value, {
         expires,
         secure: isSecureCookieContext(),
         sameSite: "lax",
         path: COOKIE_PATH,
      });
   },

   setCsrfToken: (token?: string | null) => {
      if (token) {
         CookieStorageAdapter.private_save(STORAGE_KEYS.CSRF_TOKEN, token, 7);
      }
   },

   getCsrfToken: () => Cookies.get(STORAGE_KEYS.CSRF_TOKEN),

   setSessionActive: () =>
      CookieStorageAdapter.private_save(STORAGE_KEYS.SESSION_ACTIVE, "1", 7),

   // Los tokens JWT y Refresh ahora son HttpOnly gestionados exclusivamente por el Backend
   setToken: (_token?: string | null) => undefined,
   getToken: (): string | undefined => undefined,
   removeToken: () =>
      Cookies.remove("erp_access_token", { path: COOKIE_PATH }),

   setRefreshToken: (_token?: string | null) => undefined,
   getRefreshToken: (): string | undefined => undefined,
   removeRefreshToken: () =>
      Cookies.remove("erp_refresh_token", { path: COOKIE_PATH }),

   setCompanyAlias: (alias: string) =>
      CookieStorageAdapter.private_save(STORAGE_KEYS.COMPANY_ALIAS, alias, 7),

   getCompanyAlias: () => Cookies.get(STORAGE_KEYS.COMPANY_ALIAS),

   removeCompanyAlias: () =>
      Cookies.remove(STORAGE_KEYS.COMPANY_ALIAS, { path: COOKIE_PATH }),

   getUserData: () => Cookies.get(STORAGE_KEYS.USER_DATA),

   removeUserData: () =>
      Cookies.remove(STORAGE_KEYS.USER_DATA, { path: COOKIE_PATH }),

   hasSession: () => {
      const hasIndicator = !!(
         Cookies.get(STORAGE_KEYS.CSRF_TOKEN) ||
         Cookies.get(STORAGE_KEYS.SESSION_ACTIVE)
      );
      const alias = Cookies.get(STORAGE_KEYS.COMPANY_ALIAS);
      return !!(hasIndicator && alias);
   },

   clearAuth: () => {
      Object.values(STORAGE_KEYS).forEach((key) =>
         Cookies.remove(key, { path: COOKIE_PATH }),
      );
      LEGACY_TOKEN_KEYS.forEach((key) =>
         Cookies.remove(key, { path: COOKIE_PATH }),
      );
   },
};
