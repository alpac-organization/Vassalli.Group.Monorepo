import type { EquipmentDto } from "@app/shared/services/equipment";

export type EquipmentSelectionType = "single" | "multiple";

export interface SelectEquipmentModalProps {
   isOpen: boolean;
   title?: string;
   description?: string;
   tableTitle?: string;
   confirmLabel?: string;
   selectionType?: EquipmentSelectionType;
   selectedIds?: string[];
   branchId?: string;
   excludeIds?: string[];
   onlyCombustible?: boolean;
   onlyActive?: boolean;
   allowEmptyConfirm?: boolean;
   onClose?: () => void;
   onSelect?: (selectedEquipments: EquipmentDto[]) => void;
}
