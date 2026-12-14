import { Controller, useForm } from "react-hook-form"
import { Dropdown, InputText } from "@alpac/design-system"
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions"
import { dropdownClassName, inputClassName, labelClassName } from "@app/modules/purchasing/ui/pages/supplier/utils/style"

import { useProduct } from "@app/modules/product/ui/hooks/useProduct"
import { CategoryType } from "@app/modules/product/domain/enums/category-type.enum"
import { useUserStore } from "@app/shared/stores/useUserStore"
import { DEFAULT_STOCK_FILTERS, GetProductCategoryOptions } from "../../stock-control.variants"

import { BranchFilter } from "./components/branch-filter/branch-filter"
import { CostCenterFilter } from "./components/cost-center-filter/cost-center-filter"

import type { StockControlFilters } from "../../stock-control.types"
import type { StockControlSectionFiltersProps } from "./stock-control-section-filters.types"

export const StockControlSectionFilters = function(props: StockControlSectionFiltersProps) {
   const { applyLabel } = props;

   const { control, handleSubmit, reset, register } = useForm<StockControlFilters>({
      defaultValues: props.filters,
   });

   const { companyId, moduleCode, role } = useUserStore();

   //#region Servicios...
   const { GetProductCategories } = useProduct({
      getProductCategoryPayload: { 
         company_id: companyId, 
         module_code: moduleCode,
         category_type: CategoryType.Operational.textValue,
      },
   });

   const { data: productCategoriesData } = GetProductCategories;
   const categoryOptions = GetProductCategoryOptions(productCategoriesData ?? []);
   //#endregion

   const onSubmit = (values: StockControlFilters) => {
      props.onApply(values);
      reset(values);
   }

   const handleClear = () => {
      reset(DEFAULT_STOCK_FILTERS);
      props.onClear();
   }; 

   return (
      <form
         className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 items-end"
         onSubmit={handleSubmit(onSubmit)}
      >
         <div className="flex flex-col min-w-0">
            <InputText
               label="Producto"
               className={inputClassName}
               placeholder="Nombre producto"
               labelClassName={labelClassName}
               {...register("product_name")}
            />
         </div>

         <div className="flex flex-col min-w-0">
            <InputText
               label="Codigo producto"
               placeholder="ALP-MGA-01-01-001"
               className={inputClassName}
               labelClassName={labelClassName}
               {...register("product_code")}
            />
         </div>

         <div className="flex flex-col min-w-0">
            <Controller
               name="category_id"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     isLoading={GetProductCategories.isPending || GetProductCategories.isFetching}
                     label="Categoria"
                     value={field.value}
                     options={categoryOptions}
                     onChange={(e) => {
                        field.onChange(e);
                     }}
                     placeholder="Seleccionar Categoria"
                     appearance="dark"
                     labelClassName={labelClassName}
                     className={dropdownClassName}
                  />
               )}
            />
         </div>

         {role === "Administrator" && <BranchFilter control={control} />}

         {(role === "Administrator" || role === "Manager") && (
            <CostCenterFilter control={control} />
         )}

         <FilterActions onClear={handleClear} applyLabel={applyLabel} />
      </form>
   )
}