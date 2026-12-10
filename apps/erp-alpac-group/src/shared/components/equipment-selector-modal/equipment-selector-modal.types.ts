import type { EquipmentDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/get-equipment.response";

export interface EquipmentSelectorModalProps {
   isOpen: boolean;
   onClose: () => void;
   equipments: EquipmentDto[];
   isLoading?: boolean;
   selectedIds: string[];
   onConfirm: (selectedIds: string[], selectedItems: EquipmentDto[]) => void;
   multiple?: boolean;
   title?: string;
   description?: string;
   confirmLabel?: string;
}
