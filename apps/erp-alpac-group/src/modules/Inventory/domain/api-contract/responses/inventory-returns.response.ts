import type {
  InventoryReturnReason,
  InventoryReturnResolutionType,
  InventoryReturnStatus,
} from "../requests/inventory-returns.request";

export interface InventoryReturnDto {
  inventory_return_id: string;
  code: string;
  inventory_output_id: string;
  output_code: string;
  request_code: string | null;
  request_type: "Supply" | "Fuel" | null;
  reason: InventoryReturnReason;
  status: InventoryReturnStatus;
  resolution_type: InventoryReturnResolutionType | null;
  work_area_name: string;
  cost_center_name: string;
  warehouse_name: string | null;
  requested_by_user_name: string;
  items_count: number;
  total_returned_quantity: number;
  created_at: string;
}

export interface PagedInventoryReturnsResponse {
  data: InventoryReturnDto[];
  page_number: number;
  page_size: number;
  total: number;
}

export interface InventoryReturnItemDto {
  inventory_return_item_id: string;
  product_stock_id: string;
  product_id: string;
  product_code: string;
  product_name: string;
  unit_measure_id: string;
  unit_measure_name: string;
  unit_measure_symbol: string;
  dispatched_quantity: number;
  returned_quantity: number;
  unit_cost: number;
  condition_notes: string | null;
}

export interface InventoryReturnEvidenceDto {
  image_id: string;
  image_url: string | null;
}

export interface InventoryReturnDetailDto {
  inventory_return_id: string;
  code: string;
  inventory_output_id: string;
  output_code: string;
  request_code: string | null;
  request_type: "Supply" | "Fuel" | null;
  reason: InventoryReturnReason;
  status: InventoryReturnStatus;
  resolution_type: InventoryReturnResolutionType | null;
  observations: string | null;
  resolution_notes: string | null;
  rejection_reason: string | null;
  credit_note_or_receipt_number: string | null;
  acta_signed_url: string | null;
  branch_id: string;
  branch_name: string;
  work_area_id: string;
  work_area_name: string;
  cost_center_id: string;
  cost_center_name: string;
  warehouse_id: string | null;
  warehouse_name: string | null;
  purchase_order_id: string | null;
  requested_by_user_name: string;
  requested_by_user_email?: string | null;
  requested_by_user_picture_url?: string | null;
  approved_by_user_name: string | null;
  approved_by_user_email?: string | null;
  approved_by_user_picture_url?: string | null;
  approved_at: string | null;
  received_by_user_name: string | null;
  received_by_user_email?: string | null;
  received_by_user_picture_url?: string | null;
  received_at: string | null;
  resolved_by_user_name: string | null;
  resolved_by_user_email?: string | null;
  resolved_by_user_picture_url?: string | null;
  resolved_at: string | null;
  created_at: string;
  items: InventoryReturnItemDto[];
  evidence_images: InventoryReturnEvidenceDto[];
  generated_inventory_entry_ids: string[];
}
