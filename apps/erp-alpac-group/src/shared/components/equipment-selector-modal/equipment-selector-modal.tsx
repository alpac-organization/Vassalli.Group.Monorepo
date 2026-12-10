import { useEffect, useMemo, useState } from "react";
import { Button, InputText, Modal } from "@alpac/design-system";
import { Check, Search, Truck, X } from "lucide-react";

import { getEquipmentTypeLabel } from "@app/modules/warehouse/domain/enums/equipment.enum";
import { inputClassName } from "@app/modules/purchasing/ui/pages/supplier/utils/style";

import type { EquipmentSelectorModalProps } from "./equipment-selector-modal.types";

export const EquipmentSelectorModal = ({
   isOpen,
   onClose,
   equipments,
   isLoading = false,
   selectedIds,
   onConfirm,
   multiple = true,
   title = "Seleccionar equipo",
   description = "Busca y selecciona uno o varios equipos del catálogo.",
   confirmLabel = "Confirmar selección",
}: EquipmentSelectorModalProps) => {
   const [searchTerm, setSearchTerm] = useState("");
   const [draftIds, setDraftIds] = useState<string[]>(selectedIds);

   useEffect(() => {
      if (isOpen) {
         setDraftIds(selectedIds);
         setSearchTerm("");
      }
   }, [isOpen, selectedIds]);

   const filteredEquipments = useMemo(() => {
      const query = searchTerm.trim().toLowerCase();
      if (!query) return equipments;

      return equipments.filter((equipment) => {
         const typeLabel = getEquipmentTypeLabel(equipment.type).toLowerCase();
         return (
            equipment.equipment_code?.toLowerCase().includes(query) ||
            equipment.equipment_brand?.toLowerCase().includes(query) ||
            equipment.equipment_model?.toLowerCase().includes(query) ||
            equipment.branch_code?.toLowerCase().includes(query) ||
            typeLabel.includes(query)
         );
      });
   }, [equipments, searchTerm]);

   const selectedSet = useMemo(() => new Set(draftIds), [draftIds]);

   const handleToggle = (equipmentId: string) => {
      if (!multiple) {
         setDraftIds((prev) => (prev.includes(equipmentId) ? [] : [equipmentId]));
         return;
      }

      setDraftIds((prev) =>
         prev.includes(equipmentId)
            ? prev.filter((id) => id !== equipmentId)
            : [...prev, equipmentId],
      );
   };

   const handleSelectAllFiltered = () => {
      if (!multiple) return;
      const merged = new Set(draftIds);
      for (const eq of filteredEquipments) {
         merged.add(eq.equipment_id);
      }
      setDraftIds(Array.from(merged));
   };

   const handleClearSelection = () => {
      setDraftIds([]);
   };

   const handleConfirm = () => {
      const selectedItems = equipments.filter((eq) => selectedSet.has(eq.equipment_id));
      onConfirm(draftIds, selectedItems);
      onClose();
   };

   return (
      <Modal
         isOpen={isOpen}
         onClose={onClose}
         title={title}
         description={description}
         size="2xl"
         variant="form"
      >
         <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
               <div className="w-full sm:flex-1">
                  <InputText
                     type="text"
                     value={searchTerm}
                     onChange={(e) => setSearchTerm(e.target.value)}
                     placeholder="Buscar por código, marca, modelo, tipo o sucursal..."
                     icon={<Search size={16} />}
                     className={inputClassName}
                  />
               </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800/60">
               <span className="font-medium text-slate-600 dark:text-slate-300">
                  {draftIds.length === 0
                     ? "Ningún equipo seleccionado"
                     : `${draftIds.length} ${draftIds.length === 1 ? "equipo seleccionado" : "equipos seleccionados"}`}
                  {equipments.length > 0 && ` · ${filteredEquipments.length} de ${equipments.length} mostrados`}
               </span>

               <div className="flex items-center gap-3">
                  {multiple && filteredEquipments.length > 0 && (
                     <button
                        type="button"
                        onClick={handleSelectAllFiltered}
                        className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                     >
                        Seleccionar visibles
                     </button>
                  )}
                  {draftIds.length > 0 && (
                     <button
                        type="button"
                        onClick={handleClearSelection}
                        className="inline-flex items-center gap-1 font-medium text-rose-600 hover:underline dark:text-rose-400"
                     >
                        <X size={13} />
                        Limpiar
                     </button>
                  )}
               </div>
            </div>

            <div className="max-h-80 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700">
               {isLoading ? (
                  <div className="flex items-center justify-center py-12 text-sm text-slate-500 dark:text-slate-400">
                     Cargando catálogo de equipos...
                  </div>
               ) : filteredEquipments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-2 py-12 text-center text-slate-500 dark:text-slate-400">
                     <Truck size={28} className="opacity-40" />
                     <p className="text-sm font-medium">No se encontraron equipos</p>
                     {searchTerm && (
                        <p className="text-xs">Intenta con otro término de búsqueda.</p>
                     )}
                  </div>
               ) : (
                  <ul className="divide-y divide-slate-200 dark:divide-slate-700/80">
                     {filteredEquipments.map((equipment) => {
                        const isSelected = selectedSet.has(equipment.equipment_id);
                        const typeLabel = getEquipmentTypeLabel(equipment.type);

                        return (
                           <li key={equipment.equipment_id}>
                              <button
                                 type="button"
                                 onClick={() => handleToggle(equipment.equipment_id)}
                                 className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                                    isSelected
                                       ? "bg-blue-50/90 dark:bg-blue-950/40"
                                       : "bg-white hover:bg-slate-50 dark:bg-slate-900/40 dark:hover:bg-slate-800/70"
                                 }`}
                              >
                                 <div className="flex min-w-0 items-center gap-3">
                                    <span
                                       className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                                          isSelected
                                             ? "border-blue-600 bg-blue-600 text-white"
                                             : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800"
                                       }`}
                                    >
                                       {isSelected && <Check size={13} strokeWidth={3} />}
                                    </span>

                                    <div className="min-w-0">
                                       <div className="flex flex-wrap items-center gap-2">
                                          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                             {equipment.equipment_code || "Sin código"}
                                          </span>
                                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                             {typeLabel}
                                          </span>
                                          {equipment.branch_code && (
                                             <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                                                {equipment.branch_code}
                                             </span>
                                          )}
                                       </div>
                                       <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                          {[equipment.equipment_brand, equipment.equipment_model]
                                             .filter(Boolean)
                                             .join(" · ") || "Sin marca / modelo"}
                                       </p>
                                    </div>
                                 </div>
                              </button>
                           </li>
                        );
                     })}
                  </ul>
               )}
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-3 sm:flex-row sm:justify-end sm:gap-3 dark:border-slate-700">
               <Button
                  type="button"
                  size="medium"
                  label="Cancelar"
                  onClick={onClose}
                  className="w-full! rounded-md! bg-slate-500! text-white! hover:bg-slate-600! sm:w-auto! dark:bg-slate-700!"
               />
               <Button
                  type="button"
                  size="medium"
                  label={
                     draftIds.length > 0
                        ? `${confirmLabel} (${draftIds.length})`
                        : confirmLabel
                  }
                  onClick={handleConfirm}
                  className="w-full! rounded-md! bg-alpac-primary-500! text-white! sm:w-auto! dark:bg-alpac-primary-700!"
               />
            </div>
         </div>
      </Modal>
   );
};
