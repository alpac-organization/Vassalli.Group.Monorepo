import { Badges, Checkbox, RadioButton, type TableColumn } from "@alpac/design-system";

import {
   getEquipmentTypeLabel,
   hasCombustibleFuel,
} from "@app/modules/warehouse/domain/enums/equipment.enum";
import type { EquipmentDto } from "@app/shared/services/equipment";
import type { EquipmentSelectionType } from "./select-equipment-modal.types";

export const SELECT_EQUIPMENT_PAGE_SIZE = 5;

export const isActiveEquipmentStatus = (
   status?: string | number | null,
): boolean => {
   if (status === undefined || status === null || status === "") return true;
   const normalized = String(status).trim().toLowerCase();
   return (
      normalized !== "outofservice" &&
      normalized !== "retired" &&
      normalized !== "4" &&
      normalized !== "5"
   );
};

export const filterEquipmentsLocally = (
   equipments: EquipmentDto[],
   searchTerm: string,
   excludeIds: Set<string>,
   onlyCombustible = false,
   onlyActive = true,
): EquipmentDto[] => {
   const query = searchTerm.trim().toLowerCase();

   return equipments.filter((equipment) => {
      if (excludeIds.has(equipment.equipment_id)) return false;
      if (onlyActive && !isActiveEquipmentStatus(equipment.status)) return false;
      if (onlyCombustible && !hasCombustibleFuel(equipment.fuel_types)) return false;
      if (!query) return true;

      const typeLabel = getEquipmentTypeLabel(equipment.equipment_type_name).toLowerCase();
      return (
         equipment.equipment_code?.toLowerCase().includes(query) ||
         equipment.equipment_brand?.toLowerCase().includes(query) ||
         equipment.equipment_model?.toLowerCase().includes(query) ||
         equipment.branch_code?.toLowerCase().includes(query) ||
         typeLabel.includes(query)
      );
   });
};

export interface BuildEquipmentColumnsParams {
   selectionType: EquipmentSelectionType;
   selectedIds: Set<string>;
   onSelectSingle: (equipment: EquipmentDto) => void;
   onToggleMultiple: (equipment: EquipmentDto) => void;
}

export const buildEquipmentColumns = ({
   selectionType,
   selectedIds,
   onSelectSingle,
   onToggleMultiple,
}: BuildEquipmentColumnsParams): TableColumn<EquipmentDto>[] => [
   {
      key: "select",
      label: "",
      render: (row) => {
         const isChecked = selectedIds.has(row.equipment_id);

         return (
            <div onClick={(event) => event.stopPropagation()}>
               {selectionType === "single" ? (
                  <RadioButton
                     name="select-equipment-single"
                     checked={isChecked}
                     onChange={() => onSelectSingle(row)}
                     aria-label={`Seleccionar ${row.equipment_code}`}
                  />
               ) : (
                  <Checkbox
                     checked={isChecked}
                     onChange={() => onToggleMultiple(row)}
                     aria-label={`Seleccionar ${row.equipment_code}`}
                  />
               )}
            </div>
         );
      },
   },
   {
      key: "equipment_code",
      label: "Código",
      render: (row) => (
         <span className="font-semibold text-slate-900 dark:text-slate-100">
            {row.equipment_code || "—"}
         </span>
      ),
   },
   {
      key: "equipment_brand",
      label: "Marca / Modelo",
      render: (row) => (
         <span className="text-slate-700 dark:text-slate-200">
            {[row.equipment_brand, row.equipment_model].filter(Boolean).join(" · ") || "—"}
         </span>
      ),
   },
   {
      key: "equipment_type_name",
      label: "Tipo",
      render: (row) => (
         <Badges
            color="info"
            className="border border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
            label={getEquipmentTypeLabel(row.equipment_type_name)}
         />
      ),
   },
   {
      key: "branch_code",
      label: "Sucursal",
      render: (row) => (
         <span className="text-slate-600 dark:text-slate-300">
            {row.branch_code || "—"}
         </span>
      ),
   },
];
