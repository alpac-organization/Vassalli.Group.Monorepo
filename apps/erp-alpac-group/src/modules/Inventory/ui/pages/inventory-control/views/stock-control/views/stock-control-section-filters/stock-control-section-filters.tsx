import { Controller, useForm, useWatch } from "react-hook-form";
import { Dropdown, InputText } from "@alpac/design-system";
import { FilterBar } from "@app/shared/components/filters/filter-bar/filter-bar";
import type { FilterBarItem } from "@app/shared/components/filters/filter-bar/filter-bar.types";
import {
   dropdownClassName,
   inputClassName,
   labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import { CategoryType } from "@app/modules/product/domain/enums/category-type.enum";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useUserStore } from "@app/shared/stores/useUserStore";
import {
   DEFAULT_STOCK_FILTERS,
   GetBranchesOptions,
   GetProductCategoryOptions,
} from "../../stock-control.variants";

import { BranchFilter } from "./components/branch-filter/branch-filter";
import { CostCenterFilter } from "./components/cost-center-filter/cost-center-filter";

import type { StockControlFilters } from "../../stock-control.types";
import type { StockControlSectionFiltersProps } from "./stock-control-section-filters.types";

export const StockControlSectionFilters = function (
   props: StockControlSectionFiltersProps,
) {
   const { applyLabel } = props;

   const { control, handleSubmit, reset, setValue, getValues, register } =
      useForm<StockControlFilters>({
         defaultValues: props.filters,
      });

   const watchedValues = useWatch({ control });
   const { companyId, moduleCode, role } = useUserStore();
   const isAdministrator = role === "Administrator";
   const canFilterByCostCenter = role === "Administrator" || role === "Manager";

   const { GetProductCategories } = useProduct({
      getProductCategoryPayload: {
         company_id: companyId,
         module_code: moduleCode,
         category_type: CategoryType.Operational.textValue,
      },
   });

   const { GetBranchesQuery } = useCompanies({
      company_id: isAdministrator ? companyId : "",
   });

   const { data: productCategoriesData } = GetProductCategories;
   const categoryOptions = GetProductCategoryOptions(productCategoriesData ?? []);
   const branchOptions = GetBranchesOptions(GetBranchesQuery.data ?? []);

   const applyValues = (values: StockControlFilters) => {
      props.onApply(values);
      reset(values);
   };

   const handleFormSubmit = (event?: React.FormEvent<HTMLFormElement>) => {
      if (event) {
         void handleSubmit(applyValues)(event);
         return;
      }
      applyValues(getValues());
   };

   const handleClear = () => {
      reset(DEFAULT_STOCK_FILTERS);
      props.onClear();
   };

   const clearBranch = () => {
      setValue("branch_id", "");
      applyValues({ ...getValues(), branch_id: "" });
   };

   const selectedBranchLabel = watchedValues.branch_id
      ? branchOptions.find((opt) => opt.value === watchedValues.branch_id)?.label
      : null;

   const filterItems: FilterBarItem[] = [
      {
         id: "product_name",
         content: (
            <InputText
               label="Producto"
               className={inputClassName}
               placeholder="Nombre producto"
               labelClassName={labelClassName}
               {...register("product_name")}
            />
         ),
      },
      {
         id: "product_code",
         content: (
            <InputText
               label="Código producto"
               placeholder="ALP-MGA-01-01-001"
               className={inputClassName}
               labelClassName={labelClassName}
               {...register("product_code")}
            />
         ),
      },
      {
         id: "category_id",
         content: (
            <Controller
               name="category_id"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     isLoading={
                        GetProductCategories.isPending ||
                        GetProductCategories.isFetching
                     }
                     label="Categoría"
                     value={field.value}
                     options={categoryOptions}
                     onChange={(e) => {
                        field.onChange(e);
                     }}
                     placeholder="Seleccionar categoría"
                     appearance="dark"
                     labelClassName={labelClassName}
                     className={dropdownClassName}
                  />
               )}
            />
         ),
      },
      ...(canFilterByCostCenter
         ? [
              {
                 id: "cost_center_id",
                 content: <CostCenterFilter control={control} />,
              },
           ]
         : []),
      ...(isAdministrator
         ? [
              {
                 id: "branch_id",
                 activeLabel: selectedBranchLabel
                    ? `Sucursal: ${selectedBranchLabel}`
                    : null,
                 onClear: clearBranch,
                 content: <BranchFilter control={control} />,
              },
           ]
         : []),
   ];

   return (
      <FilterBar
         headerTitle="Filtros de búsqueda"
         headerSubtitle="Utiliza los filtros de búsqueda para una búsqueda más rápida."
         items={filterItems}
         onSubmit={handleFormSubmit}
         onClear={handleClear}
         onClearAdvanced={clearBranch}
         applyLabel={applyLabel}
         modalTitle="Más filtros de existencias"
         modalDescription="Filtra adicionalmente las existencias por sucursal."
      />
   );
};
