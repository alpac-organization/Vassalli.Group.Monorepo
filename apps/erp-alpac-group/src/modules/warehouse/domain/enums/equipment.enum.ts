export type FuelTypeValue = "Gasoline" | "Diesel" | "Lpg" | "Electric" | 1 | 2 | 3 | 4 | (string & {});

export const FuelTypeLabels: Record<string, string> = {
  Gasoline: "Gasolina",
  Diesel: "Diésel",
  Lpg: "GLP",
  Electric: "Eléctrico",
  "1": "Gasolina",
  "2": "Diésel",
  "3": "GLP",
  "4": "Eléctrico",
};

export function getFuelTypeLabel(fuelType?: FuelTypeValue | null): string {
  if (fuelType === undefined || fuelType === null) return "—";
  return FuelTypeLabels[String(fuelType)] ?? String(fuelType);
}

export function formatFuelTypes(
  fuelTypes?: Array<FuelTypeValue | { fuel_type: FuelTypeValue; is_primary?: boolean }> | null,
): string {
  if (!fuelTypes || fuelTypes.length === 0) return "—";
  const labels = fuelTypes
    .map((item) => getFuelTypeLabel(typeof item === "object" && item !== null ? item.fuel_type : item))
    .filter((label) => label && label !== "—");
  return labels.length > 0 ? labels.join(", ") : "—";
}

export function hasCombustibleFuel(
  fuelTypes?: Array<FuelTypeValue | { fuel_type: FuelTypeValue; is_primary?: boolean }> | null,
): boolean {
  if (!fuelTypes || fuelTypes.length === 0) return false;
  return fuelTypes.some((item) => {
    const raw = String(typeof item === "object" && item !== null ? item.fuel_type : item);
    return raw === "Gasoline" || raw === "Diesel" || raw === "Lpg" || raw === "1" || raw === "2" || raw === "3";
  });
}

export const EquipmentTypeLabels: Record<string, string> = {
  Forklift: "Montacargas",
  WheelLoader: "Cargadora frontal",
  Truck: "Camión",
  Pickup: "Camioneta",
  Conveyor: "Transportador",
  BrushCutter: "Desbrozadora",
  Generator: "Generador",
  PressureWasher: "Hidrolavadora",
  Blower: "Sopladora",
  WaterPump: "Motobomba",
};

export function getEquipmentTypeLabel(type?: string | null): string {
  if (!type) return "—";
  return EquipmentTypeLabels[type] ?? type;
}