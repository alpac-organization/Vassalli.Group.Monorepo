import { useCallback, useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
   Badges,
   ContextMenu,
   DataTable,
   Dropdown,
   InputText,
   Pagination,
} from "@alpac/design-system";
import type { ContextMenuItem, TableColumn } from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { resolveEnumEntry } from "@app/shared/utils/enum.utils";
import { FilterBar } from "@app/shared/components/filters/filter-bar/filter-bar";
import type { FilterBarItem } from "@app/shared/components/filters/filter-bar/filter-bar.types";
import { InventoryAdjustmentsServices } from "@app/modules/Inventory/infrastructure/services/inventory-adjustments-services";
import {
   INVENTORY_ADJUSTMENT_DEDUCTIBLE_OPTIONS,
   INVENTORY_ADJUSTMENT_REASON_OPTIONS,
   INVENTORY_ADJUSTMENT_STATUS_OPTIONS,
   InventoryAdjustmentDeductibleType,
   InventoryAdjustmentReason,
   InventoryAdjustmentStatus,
   type InventoryAdjustmentDeductibleTypeEnum,
   type InventoryAdjustmentReasonEnum,
   type InventoryAdjustmentStatusEnum,
} from "@app/modules/Inventory/domain/enums/inventory-adjustment.enum";
import { ReviewInventoryAdjustmentModal } from "@app/modules/management/ui/pages/inventory-adjustments/components/review-inventory-adjustment-modal";
import {
   dropdownClassName,
   inputClassName,
   labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

import type { InventoryAdjustmentRequestItem } from "@app/modules/Inventory/domain/api-contract/inventory-adjustment.types";

const adjustmentsService = new InventoryAdjustmentsServices(warehouseHttpHandler);
const CONTEXT_MENU_BUTTON_CLASS =
   "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

const ADJUSTMENT_MOVEMENT_TYPE_OPTIONS = [
   { value: "", label: "Todos" },
   { value: "entry", label: "Ajuste por entrada" },
   { value: "exit", label: "Ajuste por salida" },
];

type AjustesFiltersForm = {
   code: string;
   movement_type: "" | "entry" | "exit";
   reason: InventoryAdjustmentReasonEnum | "";
   deductible_type: InventoryAdjustmentDeductibleTypeEnum | "";
   status: InventoryAdjustmentStatusEnum | "";
};

const DEFAULT_FILTERS: AjustesFiltersForm = {
   code: "",
   movement_type: "",
   reason: "",
   deductible_type: "",
   status: "",
};

const PAGE_SIZE = 10;

export const Ajustes = function () {
   const { companyId, moduleCode } = useUserStore();
   const { AlertComponent, handleRequestError } = useAlertState();

   const [rows, setRows] = useState<InventoryAdjustmentRequestItem[]>([]);
   const [total, setTotal] = useState(0);
   const [pageNumber, setPageNumber] = useState(1);
   const [isLoading, setIsLoading] = useState(false);
   const [appliedFilters, setAppliedFilters] =
      useState<AjustesFiltersForm>(DEFAULT_FILTERS);
   const [selectedItem, setSelectedItem] =
      useState<InventoryAdjustmentRequestItem | null>(null);

   const { control, register, handleSubmit, reset } = useForm<AjustesFiltersForm>({
      defaultValues: DEFAULT_FILTERS,
   });

   const loadAdjustments = useCallback(async () => {
      if (!companyId || !moduleCode) return;

      setIsLoading(true);
      try {
         const response = await adjustmentsService.GetAdjustmentRequests({
            company_id: companyId,
            module_code: moduleCode,
            code: appliedFilters.code.trim() || undefined,
            is_surplus:
               appliedFilters.movement_type === "entry"
                  ? true
                  : appliedFilters.movement_type === "exit"
                    ? false
                    : undefined,
            reason: appliedFilters.reason || undefined,
            deductible_type: appliedFilters.deductible_type || undefined,
            status: appliedFilters.status || undefined,
            page_number: pageNumber,
            page_size: PAGE_SIZE,
         });

         setRows(response.data ?? []);
         setTotal(response.total ?? 0);
      } catch (error) {
         handleRequestError(error, "No se pudieron cargar los ajustes de inventario.");
      } finally {
         setIsLoading(false);
      }
   }, [appliedFilters, companyId, handleRequestError, moduleCode, pageNumber]);

   useEffect(() => {
      void loadAdjustments();
   }, [loadAdjustments]);

   const handleApply = (values: AjustesFiltersForm) => {
      setAppliedFilters(values);
      setPageNumber(1);
   };

   const handleClear = () => {
      reset(DEFAULT_FILTERS);
      setAppliedFilters(DEFAULT_FILTERS);
      setPageNumber(1);
   };

   const filterItems: FilterBarItem[] = [
      {
         id: "code",
         content: (
            <InputText
               label="Código / Producto"
               placeholder="Ej. AJ-ALP-0001 o producto..."
               className={inputClassName}
               labelClassName={labelClassName}
               {...register("code")}
            />
         ),
      },
      {
         id: "movement_type",
         content: (
            <Controller
               name="movement_type"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     label="Tipo de ajuste"
                     value={field.value}
                     options={ADJUSTMENT_MOVEMENT_TYPE_OPTIONS}
                     onChange={(val) =>
                        field.onChange((val ? String(val) : "") as "" | "entry" | "exit")
                     }
                     placeholder="Todos"
                     appearance="dark"
                     className={dropdownClassName}
                     labelClassName={labelClassName}
                  />
               )}
            />
         ),
      },
      {
         id: "reason",
         content: (
            <Controller
               name="reason"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     label="Concepto"
                     value={field.value}
                     options={[
                        { value: "", label: "Todos" },
                        ...INVENTORY_ADJUSTMENT_REASON_OPTIONS,
                     ]}
                     onChange={(val) =>
                        field.onChange(
                           (val ? String(val) : "") as InventoryAdjustmentReasonEnum | "",
                        )
                     }
                     placeholder="Todos"
                     appearance="dark"
                     className={dropdownClassName}
                     labelClassName={labelClassName}
                  />
               )}
            />
         ),
      },
      {
         id: "status",
         content: (
            <Controller
               name="status"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     label="Estado"
                     value={field.value}
                     options={[
                        { value: "", label: "Todos" },
                        ...INVENTORY_ADJUSTMENT_STATUS_OPTIONS,
                     ]}
                     onChange={(val) =>
                        field.onChange(
                           (val ? String(val) : "") as InventoryAdjustmentStatusEnum | "",
                        )
                     }
                     placeholder="Todos"
                     appearance="dark"
                     className={dropdownClassName}
                     labelClassName={labelClassName}
                  />
               )}
            />
         ),
      },
      {
         id: "deductible_type",
         content: (
            <Controller
               name="deductible_type"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     label="Tipo de deducible"
                     value={field.value}
                     options={[
                        { value: "", label: "Todos" },
                        ...INVENTORY_ADJUSTMENT_DEDUCTIBLE_OPTIONS,
                     ]}
                     onChange={(val) =>
                        field.onChange(
                           (val ? String(val) : "") as
                              | InventoryAdjustmentDeductibleTypeEnum
                              | "",
                        )
                     }
                     placeholder="Todos"
                     appearance="dark"
                     className={dropdownClassName}
                     labelClassName={labelClassName}
                  />
               )}
            />
         ),
      },
   ];

   const columns = useMemo<TableColumn<InventoryAdjustmentRequestItem>[]>(
      () => [
         {
            key: "code",
            label: "Código",
            render(item) {
               return (
                  <Badges
                     color="info"
                     className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 font-mono text-xs whitespace-nowrap"
                     label={item.code}
                  />
               );
            },
         },
         {
            key: "movement_type",
            label: "Tipo de ajuste",
            render(item) {
               return (
                  <Badges
                     color="info"
                     className={
                        item.is_surplus
                           ? "bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800 whitespace-nowrap"
                           : "bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800 whitespace-nowrap"
                     }
                     label={item.is_surplus ? "Ajuste por entrada" : "Ajuste por salida"}
                  />
               );
            },
         },
         {
            key: "product",
            label: "Producto",
            render(item) {
               return (
                  <div className="flex flex-col">
                     <span className="text-sm font-medium text-slate-900 dark:text-white">
                        {item.product_name || "—"}
                     </span>
                     {item.product_code ? (
                        <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                           {item.product_code}
                        </span>
                     ) : null}
                  </div>
               );
            },
         },
         {
            key: "reason",
            label: "Concepto",
            render(item) {
               const reasonMeta =
                  resolveEnumEntry(InventoryAdjustmentReason, item.reason) ??
                  InventoryAdjustmentReason.PhysicalDifference;
               const deductibleMeta = item.deductible_type
                  ? resolveEnumEntry(InventoryAdjustmentDeductibleType, item.deductible_type)
                  : undefined;

               return (
                  <div className="flex flex-col items-start gap-1">
                     <Badges
                        color="info"
                        className={`${reasonMeta.colorBadge} whitespace-nowrap`}
                        label={reasonMeta.label}
                     />
                     {deductibleMeta && (
                        <Badges
                           color="info"
                           className={`${deductibleMeta.colorBadge} whitespace-nowrap text-[11px]`}
                           label={deductibleMeta.label}
                        />
                     )}
                  </div>
               );
            },
         },
         {
            key: "adjustment_quantity",
            label: "Diferencia",
            render(item) {
               return (
                  <span
                     className={
                        item.is_surplus
                           ? "whitespace-nowrap text-sm font-semibold tabular-nums text-sky-700 dark:text-sky-300"
                           : "whitespace-nowrap text-sm font-semibold tabular-nums text-red-600 dark:text-red-400"
                     }
                  >
                     {`${item.is_surplus ? "+" : "-"}${item.adjustment_quantity}${item.unit_measure ? ` ${item.unit_measure}` : ""}`}
                  </span>
               );
            },
         },
         {
            key: "total_cost",
            label: "Impacto C$",
            render(item) {
               return (
                  <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-slate-800 dark:text-slate-100">
                     {formatCurrency(item.total_cost)}
                  </span>
               );
            },
         },
         {
            key: "status",
            label: "Estado",
            render(item) {
               const meta =
                  resolveEnumEntry(InventoryAdjustmentStatus, item.status) ??
                  InventoryAdjustmentStatus.PendingReview;
               return (
                  <Badges
                     color="info"
                     className={`${meta.colorBadge} whitespace-nowrap`}
                     label={meta.label}
                  />
               );
            },
         },
         {
            key: "actions",
            label: "Acciones",
            render(item) {
               const menuItems: ContextMenuItem[] = [
                  {
                     label: "Ver detalle",
                     onClick: () => setSelectedItem(item),
                  },
               ];

               return (
                  <ContextMenu
                     items={menuItems}
                     triggerClassName={CONTEXT_MENU_BUTTON_CLASS}
                  />
               );
            },
         },
      ],
      [],
   );

   return (
      <div className="flex flex-col gap-5">
         <FilterBar
            headerTitle="Filtros de búsqueda"
            headerSubtitle="Consulta el historial de ajustes por entrada y ajustes por salida de inventario."
            items={filterItems}
            onSubmit={(event) => {
               void handleSubmit(handleApply)(event);
            }}
            onClear={handleClear}
            shortcutsDisabled={Boolean(selectedItem)}
         />

         <DataTable
            title="Historial de ajustes de inventario"
            data={rows}
            columns={columns}
            isLoading={isLoading}
            pagination={
               <Pagination
                  pageSize={PAGE_SIZE}
                  totalRecords={total}
                  currentPage={pageNumber}
                  onPageChange={setPageNumber}
               />
            }
         />

         <ReviewInventoryAdjustmentModal
            isOpen={Boolean(selectedItem)}
            item={selectedItem}
            readOnly
            onClose={() => setSelectedItem(null)}
         />

         {AlertComponent}
      </div>
   );
};
