import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
   Badges,
   Button,
   DataTable,
   Dropdown,
   InputText,
   Modal,
   Pagination,
   ScrollArea,
} from "@alpac/design-system";
import { FilterX, Search, X } from "lucide-react";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { useProduct } from "@app/modules/product/ui/hooks/useProduct";
import type { GetProductRequest } from "@app/modules/product/domain/ApiContract/Requests/product/get-product.request";
import type { GetProductCategoryResponse } from "@app/modules/product/domain/ApiContract/Responses/product-category/get-product-category.response";

import type {
   SelectableCatalogProduct,
   SelectProductModalProps,
} from "./select-product-modal.types";
import {
   buildProductColumns,
   buildProductListFilters,
   getDefaultProductModalTitle,
   normalizeProducts,
   SELECT_PRODUCT_PAGE_SIZE,
} from "./select-product-modal.utils";

const inputClassName =
   "w-full! rounded-md! text-[14px]! text-slate-900! dark:text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-500! dark:placeholder:text-slate-400!";
const labelClassName = "text-slate-700! dark:text-white!";
const primaryButtonClassName =
   "text-[15px]! rounded-md! px-6! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!";
const secondaryButtonClassName =
   "text-[15px]! rounded-md! px-6! text-white! bg-slate-500! hover:bg-slate-600! dark:bg-slate-700! dark:hover:bg-slate-600!";

const EMPTY_IDS: string[] = [];

