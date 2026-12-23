import { useCallback, useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button, DatePicker, Dropdown, InputText } from "@alpac/design-system";
import { FileSpreadsheet, FileText, FilterX, Search, X } from "lucide-react";
import { REPORT_FORMAT_OPTIONS } from "@app/modules/Inventory/ui/pages/reports/shared/excel/report-excel.utils";
import {
   SelectEquipmentModal,
   SelectProductModal,
   type SelectableCatalogProduct,
} from "@app/shared/components/modals";
import type { EquipmentDto } from "@app/shared/services/equipment";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import { CategoryType } from "@app/modules/product/domain/enums/category-type.enum";
import { ProductUsageType } from "@app/core/enums/product-usage-type.enum";
import { RoleEnum } from "@app/core/enums/role.enum";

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
   const { companyId, moduleCode, role } = useUserStore();

   const { control, handleSubmit, reset, getValues, setValue, formState: { isDirty, isValid } } = useForm<EquipmentReportFiltersValues>({
      defaultValues: {
         ...props.filters,
         branch_id: props.filters.branch_id ?? "",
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

   const selectedBranchId = useWatch({ control, name: "branch_id" });
   const [isEquipmentModalOpen, setIsEquipmentModalOpen] = useState(false);
   const [selectedEquipments, setSelectedEquipments] = useState<EquipmentDto[]>([]);
   const [isProductModalOpen, setIsProductModalOpen] = useState(false);
   const [selectedProducts, setSelectedProducts] = useState<SelectableCatalogProduct[]>([]);
   const isLoadingCatalogs =
      GetBranchesQuery.isPending ||
      GetBranchesQuery.isFetching ||
      GetProductCategories.isPending ||
      GetProductCategories.isFetching ||
      GetProducts.isPending ||
      GetProducts.isFetching;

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

   const { onApply, onClear } = props;

   const onSubmit = useCallback(
      (values: EquipmentReportFiltersValues) => {
         onApply(values);
         reset(values);
      },
      [onApply, reset],
   );

   const handleClear = useCallback(() => {
      setSelectedEquipments([]);
      setSelectedProducts([]);
      reset({
         from: null,
         to: null,
         branch_id: "",
         category_ids: [],
         equipment_ids: [],
         product_ids: [],
         format: "pdf",
      });
      onClear();
   }, [onClear, reset]);

   useEffect(() => {
      if (isEquipmentModalOpen || isProductModalOpen) return;

      const handleKeyDown = (event: KeyboardEvent) => {
         if (!(event.ctrlKey || event.metaKey)) return;

         const key = event.key.toLowerCase();

         if (key === "enter") {
            if (isLoadingCatalogs) return;
            event.preventDefault();
            void handleSubmit(onSubmit)();
            return;
         }

         if (key !== "c") return;

         const activeEl = document.activeElement;
         const hasInputSelection =
            (activeEl instanceof HTMLInputElement ||
               activeEl instanceof HTMLTextAreaElement) &&
            activeEl.selectionStart !== activeEl.selectionEnd;
         const hasWindowSelection = Boolean(window.getSelection()?.toString());

         if (hasInputSelection || hasWindowSelection) return;

         event.preventDefault();
         handleClear();
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
   }, [isEquipmentModalOpen, isProductModalOpen, isLoadingCatalogs, handleClear, handleSubmit, onSubmit]);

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
                        disabled={isLoadingCatalogs}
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
                        disabled={isLoadingCatalogs}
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
                     const triggerValue =
                        selectedIds.length === 0
                           ? ""
                           : selectedIds.length === 1 && selectedEquipments[0]
                              ? `${selectedEquipments[0].equipment_code}${selectedEquipments[0].equipment_brand ? ` - ${selectedEquipments[0].equipment_brand}` : ""}`
                              : `${selectedIds.length} equipos seleccionados`;

                     return (
                        <div className="flex w-full items-end gap-2">
                           <div className="min-w-0 flex-1">
                              <InputText
                                 label="Equipo"
                                 placeholder="Seleccionar equipo(s)"
                                 readOnly
                                 disabled={isLoadingCatalogs}
                                 value={triggerValue}
                                 onClick={() => {
                                    if (!isLoadingCatalogs) setIsEquipmentModalOpen(true);
                                 }}
                                 labelClassName={labelClassName}
                                 className={`${dropdownClassName} ${isLoadingCatalogs ? "cursor-not-allowed!" : "cursor-pointer!"}`}
                              />
                           </div>

                           <Button
                              type="button"
                              size="medium"
                              disabled={isLoadingCatalogs}
                              icon={<Search size={16} />}
                              label=""
                              onClick={() => setIsEquipmentModalOpen(true)}
                              className="h-12! w-12! shrink-0 rounded-md! bg-alpac-primary-500! text-white! dark:bg-alpac-primary-700!"
                           />

                           {selectedIds.length > 0 && (
                              <Button
                                 type="button"
                                 size="medium"
                                 disabled={isLoadingCatalogs}
                                 icon={<X size={16} />}
                                 label=""
                                 onClick={() => {
                                    setSelectedEquipments([]);
                                    field.onChange([]);
                                 }}
                                 className="h-12! w-12! shrink-0 rounded-md! bg-slate-500! text-white! hover:bg-rose-600! dark:bg-slate-700!"
                              />
                           )}

                           <SelectEquipmentModal
                              isOpen={isEquipmentModalOpen}
                              onClose={() => setIsEquipmentModalOpen(false)}
                              selectionType="multiple"
                              selectedIds={selectedIds}
                              branchId={selectedBranchId || undefined}
                              title="Seleccionar equipo"
                              description="Busca y elige uno o varios equipos para filtrar el reporte."
                              tableTitle="Equipos disponibles"
                              onSelect={(items) => {
                                 setSelectedEquipments(items);
                                 field.onChange(items.map((item) => item.equipment_id));
                              }}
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
                  render={({ field }) => {
                     const selectedIds = field.value ?? [];
                     const triggerValue =
                        selectedIds.length === 0
                           ? ""
                           : selectedIds.length === 1 && selectedProducts[0]
                              ? `${selectedProducts[0].code} - ${selectedProducts[0].product_name}`
                              : `${selectedIds.length} productos seleccionados`;

                     return (
                        <div className="flex w-full items-end gap-2">
                           <div className="min-w-0 flex-1">
                              <InputText
                                 label="Producto / Suministro"
                                 placeholder="Seleccionar producto(s)"
                                 readOnly
                                 disabled={isLoadingCatalogs}
                                 value={triggerValue}
                                 onClick={() => {
                                    if (!isLoadingCatalogs) setIsProductModalOpen(true);
                                 }}
                                 labelClassName={labelClassName}
                                 className={`${dropdownClassName} ${isLoadingCatalogs ? "cursor-not-allowed!" : "cursor-pointer!"}`}
                              />
                           </div>

                           <Button
                              type="button"
                              size="medium"
                              disabled={isLoadingCatalogs}
                              icon={<Search size={16} />}
                              label=""
                              onClick={() => setIsProductModalOpen(true)}
                              className="h-12! w-12! shrink-0 rounded-md! bg-alpac-primary-500! text-white! dark:bg-alpac-primary-700!"
                           />

                           {selectedIds.length > 0 && (
                              <Button
                                 type="button"
                                 size="medium"
                                 disabled={isLoadingCatalogs}
                                 icon={<X size={16} />}
                                 label=""
                                 onClick={() => {
                                    setSelectedProducts([]);
                                    field.onChange([]);
                                 }}
                                 className="h-12! w-12! shrink-0 rounded-md! bg-slate-500! text-white! hover:bg-rose-600! dark:bg-slate-700!"
                              />
                           )}

                           <SelectProductModal
                              isOpen={isProductModalOpen}
                              onClose={() => setIsProductModalOpen(false)}
                              selectionType="multiple"
                              selectedIds={selectedIds}
                              productUsageType="Operational"
                              branchId={selectedBranchId || undefined}
                              allowEmptyConfirm
                              title="Seleccionar producto operacional"
                              description="Busca y elige uno o varios productos operacionales para filtrar el reporte."
                              tableTitle="Productos operacionales"
                              onSelect={(items) => {
                                 setSelectedProducts(items);
                                 field.onChange(items.map((item) => item.product_id));
                              }}
                           />
                        </div>
                     );
                  }}
               />
            </div>
            <div className="w-full sm:col-span-2">
               <Controller
                  name="format"
                  control={control}
                  render={({ field }) => (
                     <Dropdown
                        label="Formato de salida"
                        disabled={isLoadingCatalogs}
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
                     ? "Exportar Excel · Ctrl+Enter"
                     : `${props.applyLabel ?? "Exportar PDF"} · Ctrl+Enter`
               }
               disabled={isLoadingCatalogs || (props.forceEnableApply ? false : (!isDirty || !isValid))}
            />
            <Button
               icon={<FilterX size={15} />}
               type="button"
               size="giant"
               className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! sm:w-auto!"
               label="Limpiar (Ctrl+C)"
               onClick={handleClear}
            />
         </div>
      </form>
   );
};
