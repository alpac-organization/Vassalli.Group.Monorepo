import type { ReasonUse } from "@app/core/enums/reason-use.enum";
import type { OutflowStatus } from "@app/core/enums/outflow-status.enum";
import type { InventoryStockStatusEnum } from "@app/core/enums/inventory-stock-status.enum";
import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";
import type {
  WorkAreaInformation,
  CostCenterInformation,
  BranchInformation,
  WarehouseInformation,
  OperationalOrderInformation,
  EquipmentInformation,
  CustomerInformation,
} from "@app/shared/interfaces/organization-information/organization-information";

export interface SupplyRequestItemDetail {
  supply_request_item_id: string;
  product_stock_id: string;
  product_stock_name: string;
  product_code?: string | null;
  amount: number;
  returned_quantity?: number | null;
  remaining_returnable_quantity?: number | null;
  unit_measure_symbol?: string | null;
  unit_measure_name?: string | null;
  cost_center_name?: string | null;
  status?: InventoryStockStatusEnum | null;
  equipment_information?: EquipmentInformation | null;
  mileage_km?: number | null;
  engine_hours?: number | null;
}

export interface SupplyRequestDto {
  supply_request_id: string;
  supply_request_code: string;
  po_code: string | null;
  reason_use: ReasonUse;
  justification: string | null;
  outflow_status: OutflowStatus;
  requested_by_user_id: string;
  requested_by_user_name: string;
  requested_by_user_email?: string | null;
  requested_by_user_picture_url?: string | null;
  work_area_name: string | null;
  cost_center_name?: string | null;
  warehouse_code: string;
  created_at: string;
  items_count: number;
  can_generate_return?: boolean | null;
}

export interface SupplyRequestDetailDto extends SupplyRequestDto {
  work_area_information: WorkAreaInformation;
  cost_center_information: CostCenterInformation;
  branch_information: BranchInformation;
  warehouse_information: WarehouseInformation;
  operational_order_information: OperationalOrderInformation;
  equipment_information?: EquipmentInformation | null;
  customer_information?: CustomerInformation | null;
  duca_or_transport_order?: string | null;
  items: SupplyRequestItemDetail[];
  approved_by_user_chief_name: string | null;
  approved_by_user_chief_picture_url?: string | null;
  approved_at?: string | null;
  annulled_by_user_chief_name: string | null;
  inventory_output_id?: string | null;
  inventory_output_code?: string | null;
  inventory_output_status?: string | null;
  dispatched_at?: string | null;
}

export type PagedSupplyRequestsResponse = PaginateBaseResponse<SupplyRequestDto>;
