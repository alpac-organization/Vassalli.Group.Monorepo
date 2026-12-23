import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
   Badges,
   Button,
   DataTable,
   InputText,
   Modal,
   Pagination,
   ScrollArea,
} from "@alpac/design-system";
import { FilterX, Search, X } from "lucide-react";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { useInventoryStocks } from "@app/modules/warehouse/ui/hooks/warehouse-managua/useInventoryStocks";
import type { InventoryStockDto } from "@app/modules/warehouse/domain/ApiContract/Responses/warehouse-reponses/warehouse-managua/inventory-stocks/get-inventory-stocks-response";

import type { SelectInventoryStockModalProps } from "./select-inventory-stock-modal.types";
import {
   buildInventoryStockColumns,
   filterInventoryStocksLocally,
   SELECT_INVENTORY_STOCK_PAGE_SIZE,
} from "./select-inventory-stock-modal.utils";

const inputClassName =
   "w-full! rounded-md! text-[14px]! text-slate-900! dark:text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-500! dark:placeholder:text-slate-400!";
const labelClassName = "text-slate-700! dark:text-white!";
const primaryButtonClassName =
   "text-[15px]! rounded-md! px-6! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!";
const secondaryButtonClassName =
   "text-[15px]! rounded-md! px-6! text-white! bg-slate-500! hover:bg-slate-600! dark:bg-slate-700! dark:hover:bg-slate-600!";

const EMPTY_IDS: string[] = [];

