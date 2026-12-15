import type { DriverAuthorizationStatus } from "../types/driver-authorization.types";

export const DRIVER_AUTHORIZATION_STORAGE_KEY =
  "corinto-driver-authorization-list:v1";

/**
 * Clave de almacenamiento aislada por empresa y módulo.
 * Evita que la lista de una empresa aparezca en otra dentro del mismo navegador.
 */
export const buildDriverAuthorizationStorageKey = (
  companyId: string,
  moduleCode: string,
): string =>
  `${DRIVER_AUTHORIZATION_STORAGE_KEY}:${companyId || "global"}:${
    moduleCode || "global"
  }`;

export const DRIVER_AUTHORIZATION_TEMPLATE_SHEET = "Formato_Para_Cliente";

export const DRIVER_AUTHORIZATION_TEMPLATE_FILE =
  "Formato_Lista_Conductores.xlsx";

export const DRIVER_AUTHORIZATION_HEADERS = [
  "No.",
  "Empresa / Cliente",
  "Nombre Completo Conductor",
  "Cédula / Pasaporte",
  "Teléfono Celular",
  "Vigencia Licencia",
  "Placa Cabezal",
  "Placa Remolque / Furgón",
  "Marca y Color Cabezal",
  "No. Contenedor / Marchamo",
  "Motivo Ingreso",
  "No. Orden / Cita",
  "Tipo de Pase",
  "Fecha Vencimiento Pase",
  "Estado (Uso Interno)",
] as const;

export const DRIVER_AUTHORIZATION_EXAMPLE_ROW = [
  "1",
  "Distribuidora Central S.A.",
  "Carlos Alberto Mendoza Ruiz",
  "001-150485-0023K",
  "8845-1234",
  "2028-12-15",
  "M 245-890",
  "RM 102-334",
  "Freightliner Blanco",
  "MSKU9045123 / #884920",
  "Descarga",
  "OC-2026-0894",
  "Recurrente",
  "2026-12-31",
  "Activo",
] as const;

export const DRIVER_STATUS_LABELS: Record<DriverAuthorizationStatus, string> =
  {
    activo: "Activo",
    bloqueado: "Bloqueado",
  };

export const DRIVER_STATUS_BADGE_CLASS: Record<
  DriverAuthorizationStatus,
  string
> = {
  activo:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200",
  bloqueado: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200",
};
