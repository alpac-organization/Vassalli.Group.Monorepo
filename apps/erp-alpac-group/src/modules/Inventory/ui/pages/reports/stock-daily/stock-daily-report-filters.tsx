import { Controller, useForm, useWatch } from "react-hook-form";
import { Button, Dropdown, InputText } from "@alpac/design-system";
import { FileSpreadsheet, FileText, FilterX } from "lucide-react";
import {
   REPORT_FORMAT_OPTIONS,
   type ReportOutputFormat,
} from "@app/modules/Inventory/ui/pages/reports/shared/excel/report-excel.utils";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { RoleEnum } from "@app/core/enums/role.enum";
import { useAreas } from "@app/modules/admin/ui/hooks/areas/useAreas";
import { useCostCenters } from "@app/modules/admin/ui/hooks/cost-centers/useCostCenters";
import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import { CategoryType } from "@app/modules/product/domain/enums/category-type.enum";

import { GetBranchesOptions, GetCostCenterOptions, GetProductCategoryOptions } from "@app/modules/Inventory/ui/pages/inventory-control/views/stock-control/stock-control.variants";
import { dropdownClassName, inputClassName, labelClassName } from "@app/modules/purchasing/ui/pages/supplier/utils/style";

export interface StockDailyReportFiltersValues {
   branch_ids?: string[];
   area_ids?: string[];
   cost_center_ids?: string[];
   category_ids?: string[];
   usage_types?: string[];
   product_code?: string;
   product_name?: string;
   format?: ReportOutputFormat;
}

