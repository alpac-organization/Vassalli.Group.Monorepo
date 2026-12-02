import type { EnumType } from "@app/shared/types/enum.type";

/**
 * @enum ServicesTypeEnum
 * @description Tipos de servicio disponibles en el sistema.
 * Debe mantenerse alineado con ERP.Core.Database.Domain.Enums.ServicesType.
 */
export const ServicesTypeEnum = {
  Warehouse: { value: 1, label: "Almacén", stringValue: "Warehouse" },
  Agency: { value: 2, label: "Agencia", stringValue: "Agency" },
} as const;

export type ServicesTypeEnum = (typeof ServicesTypeEnum)[keyof typeof ServicesTypeEnum];

export const ServicesTypeOptions: EnumType[] = Object.values(ServicesTypeEnum).sort((a, b) =>
  a.label.localeCompare(b.label),
);
