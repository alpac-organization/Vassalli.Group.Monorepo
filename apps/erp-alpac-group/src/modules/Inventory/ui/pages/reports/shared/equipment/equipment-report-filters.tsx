import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button, DatePicker, Dropdown } from "@alpac/design-system";
import { FileSpreadsheet, FileText, FilterX, Search, X } from "lucide-react";
import { REPORT_FORMAT_OPTIONS } from "@app/modules/Inventory/ui/pages/reports/shared/excel/report-excel.utils";
import { EquipmentSelectorModal } from "@app/shared/components/equipment-selector-modal/equipment-selector-modal";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import { CategoryType } from "@app/modules/product/domain/enums/category-type.enum";
import { ProductUsageType } from "@app/core/enums/product-usage-type.enum";
import { RoleEnum } from "@app/core/enums/role.enum";
import { useEquipment } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useEquipment";

import { GetBranchesOptions, GetProductCategoryOptions } from "@app/modules/Inventory/ui/pages/inventory-control/views/stock-control/stock-control.variants";
import { dropdownClassName, labelClassName } from "@app/modules/purchasing/ui/pages/supplier/utils/style";

import type { EquipmentReportFiltersValues } from "@app/modules/Inventory/ui/pages/reports/shared/equipment/equipment-report.types";

