import type { PhysicalCountStatusEnum } from "@app/modules/Inventory/domain/enums/physical-count-status.enum";
import type { PhysicalCountTypeEnum } from "@app/modules/Inventory/domain/enums/physical-count-type.enum";
import type {
   InventoryAdjustmentReasonEnum,
   InventoryAdjustmentStatusEnum,
} from "@app/modules/Inventory/domain/enums/inventory-adjustment.enum";

export interface CreatePhysicalCountResponse {
   physical_count_id: string;
}

export interface PhysicalCountListItem {
   physical_count_id: string;
   status: PhysicalCountStatusEnum;
   count_type: PhysicalCountTypeEnum;
   notes: string | null;
   created_at: string;
   created_by_name: string | null;
   completed_at: string | null;
   total_lines: number;
}

export interface PhysicalCountLine {
   physical_count_line_id: string;
   physical_count_id: string;
   product_stock_id: string;
   product_code: string | null;
   product_name: string | null;
   unit_measure?: string | null;
   unit_measure_type?: string | number | null;
   system_stock: number;
   physical_stock: number | null;
   difference: number | null;
   observations: string | null;
   counted_by_name: string | null;
   counted_at: string | null;
   unit_cost?: number;
   adjustment_request_id?: string | null;
   adjustment_request_code?: string | null;
   adjustment_status?: InventoryAdjustmentStatusEnum | null;
   adjustment_reason?: InventoryAdjustmentReasonEnum | null;
}

export interface PhysicalCountSummary {
   physical_count_id: string;
   company_id: string;
   branch_id: string;
   branch_name: string | null;
   status: PhysicalCountStatusEnum;
   count_type: PhysicalCountTypeEnum;
   notes: string | null;
   created_at: string;
   created_by: string;
   created_by_name: string | null;
   completed_at: string | null;
   completed_by: string | null;
   completed_by_name: string | null;
   total_lines: number;
   completed_lines: number;
   pending_lines: number;
   can_print: boolean;
}

export interface PhysicalCountLinesPage {
   data: PhysicalCountLine[];
   page_number: number;
   page_size: number;
   total: number;
   physical_count: PhysicalCountSummary;
}
