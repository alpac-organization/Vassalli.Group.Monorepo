import type { PhysicalCountStatusEnum } from "@app/modules/Inventory/domain/enums/physical-count-status.enum";

export interface CreatePhysicalCountResponse {
   physical_count_id: string;
}

export interface PhysicalCountListItem {
   physical_count_id: string;
   status: PhysicalCountStatusEnum;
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
   system_stock: number;
   physical_stock: number | null;
   difference: number | null;
   observations: string | null;
   counted_by_name: string | null;
   counted_at: string | null;
}

export interface PhysicalCountSummary {
   physical_count_id: string;
   company_id: string;
   branch_id: string;
   branch_name: string | null;
   status: PhysicalCountStatusEnum;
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
