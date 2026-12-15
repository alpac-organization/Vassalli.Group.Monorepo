import type {
  DriverAuthorizationRecord,
  DriverAuthorizationStatus,
} from "../types/driver-authorization.types";
import type { DriverRecord } from "../types/driver.types";

export type AuthorizedDriverRowStatus = DriverRecord["status"];

/** Resumen de accesos a planta asociado a un conductor autorizado. */
export interface DriverPlantAccessSummary {
  entry_number?: number;
  exit_number?: number;
  arrived_at?: string;
  exited_at?: string;
}

/** Fila que consume la tabla de control de acceso. */
export interface AuthorizedDriverRow {
  id: string;
  identification_number: string;
  driverName: string;
  licensePlate: string;
  clientName: string;
  product: string;
  passType: string;
  passExpiration: string;
  licenseExpiration: string;
  /** Estado de acceso a planta (en espera / en planta / salió). */
  status: AuthorizedDriverRowStatus;
  /** Estado del conductor en la lista cargada (activo / bloqueado). */
  authorizationStatus: DriverAuthorizationStatus;
  entry_number: number;
  exit_number: number;
  arrived_time: string;
  exit_time: string;
}

const normalizeText = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const resolveDriverRowStatus = (
  entryNumber: number,
  exitNumber: number,
): AuthorizedDriverRowStatus => {
  if (entryNumber === 0 && exitNumber === 0) return "waiting";
  return entryNumber === exitNumber ? "entry" : "exit";
};

/**
 * Convierte un conductor autorizado (Excel) en una fila de control de acceso.
 *
 * Mientras el API de acceso a planta no esté disponible, los contadores de
 * entradas/salidas quedan en cero y el conductor aparece como "En espera".
 */
export const mapAuthorizedDriverToRow = (
  record: DriverAuthorizationRecord,
  index: number,
  access?: DriverPlantAccessSummary,
): AuthorizedDriverRow => {
  const entryNumber = access?.entry_number ?? 0;
  const exitNumber = access?.exit_number ?? 0;

  return {
    id: record.id || `authorized-driver-${index + 1}`,
    identification_number: record.id_number,
    driverName: record.driver_name,
    licensePlate: record.truck_plate,
    clientName: record.client_name,
    product: record.entry_reason,
    passType: record.pass_type,
    passExpiration: record.pass_expiration,
    licenseExpiration: record.license_expiration,
    status: resolveDriverRowStatus(entryNumber, exitNumber),
    authorizationStatus: record.status,
    entry_number: entryNumber,
    exit_number: exitNumber,
    arrived_time: access?.arrived_at ?? "",
    exit_time: access?.exited_at ?? "",
  };
};

export interface DriverAccessFilters {
  driverName?: string;
  identification?: string;
  clientName?: string;
  authorizationStatus?: DriverAuthorizationStatus;
}

export const filterDriverRows = (
  rows: AuthorizedDriverRow[],
  filters: DriverAccessFilters,
): AuthorizedDriverRow[] => {
  const driverName = normalizeText(filters.driverName ?? "");
  const identification = normalizeText(filters.identification ?? "");
  const clientName = filters.clientName ?? "";
  const authorizationStatus = filters.authorizationStatus;

  return rows.filter((row) => {
    if (driverName && !normalizeText(row.driverName).includes(driverName)) {
      return false;
    }

    if (
      identification &&
      !normalizeText(row.identification_number).includes(identification)
    ) {
      return false;
    }

    if (clientName && row.clientName !== clientName) {
      return false;
    }

    if (authorizationStatus && row.authorizationStatus !== authorizationStatus) {
      return false;
    }

    return true;
  });
};

/** Indica si el conductor está bloqueado en la lista cargada. */
export const isDriverBlocked = (row: AuthorizedDriverRow): boolean =>
  row.authorizationStatus === "bloqueado";

export interface AuthorizedDriversSummary {
  total: number;
  active: number;
  blocked: number;
}

/**
 * Totales de la lista cargada. Solo los conductores activos pueden operar en
 * control de acceso; los bloqueados se muestran como referencia.
 */
export const getAuthorizedDriversSummary = (
  records: DriverAuthorizationRecord[],
): AuthorizedDriversSummary => {
  const blocked = records.filter(
    (record) => record.status === "bloqueado",
  ).length;

  return {
    total: records.length,
    active: records.length - blocked,
    blocked,
  };
};

export const getClientOptions = (
  rows: AuthorizedDriverRow[],
): Array<{ value: string; label: string }> =>
  Array.from(new Set(rows.map((row) => row.clientName).filter(Boolean)))
    .sort((first, second) => first.localeCompare(second, "es"))
    .map((clientName) => ({ value: clientName, label: clientName }));

export const countDriversInsidePlant = (
  rows: AuthorizedDriverRow[],
): number =>
  rows.filter(
    (row) => !isDriverBlocked(row) && row.entry_number > row.exit_number,
  ).length;
