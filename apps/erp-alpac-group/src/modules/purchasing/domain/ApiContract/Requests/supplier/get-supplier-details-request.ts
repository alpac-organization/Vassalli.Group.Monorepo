import type { ProductUsageType } from "@app/core/enums/product-usage-type.enum";
import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetSupplierDetailsRequest extends BaseRequest {
	supplier_id: string;
	page_number?: number;
	page_size?: number;
	code?: string;
	product_name?: string;
	unit_measure_id?: string;
	product_usage_type?: ProductUsageType;
}
