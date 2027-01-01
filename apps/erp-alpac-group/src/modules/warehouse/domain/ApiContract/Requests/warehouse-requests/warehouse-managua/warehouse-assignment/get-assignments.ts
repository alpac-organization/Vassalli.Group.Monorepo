import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { AssignmentOperationalStatus } from "@app/modules/warehouse/domain/enums/warehouse-managua/assignment-enums";

export interface GetAssignmentsQueryParams {
  operational_order_id?: string;
  page_number?: number;
  page_size?: number;
  status?: AssignmentOperationalStatus | number;
  document_number?: string;
  customer_id?: string;
  reception_code?: string;
  po_code?: string;
}

export interface GetAssignmentsRequest
  extends GetAssignmentsQueryParams,
    BaseRequest {}