export const EquipmentReportFilters = function (props: {
   filters: EquipmentReportFiltersValues;
   onApply: (filters: EquipmentReportFiltersValues) => void;
   onClear: () => void;
   applyLabel?: string;
   forceEnableApply?: boolean;
   requireCategory?: boolean;
}) {
   const { companyId, moduleCode, role, branchId } = useUserStore();

   const { control, handleSubmit, reset, getValues, setValue, formState: { isDirty, isValid } } = useForm<EquipmentReportFiltersValues>({
      defaultValues: {
         ...props.filters,
         branch_id: props.filters.branch_id ?? branchId,
         format: props.filters.format ?? "pdf",
      },
   });

   const selectedFormat = useWatch({ control, name: "format" }) ?? "pdf";

   const { GetBranchesQuery } = useCompanies({ company_id: companyId });
   const branchesOptions = GetBranchesOptions(GetBranchesQuery.data ?? []);

   const { GetProductCategories, GetProducts } = useProduct({
      getProductCategoryPayload: {
         company_id: companyId,
         module_code: moduleCode,
         category_type: CategoryType.Operational.textValue,
      },
      getProductPayload: {
         company_id: companyId,
         module_code: moduleCode,
         product_usage_type: ProductUsageType.Operational.stringValue,
         page_size: 100,
      },
   });
   const categoryOptions = GetProductCategoryOptions(GetProductCategories.data ?? []);
   const products = GetProducts.data?.data ?? [];
   const selectedCategoryIds = useWatch({ control, name: "category_ids" }) ?? [];
   const productOptions = products
      .filter((product) =>
         selectedCategoryIds.length === 0 || selectedCategoryIds.includes(product.category_id),
      )
      .map((product) => ({
         label: `${product.code} | ${product.product_name}`,
         value: product.product_id,
      }));

   const { GetEquipments } = useEquipment({
      company_id: companyId,
      module_code: moduleCode,
   });
   const equipments = GetEquipments.data?.data ?? [];
   const [isEquipmentModalOpen, setIsEquipmentModalOpen] = useState(false);

   const handleCategoryChange = (value: unknown) => {
      const nextCategoryIds: string[] = Array.isArray(value)
         ? value.filter((item): item is string => typeof item === "string")
         : typeof value === "string"
            ? [value]
            : [];

      const allowedProductIds = new Set(
         products
            .filter((product) =>
               nextCategoryIds.length === 0 || nextCategoryIds.includes(product.category_id),
            )
            .map((product) => product.product_id),
      );

      const currentProductIds = getValues("product_ids") ?? [];
      setValue(
         "product_ids",
         currentProductIds.filter((productId) => allowedProductIds.has(productId)),
         { shouldDirty: true },
      );

      return nextCategoryIds;
   };

   const onSubmit = (values: EquipmentReportFiltersValues) => {
      props.onApply(values);
      reset(values);
   };

   const handleClear = () => {
      reset({
         from: null,
         to: null,
         branch_id: branchId,
         category_ids: [],
         equipment_ids: [],
         product_ids: [],
         format: "pdf",
      });
      props.onClear();
   };

   return (
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="w-full">
               <Controller
                  name="from"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                     <DatePicker
                        label="Fecha de inicio"
                        labelAbove
                        isRequired
                        value={field.value}
                        onChange={(e) => field.onChange(e)}
                        labelClassName={labelClassName}
                        className={dropdownClassName}
                     />
                  )}
               />
            </div>

            <div className="w-full">
               <Controller
                  name="to"
                  control={control}
                  rules={{ required: true }}
                  render={({ field }) => (
                     <DatePicker
                        label="Fecha fin"
                        labelAbove
                        isRequired
                        value={field.value}
                        onChange={(e) => field.onChange(e)}
                        labelClassName={labelClassName}
                        className={dropdownClassName}
                     />
                  )}
               />
            </div>

            <div className="w-full">
               <Controller
                  name="branch_id"
                  control={control}
                  rules={{
                     validate: (value) =>
                        role !== RoleEnum.ADMINISTRATOR || Boolean(value) || "Debe seleccionar la sucursal.",
                  }}
                  render={({ field }) => (
                     <Dropdown
                        isLoading={GetBranchesQuery.isPending || GetBranchesQuery.isFetching}
                        label="Sucursal"
                        isRequired={role === RoleEnum.ADMINISTRATOR}
                        value={field.value ?? ""}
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
                  name="category_ids"
                  control={control}
                  rules={{
                     validate: (value) =>
                        !props.requireCategory ||
                        (value?.length ?? 0) > 0 ||
                        "Debe seleccionar al menos una categoría.",
                  }}
                  render={({ field }) => (
                     <Dropdown
                        isLoading={GetProductCategories.isPending || GetProductCategories.isFetching}
                        label="Categoría"
                        isRequired={props.requireCategory}
                        multiple
                        value={field.value ?? []}
                        options={categoryOptions}
                        onChange={(e) => field.onChange(handleCategoryChange(e))}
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
                  name="equipment_ids"
                  control={control}
                  render={({ field }) => {
                     const selectedIds = field.value ?? [];
                     const selectedEquipments = equipments.filter((eq) =>
                        selectedIds.includes(eq.equipment_id),
                     );
                     const triggerSummary =
                        selectedEquipments.length === 0
                           ? "Seleccionar equipo(s)"
                           : selectedEquipments.length === 1
                              ? `${selectedEquipments[0].equipment_code} - ${selectedEquipments[0].equipment_brand}`
                              : `${selectedEquipments.length} equipos seleccionados`;

                     return (
                        <div className="flex flex-col gap-1.5 w-full">
                           <label className={`text-[14px] font-medium ml-0.5 ${labelClassName}`}>
                              Equipo
                           </label>
                           <div className="flex items-center gap-1.5">
                              <button
                                 type="button"
                                 onClick={() => setIsEquipmentModalOpen(true)}
                                 className="flex h-12 w-full items-center justify-between gap-2 rounded-[10px] border border-slate-200 bg-white px-4 text-left text-sm text-slate-700 transition-colors hover:border-blue-400 dark:border-slate-600 dark:bg-[#272b34] dark:text-slate-200 dark:hover:border-blue-400"
                              >
                                 <span
                                    className={`truncate ${
                                       selectedIds.length === 0
                                          ? "text-slate-400 dark:text-slate-400"
                                          : "font-medium text-slate-800 dark:text-white"
                                    }`}
                                 >
                                    {triggerSummary}
                                 </span>
                                 <Search size={16} className="shrink-0 text-slate-400" />
                              </button>
                              {selectedIds.length > 0 && (
                                 <button
                                    type="button"
                                    title="Limpiar equipos seleccionados"
                                    onClick={() => field.onChange([])}
                                    className="flex h-12 w-10 shrink-0 items-center justify-center rounded-[10px] border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-300 hover:text-rose-600 dark:border-slate-600 dark:bg-[#272b34] dark:text-slate-300 dark:hover:text-rose-400"
                                 >
                                    <X size={16} />
                                 </button>
                              )}
                           </div>

                           <EquipmentSelectorModal
                              isOpen={isEquipmentModalOpen}
                              onClose={() => setIsEquipmentModalOpen(false)}
                              equipments={equipments}
                              isLoading={GetEquipments.isPending || GetEquipments.isFetching}
                              selectedIds={selectedIds}
                              onConfirm={(ids) => field.onChange(ids)}
                              multiple
                              title="Seleccionar equipos"
                              description="Busca y elige uno o varios equipos para filtrar el reporte."
                           />
                        </div>
                     );
                  }}
               />
            </div>

            <div className="w-full">
               <Controller
                  name="product_ids"
                  control={control}
                  render={({ field }) => (
                     <Dropdown
                        isLoading={GetProducts.isPending || GetProducts.isFetching}
                        label="Producto / Suministro"
                        multiple
                        value={field.value ?? []}
                        options={productOptions}
                        onChange={(e) => field.onChange(e)}
                        placeholder="Seleccionar Producto"
                        appearance="dark"
                        labelClassName={labelClassName}
                        className={dropdownClassName}
                     />
                  )}
               />
            </div>
            <div className="w-full sm:col-span-2">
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
