import type { ProductUsageType } from "@app/core/enums/product-usage-type.enum";
import type { CategoryType } from "@app/modules/product/domain/enums/category-type.enum";
import type { GetProductResponse } from "@app/modules/product/domain/ApiContract/Responses/product/get-product.response";

export type SelectableCatalogProduct = GetProductResponse;

export type SelectProductModalProps = {
	isOpen: boolean;
	selectionType?: "single" | "multiple";
	excludeProductIds?: string[];
	title?: string;
	description?: string;
	confirmLabel?: string;
	productUsageType?: ProductUsageType;
	categoryType?: CategoryType;
	costCenterId?: string;
	branchId?: string;
	onClose: () => void;
	onSelect: (products: SelectableCatalogProduct[]) => void;
};