export const SelectInventoryStockModal = function ({
   isOpen = false,
   title = "Seleccionar insumos",
   description,
   tableTitle = "Insumos disponibles",
   confirmLabel = "Confirmar selección",
   selectionType = "multiple",
   selectedIds = EMPTY_IDS,
   excludeIds = EMPTY_IDS,
   isFuel = false,
   costCenterId,
   allowEmptyConfirm = false,
   onClose,
   onSelect,
}: SelectInventoryStockModalProps) {
   const { companyId, moduleCode, costCenterId: storeCostCenterId } = useUserStore();

   const [pageNumber, setPageNumber] = useState(1);
   const [searchTerm, setSearchTerm] = useState("");
   const [draftSelectedMap, setDraftSelectedMap] = useState<
      Map<string, InventoryStockDto>
   >(() => new Map());
   const [draftSelectedIds, setDraftSelectedIds] = useState<string[]>(selectedIds);

   const effectiveCostCenterId = costCenterId ?? storeCostCenterId;

   const { GetInventoryStocks } = useInventoryStocks(
      isOpen && companyId && moduleCode
         ? {
              company_id: companyId,
              module_code: moduleCode,
              page_number: 1,
              page_size: 200,
              is_fuel: isFuel,
              cost_center_id: effectiveCostCenterId || undefined,
           }
         : null,
   );

   const stocks = useMemo(
      () => GetInventoryStocks.data?.data ?? [],
      [GetInventoryStocks.data],
   );
   const isLoading = GetInventoryStocks.isPending || GetInventoryStocks.isFetching;

   const wasOpenRef = useRef(false);

   useEffect(() => {
      const justOpened = isOpen && !wasOpenRef.current;
      wasOpenRef.current = isOpen;

      if (!justOpened) return;
      setPageNumber(1);
      setSearchTerm("");
      setDraftSelectedIds(selectedIds);
      void GetInventoryStocks.refetch();
   }, [isOpen, selectedIds, GetInventoryStocks.refetch]);

   useEffect(() => {
      if (!isOpen || stocks.length === 0) return;

      setDraftSelectedMap((prev) => {
         const next = new Map(prev);
         for (const stock of stocks) {
            if (draftSelectedIds.includes(stock.product_stock_id)) {
               next.set(stock.product_stock_id, stock);
            }
         }
         return next;
      });
   }, [isOpen, stocks, draftSelectedIds]);

   const excludeSet = useMemo(() => new Set(excludeIds), [excludeIds]);
   const selectedIdSet = useMemo(() => new Set(draftSelectedIds), [draftSelectedIds]);

   const filteredStocks = useMemo(
      () => filterInventoryStocksLocally(stocks, searchTerm, excludeSet),
      [stocks, searchTerm, excludeSet],
   );

   const visibleStocks = useMemo(() => {
      const startIndex = (pageNumber - 1) * SELECT_INVENTORY_STOCK_PAGE_SIZE;
      return filteredStocks.slice(
         startIndex,
         startIndex + SELECT_INVENTORY_STOCK_PAGE_SIZE,
      );
   }, [filteredStocks, pageNumber]);

   const handleSelectSingle = useCallback((stock: InventoryStockDto) => {
      setDraftSelectedIds([stock.product_stock_id]);
      setDraftSelectedMap(new Map([[stock.product_stock_id, stock]]));
   }, []);

   const handleToggleMultiple = useCallback((stock: InventoryStockDto) => {
      setDraftSelectedIds((prev) => {
         const exists = prev.includes(stock.product_stock_id);
         return exists
            ? prev.filter((id) => id !== stock.product_stock_id)
            : [...prev, stock.product_stock_id];
      });
      setDraftSelectedMap((prev) => {
         const next = new Map(prev);
         if (next.has(stock.product_stock_id)) {
            next.delete(stock.product_stock_id);
         } else {
            next.set(stock.product_stock_id, stock);
         }
         return next;
      });
   }, []);

   const handleRowClick = useCallback(
      (row: InventoryStockDto) => {
         if (selectionType === "single") {
            handleSelectSingle(row);
         } else {
            handleToggleMultiple(row);
         }
      },
      [selectionType, handleSelectSingle, handleToggleMultiple],
   );

   const handleClearFilters = useCallback(() => {
      setSearchTerm("");
      setPageNumber(1);
   }, []);

   const handleClearSelection = () => {
      setDraftSelectedIds([]);
      setDraftSelectedMap(new Map());
   };

   const selectedCount = draftSelectedIds.length;
   const isConfirmDisabled =
      isLoading || (!allowEmptyConfirm && selectedCount === 0);

   const handleConfirm = useCallback(() => {
      if (isConfirmDisabled) return;

      const selectedItems: InventoryStockDto[] = draftSelectedIds
         .map(
            (id) =>
               stocks.find((s) => s.product_stock_id === id) ??
               draftSelectedMap.get(id),
         )
         .filter((item): item is InventoryStockDto => Boolean(item));

      onSelect(selectedItems);
      onClose();
   }, [
      isConfirmDisabled,
      draftSelectedIds,
      draftSelectedMap,
      stocks,
      onSelect,
      onClose,
   ]);

   useEffect(() => {
      if (!isOpen) return;

      const handleKeyDown = (event: KeyboardEvent) => {
         if (!(event.ctrlKey || event.metaKey)) return;

         const key = event.key.toLowerCase();

         if (key === "enter") {
            event.preventDefault();
            handleConfirm();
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
         handleClearFilters();
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
   }, [isOpen, handleClearFilters, handleConfirm]);

   const columns = useMemo(
      () =>
         buildInventoryStockColumns({
            selectionType,
            selectedIds: selectedIdSet,
            onSelectSingle: handleSelectSingle,
            onToggleMultiple: handleToggleMultiple,
         }),
      [selectionType, selectedIdSet, handleSelectSingle, handleToggleMultiple],
   );

   return (
      <Modal
         title={title}
         description={
            description ??
            (selectionType === "multiple"
               ? "Consulta existencias en tiempo real y selecciona uno o varios insumos."
               : "Consulta existencias en tiempo real y selecciona un insumo.")
         }
         isOpen={isOpen}
         onClose={onClose}
         size="5xl"
         panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
         contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
         <div className="-mx-6 mb-4 shrink-0 border-t border-slate-200 dark:border-neutral-600" />

         <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
            {/* Filtros fijos */}
            <div className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
               <InputText
                  label="Buscar insumo"
                  placeholder="Nombre, código o categoría..."
                  icon={<Search size={16} />}
                  value={searchTerm}
                  onChange={(event) => {
                     setSearchTerm(event.target.value);
                     setPageNumber(1);
                  }}
                  labelClassName={labelClassName}
                  className={inputClassName}
               />

               <Button
                  type="button"
                  size="medium"
                  icon={<FilterX size={15} />}
                  label="Limpiar (Ctrl+C)"
                  onClick={handleClearFilters}
                  className={`${secondaryButtonClassName} h-12! w-full! sm:w-auto!`}
               />
            </div>

            {/* Tabla con ScrollArea */}
            <ScrollArea contentClassName="pb-2">
               <DataTable
                  isLoading={isLoading}
                  loadingTitle="Validando existencias de inventario..."
                  title={tableTitle}
                  data={visibleStocks}
                  columns={columns}
                  enableRowHover
                  enableSelectBorder={selectionType === "single"}
                  selectedRowKey={
                     selectionType === "single" ? (draftSelectedIds[0] ?? null) : null
                  }
                  getRowKey={(row) => row.product_stock_id}
                  onRowClick={handleRowClick}
                  toolbarEnd={
                     selectedCount > 0 ? (
                        <div className="flex items-center gap-2">
                           <Badges
                              color="info"
                              label={`${selectedCount} ${selectedCount === 1 ? "seleccionado" : "seleccionados"}`}
                           />
                           <Button
                              type="button"
                              size="small"
                              icon={<X size={14} />}
                              label="Quitar"
                              onClick={handleClearSelection}
                              className="rounded-md! bg-rose-500! text-xs! text-white! hover:bg-rose-600!"
                           />
                        </div>
                     ) : null
                  }
                  pagination={
                     <Pagination
                        currentPage={pageNumber}
                        pageSize={SELECT_INVENTORY_STOCK_PAGE_SIZE}
                        totalRecords={filteredStocks.length}
                        onPageChange={setPageNumber}
                     />
                  }
               />
            </ScrollArea>

            {/* Footer fijo */}
            <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end sm:gap-4 dark:border-slate-700">
               <Button
                  type="button"
                  size="giant"
                  label="Cancelar"
                  onClick={onClose}
                  className={`${secondaryButtonClassName} w-full! sm:w-auto!`}
               />
               <Button
                  type="button"
                  size="giant"
                  label={
                     selectedCount > 0
                        ? `${confirmLabel} (${selectedCount}) · Ctrl+Enter`
                        : `${confirmLabel} · Ctrl+Enter`
                  }
                  disabled={isConfirmDisabled}
                  onClick={handleConfirm}
                  className={`${primaryButtonClassName} w-full! sm:w-auto!`}
               />
            </div>
         </div>
      </Modal>
   );
};
