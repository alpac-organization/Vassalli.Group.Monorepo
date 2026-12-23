import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { useEquipmentCatalog, useEquipmentTypes } from "@app/shared/hooks/useEquipmentCatalog";
import type { EquipmentDto } from "@app/shared/services/equipment";

import type { SelectEquipmentModalProps } from "./select-equipment-modal.types";
import {
   buildEquipmentColumns,
   filterEquipmentsLocally,
   SELECT_EQUIPMENT_PAGE_SIZE,
} from "./select-equipment-modal.utils";

const inputClassName =
   "w-full! rounded-md! text-[14px]! text-slate-900! dark:text-white! dark:bg-[#272b34]! dark:border-slate-600! dark:hover:border-neutral-500! dark:placeholder:text-slate-400!";
const labelClassName = "text-slate-700! dark:text-white!";
const primaryButtonClassName =
   "text-[15px]! rounded-md! px-6! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!";
const secondaryButtonClassName =
   "text-[15px]! rounded-md! px-6! text-white! bg-slate-500! hover:bg-slate-600! dark:bg-slate-700! dark:hover:bg-slate-600!";

const EMPTY_IDS: string[] = [];

export const SelectEquipmentModal = function ({
   isOpen = false,
   title = "Seleccionar equipo",
   description,
   tableTitle = "Equipos",
   confirmLabel = "Confirmar selección",
   selectionType = "multiple",
   selectedIds = EMPTY_IDS,
   branchId,
   excludeIds = EMPTY_IDS,
   onlyCombustible = false,
   onlyActive = true,
   allowEmptyConfirm = true,
   onClose = () => {},
   onSelect,
}: SelectEquipmentModalProps) {
   const { companyId, moduleCode } = useUserStore();

   const [pageNumber, setPageNumber] = useState(1);
   const [equipmentTypeId, setEquipmentTypeId] = useState("");
   const [searchTerm, setSearchTerm] = useState("");
   const [draftSelectedMap, setDraftSelectedMap] = useState<Map<string, EquipmentDto>>(
      () => new Map(),
   );
   const [draftSelectedIds, setDraftSelectedIds] = useState<string[]>(selectedIds);

   const { equipmentTypes } = useEquipmentTypes(
      { company_id: companyId, module_code: moduleCode },
      { enabled: isOpen },
   );

   const equipmentTypeOptions = useMemo(
      () => [
         { label: "Todos los tipos", value: "" },
         ...equipmentTypes.map((type) => ({
            value: type.equipment_type_id,
            label: type.name,
         })),
      ],
      [equipmentTypes],
   );

   const useLocalPagination =
      onlyActive ||
      onlyCombustible ||
      Boolean(searchTerm.trim()) ||
      excludeIds.length > 0;

   const { equipments, totalRecords, isLoading } = useEquipmentCatalog(
      {
         company_id: companyId,
         module_code: moduleCode,
         page_number: useLocalPagination ? 1 : pageNumber,
         page_size: useLocalPagination ? 200 : SELECT_EQUIPMENT_PAGE_SIZE,
         equipment_type_id: equipmentTypeId || undefined,
         branch_id: branchId || undefined,
      },
      { enabled: isOpen },
   );

   const wasOpenRef = useRef(false);

   useEffect(() => {
      const justOpened = isOpen && !wasOpenRef.current;
      wasOpenRef.current = isOpen;

      if (!justOpened) return;
      setPageNumber(1);
      setEquipmentTypeId("");
      setSearchTerm("");
      setDraftSelectedIds(selectedIds);
   }, [isOpen, selectedIds]);

   useEffect(() => {
      if (!isOpen || equipments.length === 0) return;

      setDraftSelectedMap((prev) => {
         const next = new Map(prev);
         for (const eq of equipments) {
            if (draftSelectedIds.includes(eq.equipment_id)) {
               next.set(eq.equipment_id, eq);
            }
         }
         return next;
      });
   }, [isOpen, equipments, draftSelectedIds]);

   const excludeSet = useMemo(() => new Set(excludeIds), [excludeIds]);
   const selectedIdSet = useMemo(() => new Set(draftSelectedIds), [draftSelectedIds]);

   const filteredEquipments = useMemo(
      () =>
         filterEquipmentsLocally(
            equipments,
            searchTerm,
            excludeSet,
            onlyCombustible,
            onlyActive,
         ),
      [equipments, searchTerm, excludeSet, onlyCombustible, onlyActive],
   );

   const effectiveTotalRecords = useLocalPagination
      ? filteredEquipments.length
      : totalRecords;

   const visibleEquipments = useMemo(() => {
      if (!useLocalPagination) return filteredEquipments;
      const startIndex = (pageNumber - 1) * SELECT_EQUIPMENT_PAGE_SIZE;
      return filteredEquipments.slice(
         startIndex,
         startIndex + SELECT_EQUIPMENT_PAGE_SIZE,
      );
   }, [useLocalPagination, filteredEquipments, pageNumber]);

   const handleSelectSingle = useCallback((equipment: EquipmentDto) => {
      setDraftSelectedIds([equipment.equipment_id]);
      setDraftSelectedMap(new Map([[equipment.equipment_id, equipment]]));
   }, []);

   const handleToggleMultiple = useCallback((equipment: EquipmentDto) => {
      setDraftSelectedIds((prev) => {
         const exists = prev.includes(equipment.equipment_id);
         return exists
            ? prev.filter((id) => id !== equipment.equipment_id)
            : [...prev, equipment.equipment_id];
      });
      setDraftSelectedMap((prev) => {
         const next = new Map(prev);
         if (next.has(equipment.equipment_id)) {
            next.delete(equipment.equipment_id);
         } else {
            next.set(equipment.equipment_id, equipment);
         }
         return next;
      });
   }, []);

   const handleRowClick = useCallback(
      (row: EquipmentDto) => {
         if (selectionType === "single") {
            handleSelectSingle(row);
         } else {
            handleToggleMultiple(row);
         }
      },
      [selectionType, handleSelectSingle, handleToggleMultiple],
   );

   const handleClearFilters = useCallback(() => {
      setEquipmentTypeId("");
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

      const selectedItems: EquipmentDto[] = draftSelectedIds.map(
         (id) =>
            draftSelectedMap.get(id) ??
            equipments.find((eq) => eq.equipment_id === id) ?? {
               equipment_id: id,
               equipment_code: id,
               equipment_brand: "",
               equipment_model: "",
               status: "",
               equipment_type_id: "",
               equipment_type_code: "",
               equipment_type_name: "",
               fuel_types: [],
               branch_code: "",
            },
      );

      onSelect?.(selectedItems);
      onClose();
   }, [
      isConfirmDisabled,
      draftSelectedIds,
      draftSelectedMap,
      equipments,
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
         buildEquipmentColumns({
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
               ? "Busca y selecciona uno o varios equipos disponibles."
               : "Busca y selecciona un equipo disponible.")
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
            <div className="grid shrink-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_auto] sm:items-end">
               <InputText
                  label="Buscar equipo"
                  placeholder="Código, marca, modelo o sucursal..."
                  icon={<Search size={16} />}
                  value={searchTerm}
                  onChange={(event) => {
                     setSearchTerm(event.target.value);
                     setPageNumber(1);
                  }}
                  labelClassName={labelClassName}
                  className={inputClassName}
               />

               <Dropdown
                  label="Tipo de equipo"
                  placeholder="Todos los tipos"
                  value={equipmentTypeId}
                  options={equipmentTypeOptions}
                  onChange={(value) => {
                     setEquipmentTypeId(String(value ?? ""));
                     setPageNumber(1);
                  }}
                  appearance="dark"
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

            {/* Cuerpo con ScrollArea reutilizable del Design System */}
            <ScrollArea contentClassName="pb-2">
               <DataTable
                  isLoading={isLoading}
                  loadingTitle="Cargando equipos..."
                  title={tableTitle}
                  data={visibleEquipments}
                  columns={columns}
                  enableRowHover
                  enableSelectBorder={selectionType === "single"}
                  selectedRowKey={
                     selectionType === "single" ? (draftSelectedIds[0] ?? null) : null
                  }
                  getRowKey={(row) => row.equipment_id}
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
                        pageSize={SELECT_EQUIPMENT_PAGE_SIZE}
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