export const StockDailyReportFilters = function (props: {
   filters: StockDailyReportFiltersValues;
   onApply: (filters: StockDailyReportFiltersValues) => void;
   onClear: () => void;
   applyLabel?: string;
   forceEnableApply?: boolean;
}) {
   const { companyId, moduleCode, role, branchId } = useUserStore();

   const { control, handleSubmit, reset, register, formState: { isDirty, isValid } } = useForm<StockDailyReportFiltersValues>({
      defaultValues: {
         ...props.filters,
         branch_ids: props.filters.branch_ids ?? (branchId ? [branchId] : []),
         format: props.filters.format ?? "pdf",
      },
   });

   const selectedFormat = useWatch({ control, name: "format" }) ?? "pdf";

   const { GetBranchesQuery } = useCompanies({ company_id: companyId });
   const branchesOptions = GetBranchesOptions(GetBranchesQuery.data ?? []);

   const { GetAreasByCompany } = useAreas({ company_id: companyId, module_code: moduleCode });
   const areaOptions = (GetAreasByCompany.data ?? []).map((area) => ({
      label: area.work_area_name,
      value: area.work_area_id,
   }));

   const { GetCostCentersByBranch } = useCostCenters({
      getCostCentersByBranchPayload: {
         company_id: companyId,
         module_code: moduleCode,
      },
   });
   const costCenterOptions = GetCostCenterOptions(GetCostCentersByBranch.data ?? []);

   const { GetProductCategories } = useProduct({
      getProductCategoryPayload: {
         company_id: companyId,
         module_code: moduleCode,
         category_type: CategoryType.Operational.textValue,
      },
   });
   const categoryOptions = GetProductCategoryOptions(GetProductCategories.data ?? []);

   const onSubmit = (values: StockDailyReportFiltersValues) => {
      props.onApply(values);
      reset(values);
   };

   const handleClear = () => {
      reset({
         product_code: "",
         product_name: "",
         branch_ids: branchId ? [branchId] : [],
         area_ids: [],
         cost_center_ids: [],
         category_ids: [],
         usage_types: [],
         format: "pdf",
      });
      props.onClear();
   };

   return (
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="w-full">
               <Controller
                  name="branch_ids"
                  control={control}
                  render={({ field }) => (
                     <Dropdown
                        isLoading={GetBranchesQuery.isPending || GetBranchesQuery.isFetching}
                        label="Sucursal"
                        isRequired={role === RoleEnum.ADMINISTRATOR}
                        multiple
                        value={field.value ?? []}
                        options={branchesOptions}
                        onChange={(e) => field.onChange(e)}
                        placeholder="Seleccionar Sucursal"
                        appearance="dark"
                        labelClassName={labelClassName}
                        className={dropdownClassName}
                     />
                  )}
               />
            </div>

            <div className="w-full">
               <Controller
                  name="area_ids"
                  control={control}
                  render={({ field }) => (
                     <Dropdown
                        isLoading={GetAreasByCompany.isPending || GetAreasByCompany.isFetching}
                        label="Área"
                        multiple
                        value={field.value ?? []}
                        options={areaOptions}
                        onChange={(e) => field.onChange(e)}
                        placeholder="Seleccionar Área"
                        appearance="dark"
                        labelClassName={labelClassName}
                        className={dropdownClassName}
                     />
                  )}
               />
            </div>

            <div className="w-full">
               <Controller
                  name="cost_center_ids"
                  control={control}
                  render={({ field }) => (
                     <Dropdown
                        isLoading={GetCostCentersByBranch.isPending || GetCostCentersByBranch.isFetching}
                        label="Centro de costo"
                        multiple
                        value={field.value ?? []}
                        options={costCenterOptions}
                        onChange={(e) => field.onChange(e)}
                        placeholder="Seleccionar centro de costo"
                        appearance="dark"
                        labelClassName={labelClassName}
                        className={dropdownClassName}
                     />
                  )}
               />
            </div>

            <div className="w-full">
               <Controller
                  name="category_ids"
                  control={control}
                  render={({ field }) => (
                     <Dropdown
                        isLoading={GetProductCategories.isPending || GetProductCategories.isFetching}
                        label="Categoría"
                        multiple
                        value={field.value ?? []}
                        options={categoryOptions}
                        onChange={(e) => field.onChange(e)}
                        placeholder="Seleccionar Categoría"
                        appearance="dark"
                        labelClassName={labelClassName}
                        className={dropdownClassName}
                     />
                  )}
               />
            </div>

            <div className="w-full">
               <Controller
                  name="usage_types"
                  control={control}
                  render={({ field }) => (
                     <Dropdown
                        label="Tipo de uso"
                        multiple
                        value={field.value ?? []}
                        options={[
                           { label: "Administrativo", value: "Administrative" },
                           { label: "Operacional", value: "Operational" },
                        ]}
                        onChange={(e) => field.onChange(e)}
                        placeholder="Seleccionar tipo de uso"
                        appearance="dark"
                        labelClassName={labelClassName}
                        className={dropdownClassName}
                     />
                  )}
               />
            </div>

            <div className="w-full">
               <InputText
                  label="Código"
                  placeholder="ALP-MGA-01-01-001"
                  className={inputClassName}
                  labelClassName={labelClassName}
                  {...register("product_code")}
               />
            </div>

            <div className="w-full">
               <InputText
                  label="Nombre"
                  placeholder="Nombre producto"
                  className={inputClassName}
                  labelClassName={labelClassName}
                  {...register("product_name")}
               />
            </div>

            <div className="w-full">
               <Controller
                  name="format"
                  control={control}
                  render={({ field }) => (
                     <Dropdown
                        label="Formato de salida"
                        value={field.value ?? "pdf"}
                        options={REPORT_FORMAT_OPTIONS}
                        onChange={(value) =>
                           field.onChange(value === "excel" ? "excel" : "pdf")
                        }
                        placeholder="Seleccionar formato"
                        appearance="dark"
                        labelClassName={labelClassName}
                        className={dropdownClassName}
                     />
                  )}
               />
            </div>
         </div>

         <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-end sm:gap-5">
            <Button
               icon={
                  selectedFormat === "excel" ? (
                     <FileSpreadsheet size={16} />
                  ) : (
                     <FileText size={16} />
                  )
               }
               type="submit"
               size="giant"
               className={
                  selectedFormat === "excel"
                     ? "w-full! text-[15px]! rounded-md! text-white! bg-emerald-600! hover:bg-emerald-700! dark:bg-emerald-700! dark:hover:bg-emerald-600! sm:w-auto!"
                     : "w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! sm:w-auto!"
               }
               label={
                  selectedFormat === "excel"
                     ? "Exportar Excel"
                     : props.applyLabel ?? "Exportar PDF"
               }
               disabled={props.forceEnableApply ? false : (!isDirty || !isValid)}
            />
            <Button
               icon={<FilterX size={15} />}
               type="button"
               size="giant"
               className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! sm:w-auto!"
               label="Limpiar"
               onClick={handleClear}
            />
         </div>
      </form>
   );
};