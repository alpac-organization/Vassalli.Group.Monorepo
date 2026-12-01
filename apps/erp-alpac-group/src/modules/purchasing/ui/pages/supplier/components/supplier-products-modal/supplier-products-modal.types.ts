import type { ProductUsageType } from "@app/core/enums/product-usage-type.enum";
import type { GetSuppliersResponse } from "@app/modules/purchasing/domain/ApiContract/Responses/supplier/get-suppliers-response";

export interface SupplierProductsModalProps {
	isOpen: boolean;
	onClose: () => void;
	selectedSupplier: GetSuppliersResponse | null;
	productUsageType?: ProductUsageType;
	canAssociate?: boolean;
	onRequestSuccess?: (message: string) => void;
	onRequestError?: (message?: string) => void;
}
