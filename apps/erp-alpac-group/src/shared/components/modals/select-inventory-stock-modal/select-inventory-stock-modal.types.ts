import type { InventoryStockDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/inventory-stocks/get-inventory-stocks-response";

export type InventoryStockSelectionType = "single" | "multiple";

export interface SelectInventoryStockModalProps {
   isOpen: boolean;
   title?: string;
   description?: string;
   tableTitle?: string;
   confirmLabel?: string;
   selectionType?: InventoryStockSelectionType;
   selectedIds?: string[];
   excludeIds?: string[];
   isFuel?: boolean;
   costCenterId?: string;
   allowEmptyConfirm?: boolean;
   onClose: () => void;
   onSelect: (selectedStocks: InventoryStockDto[]) => void;
}
