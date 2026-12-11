import type { EnumType } from "@app/shared/types/enum.type";


export const TransportUnit: Record<string, EnumType> = {
  Container: { value: 1, label: "Contenedor" },
  Van: { value: 2, label: "Camión" },
  ReeferCargo: { value: 3, label: "Carga refrigerada" },
  Vehicle: { value: 4, label: "Vehículo" },
};

export const TransportUnitOptions: EnumType[] = Object.values(TransportUnit);

export type TransportUnitType = (typeof TransportUnit)[keyof typeof TransportUnit];

/**
 * Normaliza el valor de `transport_unit` que puede llegar como número (1..4)
 * o como nombre del enum del backend ("Container", "Van", "ReeferCargo",
 * "Vehicle"), ya que el API serializa enums por nombre.
 */
export const normalizeTransportUnitValue = (
  value?: string | number | null,
): number | null => {
  if (value === null || value === undefined || value === "") return null;

  const numeric = Number(value);
  if (!Number.isNaN(numeric)) return numeric;

  const normalized = String(value).toLowerCase();
  if (normalized.includes("container")) return 1;
  if (normalized.includes("reefer")) return 3;
  if (normalized.includes("van")) return 2;
  if (normalized.includes("vehicle")) return 4;
  return null;
};
