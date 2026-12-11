import { DRIVER_AUTHORIZATION_STORAGE_KEY } from "../utils/driver-authorization.constants";

import type { DriverAuthorizationList } from "../types/driver-authorization.types";

const canUseStorage = (): boolean =>
  typeof window !== "undefined" && Boolean(window.localStorage);

export const getDriverAuthorizationList =
  (): DriverAuthorizationList | null => {
    if (!canUseStorage()) return null;

    try {
      const raw = window.localStorage.getItem(DRIVER_AUTHORIZATION_STORAGE_KEY);
      if (!raw) return null;

      const parsed = JSON.parse(raw) as DriverAuthorizationList;

      if (!parsed || !Array.isArray(parsed.records)) return null;

      return parsed;
    } catch {
      return null;
    }
  };

export const saveDriverAuthorizationList = (
  list: DriverAuthorizationList,
): void => {
  if (!canUseStorage()) return;
  window.localStorage.setItem(
    DRIVER_AUTHORIZATION_STORAGE_KEY,
    JSON.stringify(list),
  );
};

export const clearDriverAuthorizationList = (): void => {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(DRIVER_AUTHORIZATION_STORAGE_KEY);
};
