import type { TransportDocumentType } from "@app/core/enums/document.enum";
import type { OperationalOrderStatusType } from "@app/modules/warehouse/domain/enums/warehouse-managua/operational-order-status.enum";
import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export interface AvailableAssignmentConsignee {
	operational_order_consignee_id: string;
	customer_id: string;
	customer_name?: string | null;
	customer_cif?: string | null;
}

export interface AvailableAssignmentOperationalOrder {
	operation_order_id: string;
	reception_code?: string | null;
	po_code?: string | null;
	document_number?: string | null;
	document_type?: TransportDocumentType | number | string | null;
	status: OperationalOrderStatusType | number | string;
	is_consolidated: boolean;
	consignees: AvailableAssignmentConsignee[];
}

export type GetAvailableOperationalOrdersForAssignmentResponse =
	PaginateBaseResponse<AvailableAssignmentOperationalOrder>;
