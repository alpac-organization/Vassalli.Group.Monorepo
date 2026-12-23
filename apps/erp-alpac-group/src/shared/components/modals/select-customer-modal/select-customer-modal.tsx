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

import { useCustomer } from "@app/modules/customer/ui/hooks/useCustomer";
import { useUserStore } from "@app/shared/stores/useUserStore";

import type {
   SelectableCustomer,
   SelectCustomerModalProps,
} from "./select-customer-modal.types";
import {
   buildCustomerColumns,
   filterCustomersLocally,
   SELECT_CUSTOMER_PAGE_SIZE,
} from "./select-customer-modal.utils";

const inputClassName =
   "w-full! rounded-md! text-[14px]! text-slate-900! dark:text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-500! dark:placeholder:text-slate-400!";
const labelClassName = "text-slate-700! dark:text-white!";
const primaryButtonClassName =
   "text-[15px]! rounded-md! px-6! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!";
const secondaryButtonClassName =
   "text-[15px]! rounded-md! px-6! text-white! bg-slate-500! hover:bg-slate-600! dark:bg-slate-700! dark:hover:bg-slate-600!";

const EMPTY_IDS: string[] = [];

export const SelectCustomerModal = function ({
   isOpen = false,
   title = "Seleccionar cliente",
   description,
   tableTitle = "Clientes",
   confirmLabel = "Confirmar selección",
   selectionType = "single",
   selectedIds = EMPTY_IDS,
   excludeCustomerIds = EMPTY_IDS,
   allowEmptyConfirm = false,
   onClose,
   onSelect,
}: SelectCustomerModalProps) {
   const { companyId, moduleCode } = useUserStore();
   const { GetCustomers } = useCustomer();

   const [pageNumber, setPageNumber] = useState(1);
   const [searchTerm, setSearchTerm] = useState("");
   const [draftSelectedMap, setDraftSelectedMap] = useState<
      Map<string, SelectableCustomer>
   >(() => new Map());
   const [draftSelectedIds, setDraftSelectedIds] = useState<string[]>(selectedIds);

   const useLocalPagination =
      Boolean(searchTerm.trim()) || excludeCustomerIds.length > 0;

   const customersQuery = GetCustomers(
      {
         company_id: companyId,
         module_code: moduleCode,
         page_number: useLocalPagination ? 1 : pageNumber,
         page_size: useLocalPagination ? 200 : SELECT_CUSTOMER_PAGE_SIZE,
      },
      { enabled: Boolean(isOpen && companyId && moduleCode) },
   );

   const customers = useMemo(
      () => customersQuery.data?.data ?? [],
      [customersQuery.data],
   );
   const totalRecords = customersQuery.data?.total ?? 0;
   const isLoading = customersQuery.isPending || customersQuery.isFetching;

   const wasOpenRef = useRef(false);

   useEffect(() => {
      const justOpened = isOpen && !wasOpenRef.current;
      wasOpenRef.current = isOpen;

      if (!justOpened) return;
      setPageNumber(1);
      setSearchTerm("");
      setDraftSelectedIds(selectedIds);
   }, [isOpen, selectedIds]);

   useEffect(() => {
      if (!isOpen || customers.length === 0) return;

      setDraftSelectedMap((prev) => {
         const next = new Map(prev);
         for (const customer of customers) {
            if (draftSelectedIds.includes(customer.customer_id)) {
               next.set(customer.customer_id, customer);
            }
         }
         return next;
      });
   }, [isOpen, customers, draftSelectedIds]);

   const excludeSet = useMemo(
      () => new Set(excludeCustomerIds),
      [excludeCustomerIds],
   );
   const selectedIdSet = useMemo(() => new Set(draftSelectedIds), [draftSelectedIds]);

   const filteredCustomers = useMemo(
      () => filterCustomersLocally(customers, searchTerm, excludeSet),
      [customers, searchTerm, excludeSet],
   );

   const effectiveTotalRecords = useLocalPagination
      ? filteredCustomers.length
      : totalRecords;

   const visibleCustomers = useMemo(() => {
      if (!useLocalPagination) return filteredCustomers;
      const startIndex = (pageNumber - 1) * SELECT_CUSTOMER_PAGE_SIZE;
      return filteredCustomers.slice(
         startIndex,
         startIndex + SELECT_CUSTOMER_PAGE_SIZE,
      );
   }, [useLocalPagination, filteredCustomers, pageNumber]);

   const handleSelectSingle = useCallback((customer: SelectableCustomer) => {
      setDraftSelectedIds([customer.customer_id]);
      setDraftSelectedMap(new Map([[customer.customer_id, customer]]));
   }, []);

   const handleToggleMultiple = useCallback((customer: SelectableCustomer) => {
      setDraftSelectedIds((prev) => {
         const exists = prev.includes(customer.customer_id);
         return exists
            ? prev.filter((id) => id !== customer.customer_id)
            : [...prev, customer.customer_id];
      });
      setDraftSelectedMap((prev) => {
         const next = new Map(prev);
         if (next.has(customer.customer_id)) {
            next.delete(customer.customer_id);
         } else {
            next.set(customer.customer_id, customer);
         }
         return next;
      });
   }, []);

   const handleRowClick = useCallback(
      (row: SelectableCustomer) => {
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

      const selectedItems: SelectableCustomer[] = draftSelectedIds.map(
         (id) =>
            draftSelectedMap.get(id) ??
            customers.find((c) => c.customer_id === id) ?? {
               customer_id: id,
               cif_code: null,
               legal_name: id,
               trade_name: null,
               identification_number: null,
               customer_type: null,
               tax_regime: null,
            },
      );

      onSelect(selectedItems);
      onClose();
   }, [
      isConfirmDisabled,
      draftSelectedIds,
      draftSelectedMap,
      customers,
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
         buildCustomerColumns({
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
               ? "Busca y selecciona uno o varios clientes registrados."
               : "Busca y selecciona un cliente registrado.")
         }
         isOpen={isOpen}
         onClose={onClose}
         size="5xl"
         panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
         contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
         <div className="-mx-6 mb-4 shrink-0 border-t border-slate-200 dark:border-neutral-600" />

         <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
            {/* Filtros fijos en la parte superior */}
            <div className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
               <InputText
                  label="Buscar cliente"
                  placeholder="Razón social, CIF o identificación..."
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

            {/* Cuerpo con ScrollArea */}
            <ScrollArea contentClassName="pb-2">
               <DataTable
                  isLoading={isLoading}
                  loadingTitle="Cargando clientes..."
                  title={tableTitle}
                  data={visibleCustomers}
                  columns={columns}
                  enableRowHover
                  enableSelectBorder={selectionType === "single"}
                  selectedRowKey={
                     selectionType === "single" ? (draftSelectedIds[0] ?? null) : null
                  }
                  getRowKey={(row) => row.customer_id}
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
                        pageSize={SELECT_CUSTOMER_PAGE_SIZE}
                        totalRecords={effectiveTotalRecords}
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
