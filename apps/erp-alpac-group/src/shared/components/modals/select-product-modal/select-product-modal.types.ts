import type { ProductUsageType } from "@app/core/enums/product-usage-type.enum";
import type { CategoryType } from "@app/modules/product/domain/enums/category-type.enum";
import type { GetProductResponse } from "@app/modules/product/domain/ApiContract/Responses/product/get-product.response";

export type SelectableCatalogProduct = GetProductResponse;
export type ProductSelectionType = "single" | "multiple";

export type SelectProductModalProps = {
   isOpen: boolean;
   selectionType?: ProductSelectionType;
   selectedIds?: string[];
   excludeProductIds?: string[];
   title?: string;
   description?: string;
   tableTitle?: string;
   confirmLabel?: string;
   productUsageType?: ProductUsageType;
   categoryType?: CategoryType;
   costCenterId?: string;
   branchId?: string;
   allowEmptyConfirm?: boolean;
   onClose: () => void;
   onSelect: (products: SelectableCatalogProduct[]) => void;
};
