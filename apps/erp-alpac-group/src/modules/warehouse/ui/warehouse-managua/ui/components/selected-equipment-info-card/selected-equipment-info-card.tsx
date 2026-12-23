import { Badges } from "@alpac/design-system";
import {
  getEquipmentTypeLabel,
  getFuelTypeLabel,
  hasCombustibleFuel,
} from "@app/modules/warehouse/domain/enums/equipment.enum";
import type { EquipmentDto } from "@app/shared/services/equipment";

interface SelectedEquipmentInfoCardProps {
  equipment: EquipmentDto;
  requestedLiters?: number;
  unitLabel?: string;
}

export function SelectedEquipmentInfoCard({
  equipment,
  requestedLiters,
  unitLabel = "gal",
}: SelectedEquipmentInfoCardProps) {
  const fuelTypes = equipment.fuel_types ?? [];
  const isElectricOnly =
    fuelTypes.length > 0 && !hasCombustibleFuel(fuelTypes);
  const tankCapacity = equipment.tank_capacity_liters;
  const exceedsTankCapacity = Boolean(
    tankCapacity != null &&
      tankCapacity > 0 &&
      requestedLiters != null &&
      Number.isFinite(requestedLiters) &&
      requestedLiters > tankCapacity,
  );

  const equipmentTitle = [
    equipment.equipment_code,
    [equipment.equipment_brand, equipment.equipment_model]
      .filter(Boolean)
      .join(" "),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex flex-col gap-1 rounded-md bg-slate-100/70 px-3 py-2 dark:bg-white/[0.04]">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
            {equipmentTitle || "Equipo seleccionado"}
          </span>
          {equipment.equipment_type_name ? (
            <Badges
              color="info"
              className="border border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
              label={getEquipmentTypeLabel(equipment.equipment_type_name)}
            />
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-1">
            <span>Acepta:</span>
            {fuelTypes.length > 0 ? (
              fuelTypes.map((ft, idx) => {
                const raw = String(ft.fuel_type);
                const isElectric = raw === "Electric" || raw === "4";
                return (
                  <Badges
                    key={`${raw}-${idx}`}
                    color="info"
                    className={
                      isElectric
                        ? "border border-sky-200 bg-sky-100 text-sky-800 dark:border-sky-800 dark:bg-sky-900/30 dark:text-sky-300"
                        : "border border-emerald-200 bg-emerald-100 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                    }
                    label={getFuelTypeLabel(ft.fuel_type)}
                  />
                );
              })
            ) : (
              <strong className="font-medium text-slate-700 dark:text-slate-200">
                No especificado
              </strong>
            )}
          </div>

          <span>
            Cap. máx.:{" "}
            <strong
              className={
                exceedsTankCapacity
                  ? "font-semibold text-amber-600 dark:text-amber-400"
                  : "font-semibold text-slate-800 dark:text-slate-100"
              }
            >
              {isElectricOnly
                ? "N/A (Eléctrico)"
                : tankCapacity != null && tankCapacity > 0
                  ? `${tankCapacity} ${unitLabel}`
                  : "No definida"}
            </strong>
          </span>

          {equipment.license_plate ? (
            <span>
              Placa:{" "}
              <strong className="font-medium text-slate-700 dark:text-slate-200">
                {equipment.license_plate}
              </strong>
            </span>
          ) : null}
        </div>
      </div>

      {isElectricOnly ? (
        <span className="text-xs font-medium text-sky-600 dark:text-sky-400">
          Equipo eléctrico: no consume combustible líquido ni GLP.
        </span>
      ) : null}

      {exceedsTankCapacity ? (
        <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
          La cantidad solicitada supera la capacidad máxima del tanque ({tankCapacity} {unitLabel}).
        </span>
      ) : null}
    </div>
  );
}
