import { useMemo, useState } from "react";
import dayjs from "dayjs";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Button, DatePicker, Dropdown, InputText } from "@alpac/design-system";
import type { DatePickerValue } from "@alpac/design-system";
import { CheckSquare, FileSpreadsheet, FileText, FilterX, Search, X } from "lucide-react";

import {
   SelectProductModal,
   type SelectableCatalogProduct,
} from "@app/shared/components/modals";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useCostCenters } from "@app/modules/admin/ui/hooks/cost-centers/useCostCenters";
import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import { useInventoryStocks } from "@app/modules/Inventory/ui/hooks/useInventoryStocks";
import { CategoryType } from "@app/modules/product/domain/enums/category-type.enum";
import { RoleEnum } from "@app/core/enums/role.enum";
import {
   GetBranchesOptions,
   GetCostCenterOptions,
   GetProductCategoryOptions,
} from "@app/modules/Inventory/ui/pages/inventory-control/views/stock-control/stock-control.variants";
import {
   dropdownClassName,
   labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

export interface KardexReportFiltersValues {
   from: DatePickerValue | null;
   to: DatePickerValue | null;
   branch_id?: string;
   cost_center_id?: string;
   category_id?: string;
   product_stock_ids: string[];
   format: "excel" | "pdf";
}

export const KardexReportFilters = function (props: {
   filters: KardexReportFiltersValues;
   onApply: (filters: KardexReportFiltersValues) => void;
   onClear: () => void;
}) {
   const [formError, setFormError] = useState<string | null>(null);
   const [isProductModalOpen, setIsProductModalOpen] = useState(false);
   const [selectedProducts, setSelectedProducts] = useState<SelectableCatalogProduct[]>([]);
   const { companyId, moduleCode, role, branchId } = useUserStore();

   const isAdministrator = role === RoleEnum.ADMINISTRATOR;
   const isManager = role === RoleEnum.MANAGER;
   const canFilterByCostCenter = isAdministrator || isManager;

   const { control, handleSubmit, reset, setValue, getValues } =
      useForm<KardexReportFiltersValues>({
         defaultValues: {
            ...props.filters,
            branch_id: isAdministrator
               ? (props.filters.branch_id ?? branchId)
               : undefined,
            product_stock_ids: props.filters.product_stock_ids ?? [],
            format: props.filters.format ?? "excel",
         },
      });

   const selectedBranchId = useWatch({ control, name: "branch_id" });
   const selectedCostCenterId = useWatch({ control, name: "cost_center_id" });
   const selectedCategoryId = useWatch({ control, name: "category_id" });
   const selectedProductStockIds =
      useWatch({ control, name: "product_stock_ids" }) ?? [];
   const selectedFormat = useWatch({ control, name: "format" }) ?? "excel";

   const { GetBranchesQuery } = useCompanies({
      company_id: isAdministrator ? companyId : "",
   });
   const branchesOptions = GetBranchesOptions(GetBranchesQuery.data ?? []);

   const { GetCostCentersByBranch } = useCostCenters({
      getCostCentersByBranchPayload: canFilterByCostCenter
         ? {
              company_id: companyId,
              module_code: moduleCode,
              ...(isManager ? { only_operational: true } : {}),
           }
         : undefined,
   });
   const costCenterOptions = GetCostCenterOptions(
      GetCostCentersByBranch.data ?? [],
   );

   const { GetProductCategories } = useProduct({
      getProductCategoryPayload: {
         company_id: companyId,
         module_code: moduleCode,
         category_type: CategoryType.Operational.textValue,
      },
   });
   const categoryOptions = GetProductCategoryOptions(
      GetProductCategories.data ?? [],
   );

   const effectiveBranchId = isAdministrator ? selectedBranchId : branchId;
   const canLoadStocks = Boolean(
      companyId && moduleCode && (!isAdministrator || effectiveBranchId),
   );

   const { GetInventoryStocksQuery } = useInventoryStocks({
      payloadGetInventoryStocksRequest: canLoadStocks
         ? {
              company_id: companyId,
              module_code: moduleCode,
              branch_id: isAdministrator
                 ? effectiveBranchId || undefined
                 : undefined,
              cost_center_id: canFilterByCostCenter
                 ? selectedCostCenterId || undefined
                 : undefined,
              category_id: selectedCategoryId || undefined,
              page_number: 1,
              page_size: 200,
           }
         : undefined,
   });

   const stocks = GetInventoryStocksQuery.data?.data ?? [];
   const isLoadingStocks =
      GetInventoryStocksQuery.isPending || GetInventoryStocksQuery.isFetching;

   const stockOptions = useMemo(() => {
      return stocks.map((stock) => {
         const code = stock.product_information?.product_code ?? "—";
         const name = stock.product_information?.product_name ?? "Producto";
         const costCenter = stock.cost_center_information?.cost_center_name;
         return {
            value: stock.product_stock_id,
            label: costCenter
               ? `${code} | ${name} (${costCenter})`
               : `${code} | ${name}`,
         };
      });
   }, [stocks]);

   const selectedModalProductIds = useMemo(() => {
      const selectedSet = new Set(selectedProductStockIds);
      const ids = new Set<string>();
      for (const stock of stocks) {
         if (selectedSet.has(stock.product_stock_id) && stock.product_information?.product_id) {
            ids.add(stock.product_information.product_id);
         }
      }
      return Array.from(ids);
   }, [selectedProductStockIds, stocks]);

   const handleSelectAllFilteredStocks = () => {
      const allIds = stockOptions.map((option) => option.value);
      setValue("product_stock_ids", allIds, {
         shouldDirty: true,
         shouldValidate: true,
      });
      setFormError(null);
   };

   const pruneSelectedStocks = (allowedIds?: Set<string>) => {
      if (!allowedIds) {
         setValue("product_stock_ids", [], { shouldDirty: true });
         setSelectedProducts([]);
         return;
      }
      const current = getValues("product_stock_ids") ?? [];
      const next = current.filter((id) => allowedIds.has(id));
      setValue("product_stock_ids", next, { shouldDirty: true });
      if (next.length === 0) setSelectedProducts([]);
   };

   const onSubmit = (values: KardexReportFiltersValues) => {
      if (!values.from || !values.to) {
         setFormError("Debe especificar la fecha de inicio y la fecha fin.");
         return;
      }

      const rawFrom =
         typeof values.from === "object" && "$d" in values.from
            ? values.from.$d
            : values.from;
      const rawTo =
         typeof values.to === "object" && "$d" in values.to
            ? values.to.$d
            : values.to;

      const fromDate = dayjs(rawFrom as dayjs.ConfigType);
      const toDate = dayjs(rawTo as dayjs.ConfigType);

      if (
         fromDate.isValid() &&
         toDate.isValid() &&
         fromDate.isAfter(toDate, "day")
      ) {
         setFormError(
            "La fecha de inicio no puede ser mayor que la fecha fin.",
         );
         return;
      }

      if (isAdministrator && !values.branch_id) {
         setFormError("Debe seleccionar la sucursal.");
         return;
      }

      if (!values.product_stock_ids || values.product_stock_ids.length === 0) {
         setFormError(
            "Debe seleccionar al menos un producto de inventario para generar el Kardex.",
         );
         return;
      }

      const sanitized: KardexReportFiltersValues = {
         from: values.from,
         to: values.to,
         branch_id: isAdministrator ? values.branch_id : undefined,
         cost_center_id: canFilterByCostCenter
            ? values.cost_center_id || undefined
            : undefined,
         category_id: values.category_id || undefined,
         product_stock_ids: values.product_stock_ids,
         format: values.format ?? "excel",
      };

      setFormError(null);
      props.onApply(sanitized);
      reset(sanitized);
   };

   const handleClear = () => {
      setFormError(null);
      setSelectedProducts([]);
      reset({
         from: null,
         to: null,
         branch_id: isAdministrator ? branchId : undefined,
         cost_center_id: undefined,
         category_id: undefined,
         product_stock_ids: [],
         format: "excel",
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
                        format="DD/MM/YYYY"
                        value={field.value}
                        onChange={(value) => {
                           field.onChange(value);
                           setFormError(null);
                        }}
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
                        format="DD/MM/YYYY"
                        value={field.value}
                        onChange={(value) => {
                           field.onChange(value);
                           setFormError(null);
                        }}
                        labelClassName={labelClassName}
                        className={dropdownClassName}
                     />
                  )}
               />
            </div>

            {isAdministrator && (
               <div className="w-full">
                  <Controller
                     name="branch_id"
                     control={control}
                     rules={{
                        validate: (value) =>
                           Boolean(value) || "Debe seleccionar la sucursal.",
                     }}
                     render={({ field }) => (
                        <Dropdown
                           isLoading={
                              GetBranchesQuery.isPending ||
                              GetBranchesQuery.isFetching
                           }
                           label="Sucursal"
                           isRequired
                           value={field.value ?? ""}
                           options={branchesOptions}
                           onChange={(value) => {
                              field.onChange(value ? String(value) : "");
                              pruneSelectedStocks();
                              setFormError(null);
                           }}
                           placeholder="Seleccionar sucursal"
                           appearance="dark"
                           labelClassName={labelClassName}
                           className={dropdownClassName}
                        />
                     )}
                  />
               </div>
            )}

            {canFilterByCostCenter && (
               <div className="w-full">
                  <Controller
                     name="cost_center_id"
                     control={control}
                     render={({ field }) => (
                        <Dropdown
                           isLoading={
                              GetCostCentersByBranch.isPending ||
                              GetCostCentersByBranch.isFetching
                           }
                           label="Centro de costo"
                           value={field.value ?? ""}
                           options={costCenterOptions}
                           onChange={(value) => {
                              field.onChange(value ? String(value) : "");
                              pruneSelectedStocks();
                              setFormError(null);
                           }}
                           placeholder="Todos los centros de costo"
                           appearance="dark"
                           labelClassName={labelClassName}
                           className={dropdownClassName}
                        />
                     )}
                  />
               </div>
            )}

            <div className="w-full">
               <Controller
                  name="category_id"
                  control={control}
                  render={({ field }) => (
                     <Dropdown
                        isLoading={
                           GetProductCategories.isPending ||
                           GetProductCategories.isFetching
                        }
                        label="Línea / Categoría operacional (opcional)"
                        value={field.value ?? ""}
                        options={categoryOptions}
                        onChange={(value) => {
                           field.onChange(value ? String(value) : "");
                           pruneSelectedStocks();
                           setFormError(null);
                        }}
                        placeholder="Todas las líneas operacionales"
                        appearance="dark"
                        labelClassName={labelClassName}
                        className={dropdownClassName}
                     />
                  )}
               />
            </div>

            <div className="flex w-full flex-col gap-1.5">
               <Controller
                  name="product_stock_ids"
                  control={control}
                  rules={{
                     validate: (value) =>
                        (value?.length ?? 0) > 0 ||
                        "Seleccione al menos un producto.",
                  }}
                  render={({ field }) => {
                     const selectedIds = field.value ?? [];
                     const firstMatchedStock =
                        selectedIds.length === 1
                           ? stocks.find((s) => s.product_stock_id === selectedIds[0])
                           : undefined;
                     const triggerValue =
                        selectedIds.length === 0
                           ? ""
                           : selectedIds.length === 1 && firstMatchedStock
                             ? `${firstMatchedStock.product_information?.product_code ?? ""} - ${firstMatchedStock.product_information?.product_name ?? ""}`
                             : selectedIds.length === 1 && selectedProducts[0]
                               ? `${selectedProducts[0].code} - ${selectedProducts[0].product_name}`
                               : `${selectedIds.length} productos seleccionados`;

                     return (
                        <div className="flex w-full items-end gap-2">
                           <div className="min-w-0 flex-1">
                              <InputText
                                 label="Producto(s) de inventario"
                                 isRequired
                                 placeholder={
                                    stockOptions.length === 0 && !isLoadingStocks
                                       ? "No hay productos en existencia con estos filtros"
                                       : "Seleccionar producto(s)"
                                 }
                                 readOnly
                                 disabled={isLoadingStocks}
                                 value={triggerValue}
                                 onClick={() => {
                                    if (!isLoadingStocks) setIsProductModalOpen(true);
                                 }}
                                 labelClassName={labelClassName}
                                 className={`${dropdownClassName} ${isLoadingStocks ? "cursor-not-allowed!" : "cursor-pointer!"}`}
                              />
                           </div>

                           <Button
                              type="button"
                              size="medium"
                              disabled={isLoadingStocks}
                              icon={<Search size={16} />}
                              label=""
                              onClick={() => setIsProductModalOpen(true)}
                              className="h-12! w-12! shrink-0 rounded-md! bg-alpac-primary-500! text-white! dark:bg-alpac-primary-700!"
                           />

                           {selectedIds.length > 0 && (
                              <Button
                                 type="button"
                                 size="medium"
                                 disabled={isLoadingStocks}
                                 icon={<X size={16} />}
                                 label=""
                                 onClick={() => {
                                    setSelectedProducts([]);
                                    field.onChange([]);
                                    setFormError(null);
                                 }}
                                 className="h-12! w-12! shrink-0 rounded-md! bg-slate-500! text-white! hover:bg-rose-600! dark:bg-slate-700!"
                              />
                           )}

                           <SelectProductModal
                              isOpen={isProductModalOpen}
                              onClose={() => setIsProductModalOpen(false)}
                              selectionType="multiple"
                              selectedIds={selectedModalProductIds}
                              productUsageType="Operational"
                              branchId={effectiveBranchId || undefined}
                              costCenterId={
                                 canFilterByCostCenter
                                    ? selectedCostCenterId || undefined
                                    : undefined
                              }
                              allowEmptyConfirm
                              title="Seleccionar producto(s) para Kardex"
                              description="Busca y elige uno o varios productos de inventario para generar el Kardex."
                              tableTitle="Productos de inventario"
                              onSelect={(items) => {
                                 setSelectedProducts(items);
                                 const productIdsSet = new Set(
                                    items.map((item) => item.product_id),
                                 );
                                 const matchedStockIds = stocks
                                    .filter((stock) =>
                                       productIdsSet.has(
                                          stock.product_information?.product_id,
                                       ),
                                    )
                                    .map((stock) => stock.product_stock_id);
                                 field.onChange(matchedStockIds);
                                 setFormError(null);
                                 if (items.length > 0 && matchedStockIds.length === 0) {
                                    setFormError(
                                       "Los productos seleccionados no tienen registro en inventario para los filtros actuales.",
                                    );
                                 }
                              }}
                           />
                        </div>
                     );
                  }}
               />

               {stockOptions.length > 0 && (
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                     <span>
                        {selectedProductStockIds.length} de{" "}
                        {stockOptions.length} producto
                        {stockOptions.length === 1 ? "" : "s"} seleccionado
                        {selectedProductStockIds.length === 1 ? "" : "s"}
                     </span>
                     {selectedProductStockIds.length < stockOptions.length && (
                        <button
                           type="button"
                           onClick={handleSelectAllFilteredStocks}
                           className="inline-flex cursor-pointer items-center gap-1 font-medium text-alpac-primary-600 hover:underline dark:text-alpac-primary-300"
                        >
                           <CheckSquare size={13} />
                           Seleccionar todos ({stockOptions.length})
                        </button>
                     )}
                  </div>
               )}
            </div>

            <div className="w-full sm:col-span-2">
               <Controller
                  name="format"
                  control={control}
                  render={({ field }) => (
                     <Dropdown
                        label="Formato de salida"
                        value={field.value ?? "excel"}
                        options={[
                           { label: "Excel (.xlsx)", value: "excel" },
                           { label: "PDF (.pdf)", value: "pdf" },
                        ]}
                        onChange={(value) =>
                           field.onChange(value === "pdf" ? "pdf" : "excel")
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

         {formError && (
            <p
               className="m-0 text-[13px] text-red-500 dark:text-red-400"
               role="alert"
            >
               {formError}
            </p>
         )}

         <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-end sm:gap-4">
            <Button
               icon={
                  selectedFormat === "pdf" ? (
                     <FileText size={16} />
                  ) : (
                     <FileSpreadsheet size={16} />
                  )
               }
               type="submit"
               size="giant"
               className="w-full! rounded-md! bg-emerald-600! text-[15px]! text-white! hover:bg-emerald-700! dark:bg-emerald-700! dark:hover:bg-emerald-600! sm:w-auto!"
               label={
                  selectedFormat === "pdf" ? "Exportar PDF" : "Exportar Excel"
               }
            />
            <Button
               icon={<FilterX size={15} />}
               type="button"
               size="giant"
               className="w-full! rounded-md! bg-slate-500! text-[15px]! text-white! dark:bg-slate-700! sm:w-auto!"
               label="Limpiar"
               onClick={handleClear}
            />
         </div>
      </form>
   );
};
