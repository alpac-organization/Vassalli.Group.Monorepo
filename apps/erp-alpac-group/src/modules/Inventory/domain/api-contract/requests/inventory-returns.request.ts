export type InventoryReturnReason =
  | "IncorrectOrWrongProduct"
  | "MaterialSurplus"
  | "OperationCancellation";

export type InventoryReturnStatus =
  | "PendingApproval"
  | "Approved"
  | "InTransit"
  | "UnderSupplierClaim"
  | "Completed"
  | "Rejected"
  | "Annulled";

export type InventoryReturnResolutionType =
  | "ReturnToStock"
  | "SupplierPhysicalReplacement"
  | "SupplierCreditNoteOrCash"
  | "AccountingAdjustmentWriteOff";

export interface GetInventoryReturnsRequest {
  company_id: string;
  module_code: string;
  branch_id?: string;
  work_area_id?: string;
  code?: string;
  output_code?: string;
  status?: InventoryReturnStatus | "";
  reason?: InventoryReturnReason | "";
  page_number?: number;
  page_size?: number;
}

export interface GetInventoryReturnDetailRequest {
  company_id: string;
  module_code: string;
  inventory_return_id: string;
}

export interface CreateInventoryReturnItemPayload {
  product_stock_id: string;
  returned_quantity: number;
  condition_notes?: string;
}

export interface CreateInventoryReturnRequest {
  company_id: string;
  module_code: string;
  inventory_output_id: string;
  reason: InventoryReturnReason;
  observations?: string;
  purchase_order_id?: string;
  items: CreateInventoryReturnItemPayload[];
  evidence_images_base64?: string[];
}

export interface ReviewInventoryReturnRequest {
  company_id: string;
  module_code: string;
  inventory_return_id: string;
  approve: boolean;
  rejection_reason?: string;
}

export interface ReceiveInventoryReturnRequest {
  company_id: string;
  module_code: string;
  inventory_return_id: string;
  acta_signed_base64?: string;
  observations?: string;
  send_to_supplier_claim?: boolean;
  reject_entry?: boolean;
  rejection_reason?: string;
}

export interface ResolveInventoryReturnRequest {
  company_id: string;
  module_code: string;
  inventory_return_id: string;
  resolution_type: InventoryReturnResolutionType;
  resolution_notes?: string;
  credit_note_or_receipt_number?: string;
  reject_entry?: boolean;
  rejection_reason?: string;
}
