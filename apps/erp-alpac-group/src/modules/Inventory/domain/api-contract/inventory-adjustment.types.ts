import type { PhysicalCountTypeEnum } from "@app/modules/Inventory/domain/enums/physical-count-type.enum";
import type {
   InventoryAdjustmentDeductibleTypeEnum,
   InventoryAdjustmentReasonEnum,
   InventoryAdjustmentStatusEnum,
} from "@app/modules/Inventory/domain/enums/inventory-adjustment.enum";

export interface InventoryAdjustmentRequestItem {
   inventory_adjustment_request_id: string;
   code: string;
   physical_count_id: string;
   physical_count_line_id: string;
   count_type: PhysicalCountTypeEnum;
   branch_id: string;
   branch_name: string | null;
   work_area_id: string;
   work_area_name: string | null;
   cost_center_id: string;
   cost_center_name: string | null;
   product_id: string;
   product_code: string | null;
   product_name: string | null;
   unit_measure: string | null;
   system_quantity: number;
   physical_quantity: number;
   adjustment_quantity: number;
   is_surplus: boolean;
   unit_cost: number;
   total_cost: number;
   reason: InventoryAdjustmentReasonEnum;
   deductible_type?: InventoryAdjustmentDeductibleTypeEnum | null;
   status: InventoryAdjustmentStatusEnum;
   justification: string;
   collaborator_id: string | null;
   collaborator_name: string | null;
   collaborator_identification: string | null;
   collaborator_picture_url?: string | null;
   charge_justification: string | null;
   apply_payroll_deduction: boolean;
   number_fortnights: number | null;
   deduction_amount: number | null;
   deduction_id: string | null;
   requested_by_name: string | null;
   requested_by_picture_url?: string | null;
   created_at: string;
   reviewed_by_name: string | null;
   reviewed_by_picture_url?: string | null;
   reviewed_at: string | null;
   review_comments: string | null;
   inventory_entry_id: string | null;
   inventory_entry_code: string | null;
   inventory_output_id: string | null;
   inventory_output_code: string | null;
   kardex_id: string | null;
}

export interface CreateInventoryAdjustmentRequestPayload {
   company_id: string;
   module_code: string;
   physical_count_id: string;
   physical_count_line_id: string;
   reason: InventoryAdjustmentReasonEnum;
   deductible_type?: InventoryAdjustmentDeductibleTypeEnum | null;
   justification: string;
   collaborator_id?: string | null;
   charge_justification?: string | null;
}

export interface CreateInventoryAdjustmentResponse {
   inventory_adjustment_request_id: string;
   code: string;
}

export interface GetInventoryAdjustmentsRequest {
   company_id: string;
   module_code: string;
   branch_id?: string;
   physical_count_id?: string;
   status?: InventoryAdjustmentStatusEnum | "";
   reason?: InventoryAdjustmentReasonEnum | "";
   deductible_type?: InventoryAdjustmentDeductibleTypeEnum | "";
   is_surplus?: boolean;
   count_type?: PhysicalCountTypeEnum | "";
   code?: string;
   page_number?: number;
   page_size?: number;
}

export interface ReviewInventoryAdjustmentPayload {
   company_id: string;
   module_code: string;
   adjustment_request_id: string;
   approve: boolean;
   review_comments?: string;
   apply_payroll_deduction?: boolean;
   number_fortnights?: number;
   deduction_amount?: number;
}

export interface ReviewInventoryAdjustmentResponse {
   inventory_adjustment_request_id: string;
   status: InventoryAdjustmentStatusEnum;
   inventory_entry_id: string | null;
   inventory_output_id: string | null;
   kardex_id: string | null;
   deduction_id: string | null;
}
