import type { OperationalOrderStatusType } from "@app/modules/warehouse/domain/enums/warehouse-managua/operational-order-status.enum";

export interface OngoingOperationsFilters {
  code: string;
  customer_cif: string;
  document_number: string;
  reception_code: string;
  document_type: string;
  status: OperationalOrderStatusType | "";
  is_alerted: boolean;
}

export interface SelectedOperationTarget {
  operation_order_id: string;
  po_code: string;
}
