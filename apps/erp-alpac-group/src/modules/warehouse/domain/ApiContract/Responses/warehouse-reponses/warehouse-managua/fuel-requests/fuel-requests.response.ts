import type { OutflowStatus } from "@app/core/enums/outflow-status.enum";
import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";
import type {
  WorkAreaInformation,
  CostCenterInformation,
  BranchInformation,
  EquipmentInformation,
  CustomerInformation,
  WarehouseInformation,
} from "@app/shared/interfaces/organization-information/organization-information";

export interface FuelRequestDto {
  fuel_request_id: string;
  fuel_request_code: string;
  outflow_status: OutflowStatus;
  requested_by_user_id: string;
  requested_by_user_name: string;
  requested_by_user_email?: string | null;
  requested_by_user_picture_url?: string | null;
  work_area_name?: string | null;
  cost_center_name?: string | null;
  equipment_code: string;
  equipment_brand: string;
  equipment_model: string | null;
  justification: string | null;
  created_at: string;
  requested_quantity?: number;
  can_generate_return?: boolean | null;
}

export interface FuelRequestDetailDto extends FuelRequestDto {
  work_area_information: WorkAreaInformation;
  cost_center_information: CostCenterInformation;
  branch_information: BranchInformation;
  equipment_information: EquipmentInformation;
  warehouse_information?: WarehouseInformation | null;
  customer_information: CustomerInformation;
  product_stock_id: string;
  product_stock_name: string;
  requested_quantity: number;
  unit_measure_symbol: string;
  requested_quantity_litters: number;
  mileage: number | null;
  engine_hours: number | null;
  previous_mileage: number | null;
  previous_engine_hours: number | null;
  approved_by_user_chief_name: string | null;
  annulled_by_user_chief_name: string | null;
  inventory_output_id?: string | null;
  inventory_output_code?: string | null;
  inventory_output_status?: string | null;
  dispatched_at?: string | null;
  returned_quantity?: number | null;
  remaining_returnable_quantity?: number | null;
}

export type PagedFuelRequestsResponse = PaginateBaseResponse<FuelRequestDto>;
