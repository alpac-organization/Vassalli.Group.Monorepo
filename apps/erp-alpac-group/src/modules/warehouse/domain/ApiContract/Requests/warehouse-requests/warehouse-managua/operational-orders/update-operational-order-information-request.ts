import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface MerchandiseInformation {
	merchandise: string | null;
	merchandise_description: string | null;
	quantity?: number | null;
	weight?: number | null;
	package_count?: number | null;
	merchandise_id?: string | null;
	merchandise_presentation_id?: string | null;
	consignee_customer_id?: string | null;
}

export interface UpdateOperationalOrderInformationRequest extends BaseRequest {
	operational_order_id?: string;
	operationalOrderId?: string;
	customer_id?: string | null;
	agency_id?: string | null;
	billing_mode?: string | null;
	package_amount?: number | null;
	merchandise_weight?: number | null;
	shipping_company?: string | null;
	consignee?: string | null;
	sender?: string | null;
	is_alerted?: boolean | null;
	is_in_transit?: boolean | null;
	description?: string | null;
	document_number?: string | null;
	merchandises?: MerchandiseInformation[] | null;
	consignees?: Array<{ customer_id: string }> | null;
	remove_consignees?: string[] | null;
}
