import { DRIVER_AUTHORIZATION_STORAGE_KEY } from "../utils/driver-authorization.constants";

import type { DriverAuthorizationList } from "../types/driver-authorization.types";

const canUseStorage = (): boolean =>
  typeof window !== "undefined" && Boolean(window.localStorage);

export const getDriverAuthorizationList = (
  storageKey: string = DRIVER_AUTHORIZATION_STORAGE_KEY,
): DriverAuthorizationList | null => {
  if (!canUseStorage()) return null;

  try {
    const raw = window.localStorage.getItem(storageKey);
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
  storageKey: string = DRIVER_AUTHORIZATION_STORAGE_KEY,
): void => {
  if (!canUseStorage()) return;
  window.localStorage.setItem(storageKey, JSON.stringify(list));
};

export const clearDriverAuthorizationList = (
  storageKey: string = DRIVER_AUTHORIZATION_STORAGE_KEY,
): void => {
  if (!canUseStorage()) return;
  window.localStorage.removeItem(storageKey);
};
