import { Badges, Checkbox, RadioButton, type TableColumn } from "@alpac/design-system";

import type { ProductUsageType } from "@app/core/enums/product-usage-type.enum";
import type { GetProductRequest } from "@app/modules/product/domain/ApiContract/Requests/product/get-product.request";
import type {
   ProductSelectionType,
   SelectableCatalogProduct,
} from "./select-product-modal.types";

export const SELECT_PRODUCT_PAGE_SIZE = 6;

export function buildProductListFilters(
   companyId: string,
   moduleCode: string,
   productUsageType: ProductUsageType | undefined,
   overrides?: Partial<GetProductRequest>,
): GetProductRequest {
   return {
      company_id: companyId,
      module_code: moduleCode,
      category_product_id: "",
      page_number: 1,
      page_size: SELECT_PRODUCT_PAGE_SIZE,
      ...(productUsageType ? { product_usage_type: productUsageType } : {}),
      ...overrides,
      only_active: true,
   };
}

export function getDefaultProductModalTitle(
   productUsageType?: ProductUsageType,
): string {
   if (productUsageType === "Operational") {
      return "Seleccionar producto operacional";
   }
   if (productUsageType === "Administrative") {
      return "Seleccionar producto administrativo";
   }
   return "Seleccionar producto";
}

export function normalizeProducts(
   data:
      | SelectableCatalogProduct
      | SelectableCatalogProduct[]
      | null
      | undefined,
): SelectableCatalogProduct[] {
   if (!data) return [];
   if (Array.isArray(data)) return data;
   if ("product_id" in data) return [data];
   return [];
}

export interface BuildProductColumnsParams {
   selectionType: ProductSelectionType;
   selectedIds: Set<string>;
   onSelectSingle: (product: SelectableCatalogProduct) => void;
   onToggleMultiple: (product: SelectableCatalogProduct) => void;
}

export function buildProductColumns({
   selectionType,
   selectedIds,
   onSelectSingle,
   onToggleMultiple,
}: BuildProductColumnsParams): TableColumn<SelectableCatalogProduct>[] {
   return [
      {
         key: "select",
         label: "",
         render: (row) => {
            const isChecked = selectedIds.has(row.product_id);

            return (
               <div onClick={(event) => event.stopPropagation()}>
                  {selectionType === "single" ? (
                     <RadioButton
                        name="select-product-single"
                        checked={isChecked}
                        onChange={() => onSelectSingle(row)}
                        aria-label={`Seleccionar ${row.product_name}`}
                     />
                  ) : (
                     <Checkbox
                        checked={isChecked}
                        onChange={() => onToggleMultiple(row)}
                        aria-label={`Seleccionar ${row.product_name}`}
                     />
                  )}
               </div>
            );
         },
      },
      {
         key: "code",
         label: "Código",
         render: (row) => (
            <span className="font-semibold text-slate-900 dark:text-slate-100">
               {row.code || "—"}
            </span>
         ),
      },
      {
         key: "product_name",
         label: "Producto",
         render: (row) => (
            <span className="text-slate-700 dark:text-slate-200">
               {row.product_name || "—"}
            </span>
         ),
      },
      {
         key: "category",
         label: "Categoría",
         render: (row) => (
            <Badges
               color="info"
               className="border border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
               label={row.category?.name || "Sin categoría"}
            />
         ),
      },
      {
         key: "unit_measure_information",
         label: "Unidad de medida",
         render: (row) => {
            const unit = row.unit_measure_information;
            const label = unit?.name
               ? unit.symbol
                  ? `${unit.name} (${unit.symbol})`
                  : unit.name
               : unit?.code || "—";

            return (
               <span className="text-slate-600 dark:text-slate-300">
                  {label}
               </span>
            );
         },
      },
   ];
}
