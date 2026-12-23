import type { AssignmentOperationalStatus } from "@app/modules/warehouse/domain/ApiContract/Requests/warehouse-requests/warehouse-managua/warehouse-assignment/assignment-enums";
import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export interface AssignmentOperationalDto {
  assignment_id: string;
  operational_order_id: string;
  reception_code?: string | null;
  po_code?: string | null;
  document_number?: string | null;
  document_type?: number | string | null;
  customer_id?: string | null;
  customer_name?: string | null;
  status: AssignmentOperationalStatus | number | string;
  is_alerted?: boolean;
  total_merchandise_count: number;
  merchandise_with_warehouse_count: number;
  merchandise_with_collaborators_count: number;
  merchandise_with_equipment_count: number;
  created_at: string;
}

export type GetAssignmentsResponse =
  PaginateBaseResponse<AssignmentOperationalDto>;