export function SelectProductModal({
   isOpen,
   onClose,
   onSelect,
   selectionType = "single",
   selectedIds = EMPTY_IDS,
   excludeProductIds = EMPTY_IDS,
   title,
   description,
   tableTitle = "Productos",
   confirmLabel = "Confirmar selección",
   productUsageType,
   categoryType,
   costCenterId,
   branchId,
   allowEmptyConfirm = false,
}: SelectProductModalProps) {
   const { companyId, moduleCode } = useUserStore();
   const normalizedCostCenterId = costCenterId?.trim() || undefined;
   const normalizedBranchId = branchId?.trim() || undefined;

   const effectiveCategoryType =
      categoryType ??
      (productUsageType === "Operational"
         ? "Operational"
         : productUsageType === "Administrative"
            ? "Administrative"
            : undefined);

   const scopeOverrides = useMemo<Partial<GetProductRequest>>(
      () => ({
         ...(normalizedCostCenterId ? { cost_center_id: normalizedCostCenterId } : {}),
         ...(normalizedBranchId ? { branch_id: normalizedBranchId } : {}),
      }),
      [normalizedCostCenterId, normalizedBranchId],
   );

   const [error, setError] = useState("");
   const [pageNumber, setPageNumber] = useState(1);
   const [categoryId, setCategoryId] = useState("");
   const [productName, setProductName] = useState("");
   const [productCode, setProductCode] = useState("");

   const [draftSelectedIds, setDraftSelectedIds] = useState<string[]>(selectedIds);
   const [draftSelectedMap, setDraftSelectedMap] = useState<
      Map<string, SelectableCatalogProduct>
   >(() => new Map());

   const [filters, setFilters] = useState<GetProductRequest>(() =>
      buildProductListFilters(
         companyId,
         moduleCode,
         productUsageType,
         scopeOverrides,
      ),
   );

   const wasOpenRef = useRef(false);

   useEffect(() => {
      const justOpened = isOpen && !wasOpenRef.current;
      wasOpenRef.current = isOpen;

      if (!justOpened) return;

      setError("");
      setPageNumber(1);
      setCategoryId("");
      setProductName("");
      setProductCode("");
      setDraftSelectedIds(selectedIds);
      setFilters(
         buildProductListFilters(
            companyId,
            moduleCode,
            productUsageType,
            scopeOverrides,
         ),
      );
   }, [
      isOpen,
      selectedIds,
      companyId,
      moduleCode,
      productUsageType,
      scopeOverrides,
   ]);

   const { GetProductCategories, GetProducts } = useProduct({
      getProductPayload: isOpen
         ? {
              ...filters,
              company_id: companyId,
              module_code: moduleCode,
              page_number: pageNumber,
              page_size: SELECT_PRODUCT_PAGE_SIZE,
           }
         : undefined,
      getProductCategoryPayload: isOpen
         ? {
              company_id: companyId,
              module_code: moduleCode,
              ...(effectiveCategoryType
                 ? { category_type: effectiveCategoryType }
                 : {}),
           }
         : undefined,
   });

   const excludeSet = useMemo(
      () => new Set(excludeProductIds),
      [excludeProductIds],
   );

   const registeredProducts = useMemo(() => {
      const items = normalizeProducts(GetProducts.data?.data);
      if (excludeSet.size === 0) return items;
      return items.filter((item) => !excludeSet.has(item.product_id));
   }, [GetProducts.data?.data, excludeSet]);

   useEffect(() => {
      if (!isOpen || registeredProducts.length === 0) return;

      setDraftSelectedMap((prev) => {
         const next = new Map(prev);
         for (const product of registeredProducts) {
            if (draftSelectedIds.includes(product.product_id)) {
               next.set(product.product_id, product);
            }
         }
         return next;
      });
   }, [isOpen, registeredProducts, draftSelectedIds]);

   const productCategories = useMemo(() => {
      const categories = (GetProductCategories.data ?? []) as GetProductCategoryResponse[];
      if (!Array.isArray(categories)) return [];
      return [
         { label: "Todas las categorías", value: "" },
         ...categories.map((item) => ({
            value: item.category_id,
            label: item.name,
         })),
      ];
   }, [GetProductCategories.data]);

   const totalRecords = GetProducts.data?.total ?? 0;
   const isLoadingProducts = GetProducts.isPending || GetProducts.isFetching;
   const isLoadingCategories =
      GetProductCategories.isPending || GetProductCategories.isFetching;

   const selectedIdSet = useMemo(
      () => new Set(draftSelectedIds),
      [draftSelectedIds],
   );

   const handleSelectSingle = useCallback((product: SelectableCatalogProduct) => {
      setError("");
      setDraftSelectedIds([product.product_id]);
      setDraftSelectedMap(new Map([[product.product_id, product]]));
   }, []);

   const handleToggleMultiple = useCallback((product: SelectableCatalogProduct) => {
      setError("");
      setDraftSelectedIds((prev) => {
         const exists = prev.includes(product.product_id);
         return exists
            ? prev.filter((id) => id !== product.product_id)
            : [...prev, product.product_id];
      });
      setDraftSelectedMap((prev) => {
         const next = new Map(prev);
         if (next.has(product.product_id)) {
            next.delete(product.product_id);
         } else {
            next.set(product.product_id, product);
         }
         return next;
      });
   }, []);

   const handleRowClick = useCallback(
      (row: SelectableCatalogProduct) => {
         if (selectionType === "single") {
            handleSelectSingle(row);
         } else {
            handleToggleMultiple(row);
         }
      },
      [selectionType, handleSelectSingle, handleToggleMultiple],
   );

   const handleApplyFilters = (event?: FormEvent) => {
      event?.preventDefault();
      setPageNumber(1);
      setFilters(
         buildProductListFilters(companyId, moduleCode, productUsageType, {
            ...scopeOverrides,
            category_product_id: categoryId || "",
            ...(productName.trim() ? { product_name: productName.trim() } : {}),
            ...(productCode.trim() ? { code: productCode.trim() } : {}),
         }),
      );
   };

   const handleClearFilters = useCallback(() => {
      setCategoryId("");
      setProductName("");
      setProductCode("");
      setPageNumber(1);
      setFilters(
         buildProductListFilters(
            companyId,
            moduleCode,
            productUsageType,
            scopeOverrides,
         ),
      );
   }, [companyId, moduleCode, productUsageType, scopeOverrides]);

   const handleClearSelection = () => {
      setDraftSelectedIds([]);
      setDraftSelectedMap(new Map());
   };

   const selectedCount = draftSelectedIds.length;
   const isConfirmDisabled =
      isLoadingProducts || (!allowEmptyConfirm && selectedCount === 0);

   const handleConfirm = useCallback(() => {
      if (isConfirmDisabled) {
         if (!allowEmptyConfirm && selectedCount === 0) {
            setError("Seleccione al menos un producto.");
         }
         return;
      }

      const selectedItems = draftSelectedIds
         .map(
            (id) =>
               draftSelectedMap.get(id) ??
               registeredProducts.find((item) => item.product_id === id),
         )
         .filter((item): item is SelectableCatalogProduct => Boolean(item));

      onSelect(selectedItems);
      onClose();
   }, [
      isConfirmDisabled,
      allowEmptyConfirm,
      selectedCount,
      draftSelectedIds,
      draftSelectedMap,
      registeredProducts,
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
         buildProductColumns({
            selectionType,
            selectedIds: selectedIdSet,
            onSelectSingle: handleSelectSingle,
            onToggleMultiple: handleToggleMultiple,
         }),
      [selectionType, selectedIdSet, handleSelectSingle, handleToggleMultiple],
   );

   const modalTitle = title ?? getDefaultProductModalTitle(productUsageType);

   return (
      <Modal
         isOpen={isOpen}
         onClose={onClose}
         size="5xl"
         title={modalTitle}
         description={
            description ??
            (selectionType === "multiple"
               ? "Busca y selecciona uno o varios productos disponibles."
               : "Busca y selecciona un producto disponible.")
         }
         panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
         contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
         <div className="-mx-6 mb-4 shrink-0 border-t border-slate-200 dark:border-neutral-600" />

         <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden">
            {error ? (
               <p className="m-0 shrink-0 text-sm text-red-500 dark:text-red-400">
                  {error}
               </p>
            ) : null}

            {/* Filtros fijos en la parte superior */}
            <form
               onSubmit={handleApplyFilters}
               className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.2fr)_auto_auto] sm:items-end"
            >
               <InputText
                  label="Nombre del producto"
                  placeholder="Ej. Filtro, Aceite..."
                  icon={<Search size={16} />}
                  value={productName}
                  onChange={(event) => setProductName(event.target.value)}
                  labelClassName={labelClassName}
                  className={inputClassName}
               />

               <InputText
                  label="Código"
                  placeholder="Ej. ALP-01-001"
                  value={productCode}
                  onChange={(event) => setProductCode(event.target.value)}
                  labelClassName={labelClassName}
                  className={inputClassName}
               />

               <Dropdown
                  label="Categoría"
                  placeholder="Todas las categorías"
                  isLoading={isLoadingCategories}
                  value={categoryId}
                  options={productCategories}
                  onChange={(value) => setCategoryId(String(value ?? ""))}
                  appearance="dark"
                  labelClassName={labelClassName}
                  className={inputClassName}
               />

               <Button
                  type="submit"
                  size="medium"
                  label="Buscar"
                  className={`${primaryButtonClassName} h-12! w-full! sm:w-auto!`}
               />

               <Button
                  type="button"
                  size="medium"
                  icon={<FilterX size={15} />}
                  label="Limpiar (Ctrl+C)"
                  onClick={handleClearFilters}
                  className={`${secondaryButtonClassName} h-12! w-full! sm:w-auto!`}
               />
            </form>

            {/* Cuerpo con ScrollArea reutilizable del Design System */}
            <ScrollArea contentClassName="pb-2">
               <DataTable
                  isLoading={isLoadingProducts}
                  loadingTitle="Cargando productos..."
                  title={tableTitle}
                  data={registeredProducts}
                  columns={columns}
                  enableRowHover
                  enableSelectBorder={selectionType === "single"}
                  selectedRowKey={
                     selectionType === "single" ? (draftSelectedIds[0] ?? null) : null
                  }
                  getRowKey={(row) => row.product_id}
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
                        pageSize={SELECT_PRODUCT_PAGE_SIZE}
                        totalRecords={totalRecords}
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
}
