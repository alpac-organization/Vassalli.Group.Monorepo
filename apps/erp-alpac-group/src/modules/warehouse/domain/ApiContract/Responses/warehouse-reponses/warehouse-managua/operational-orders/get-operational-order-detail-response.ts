import type { DocumentType } from "@app/core/enums/document.enum";
import type { OperationalOrderStatusType } from "@app/modules/warehouse/domain/enums/warehouse-managua/operational-order-status.enum";
import type {
	AdditionalReceptionEntranceData,
	CustomBranchesInformation,
	ReceptionEntranceDetail,
	ReceptionTransportEntranceDto,
} from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/access-control/get-access-control-detail";
import type {
	CostCenterInformation,
	CustomerInformation,
} from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/operational-orders/get-operational-orders-response";

export type { CustomerInformation, CostCenterInformation };

export interface ReceptionEntranceInformation extends ReceptionEntranceDetail {
	reception_code?: string | null;
	reception_entrance_id?: string | null;
	vehicle_plate_number?: string | null;
	seal_number?: string | null;
	container_number?: string | null;
	country_of_origin?: string | null;
	document_type?: string | number | null;
	created_at?: string | null;
	additional_data?: AdditionalReceptionEntranceData | string | null;
	custom_branches_information?: CustomBranchesInformation | null;
	reception_transport_entrance_information?: ReceptionTransportEntranceDto | null;
}

export interface CustomerDto {
	customer_id?: string | null;
	cif_code?: string | null;
	legal_name?: string | null;
	trade_name?: string | null;
	identification_number?: string | null;
	customer_type?: string | null;
	tax_regime?: string | null;
}

export interface MerchandiseDetailDto {
	merchandise_id?: string | null;
	merchandise_name?: string | null;
	merchandise_presentation_id?: string | null;
	merchandise_presentation_name?: string | null;
	merchandise_description?: string | null;
	quantity?: number | null;
	weight?: number | null;
	package_count?: number | null;
}

export interface OperationalOrderConsigneeDetail {
	operational_order_consignee_id?: string | null;
	customer_id?: string | null;
	customer_name?: string | null;
	customer_cif?: string | null;
	customer?: CustomerDto | null;
	merchandises?: MerchandiseDetailDto[] | null;
}

export interface ConsolidatedSiblingDetail {
	operation_order_id?: string | null;
	document_number?: string | null;
	status?: OperationalOrderStatusType | null;
	is_alerted?: boolean | null;
}

export interface GetOperationalOrderDetailResponse {
	operation_order_id?: string | null;
	po_code?: string | null;
	status?: OperationalOrderStatusType | null;
	is_alerted?: boolean | null;
	is_consolidated?: boolean | null;
	description?: string | null;
	document_number?: string | null;
	document_type?: DocumentType | number | string | null;
	total_weight?: number | null;
	total_packages_count?: number | null;
	shipping_company?: string | null;
	sender?: string | null;
	is_in_transit?: boolean | null;
	agency_id?: string | null;
	agency_name?: string | null;
	consignees?: OperationalOrderConsigneeDetail[] | null;
	consignees_count?: number | null;
	billing_mode?: string | null;
	consolidated_group?: ConsolidatedSiblingDetail[] | null;
	customer_information?: CustomerInformation | null;
	cost_center_information?: CostCenterInformation | null;
	reception_entrance_information?: ReceptionEntranceInformation | null;
}

/**
 * Parsea el campo additional_data de la recepción si viene como string JSON serializado.
 */
export function parseOperationalOrderAdditionalData(
	additionalData: string | AdditionalReceptionEntranceData | null | undefined,
): AdditionalReceptionEntranceData | null {
	if (!additionalData) return null;
	if (typeof additionalData === "object") return additionalData;

	try {
		let parsed = JSON.parse(additionalData);
		if (typeof parsed === "string") {
			parsed = JSON.parse(parsed);
		}
		return parsed as AdditionalReceptionEntranceData;
	} catch {
		return null;
	}
}