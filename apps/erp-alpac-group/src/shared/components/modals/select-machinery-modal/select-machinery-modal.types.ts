import type { EquipmentDto } from "@app/shared/services/equipment";

export type MachinerySelectionType = "single" | "multiple";

export interface SelectMachineryModalProps {
   isOpen: boolean;
   title?: string;
   description?: string;
   tableTitle?: string;
   confirmLabel?: string;
   selectionType?: MachinerySelectionType;
   selectedIds?: string[];
   branchId?: string;
   excludeIds?: string[];
   allowEmptyConfirm?: boolean;
   onClose?: () => void;
   onSelect?: (selectedMachinery: EquipmentDto[]) => void;
}
