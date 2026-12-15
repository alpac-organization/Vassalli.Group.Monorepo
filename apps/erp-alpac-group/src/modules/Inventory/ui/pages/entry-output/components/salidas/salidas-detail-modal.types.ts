import type { InventoryOutputDetailDto, InventoryOutputDto } from "@app/modules/Inventory/domain/api-contract/responses/inventory-outputs.response";

export interface SalidasDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  isLoading: boolean;
  detailData?: InventoryOutputDetailDto;
  selectedOutput?: InventoryOutputDto | null;
  requestType?: string | null;
  onStartDispatch?: () => void | Promise<void>;
  onConfirmDispatch?: (evidenceImagesBase64: string[]) => void | Promise<void>;
  onRejectDispatch?: () => void | Promise<void>;
  isStartingDispatch?: boolean;
  isConfirmingDispatch?: boolean;
  isRejectingDispatch?: boolean;
}