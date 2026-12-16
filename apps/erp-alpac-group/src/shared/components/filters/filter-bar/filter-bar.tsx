import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button, Modal, SectionHeader } from "@alpac/design-system";
import { FilterActions } from "@app/shared/components/filters/filter-actions/filter-actions";
import type { FilterBarProps } from "./filter-bar.types";

const DEFAULT_MAX_INLINE_FILTERS = 4;

export function FilterBar({
   items,
   onSubmit,
   onClear,
   onClearAdvanced,
   error,
   headerTitle,
   headerSubtitle,
   modalTitle = "Más filtros",
   modalDescription = "Ajusta criterios adicionales para refinar los resultados.",
   applyLabel = "Filtrar",
   clearLabel = "Limpiar",
   enableShortcuts = true,
   shortcutsDisabled = false,
   maxInlineFilters = DEFAULT_MAX_INLINE_FILTERS,
}: FilterBarProps) {
   const [isModalOpen, setIsModalOpen] = useState(false);

   const inlineItems = items.slice(0, maxInlineFilters);
   const advancedItems = items.slice(maxInlineFilters);
   const hasAdvancedFilters = advancedItems.length > 0;

   const activeAdvancedItems = advancedItems.filter((item) =>
      Boolean(item.activeLabel),
   );
   const activeAdvancedCount = activeAdvancedItems.length;

   const handleApplyFromModal = () => {
      const result = onSubmit();
      if (result !== false) {
         setIsModalOpen(false);
      }
   };

   const handleClearAdvanced = () => {
      onClearAdvanced?.();
   };

   const moreFiltersButton = hasAdvancedFilters ? (
      <button
         type="button"
         onClick={() => setIsModalOpen(true)}
         className="inline-flex shrink-0 items-center gap-2 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-alpac-primary-500 hover:text-alpac-primary-600 dark:border-neutral-600 dark:bg-neutral-800 dark:text-slate-200 dark:hover:border-alpac-primary-400 dark:hover:text-alpac-primary-300 cursor-pointer"
      >
         <SlidersHorizontal size={14} />
         <span>Más filtros</span>
         {activeAdvancedCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-alpac-primary-500 px-1.5 text-[11px] font-bold text-white dark:bg-alpac-primary-600">
               {activeAdvancedCount}
            </span>
         )}
      </button>
   ) : null;

   return (
      <div className="flex flex-col gap-4">
         {headerTitle && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
               <SectionHeader title={headerTitle} subtitle={headerSubtitle} />
               {moreFiltersButton}
            </div>
         )}

         <form
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 items-end"
            onSubmit={onSubmit}
         >
            {inlineItems.map((item) => (
               <div key={item.id} className="flex flex-col min-w-0">
                  {item.content}
               </div>
            ))}

            <FilterActions
               onClear={onClear}
               applyLabel={applyLabel}
               clearLabel={clearLabel}
               enableShortcuts={enableShortcuts}
               shortcutsDisabled={shortcutsDisabled || isModalOpen}
            />
         </form>

         {hasAdvancedFilters && (!headerTitle || activeAdvancedCount > 0) && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200/80 pt-3 dark:border-neutral-700/80">
               <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                  {activeAdvancedCount > 0 ? (
                     <>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                           Filtros activos:
                        </span>
                        {activeAdvancedItems.map((item) => (
                           <span
                              key={item.id}
                              className="inline-flex items-center gap-1.5 rounded-full border border-alpac-primary-500/30 bg-alpac-primary-500/10 px-2.5 py-1 text-xs font-medium text-alpac-primary-700 dark:border-alpac-primary-400/30 dark:bg-alpac-primary-500/20 dark:text-alpac-primary-300"
                           >
                              <span className="max-w-56 truncate">
                                 {item.activeLabel}
                              </span>
                              {item.onClear && (
                                 <button
                                    type="button"
                                    onClick={item.onClear}
                                    aria-label={`Quitar filtro ${item.activeLabel}`}
                                    className="inline-flex h-4 w-4 items-center justify-center rounded-full text-alpac-primary-600 transition-colors hover:bg-alpac-primary-500/20 hover:text-alpac-primary-800 dark:text-alpac-primary-300 dark:hover:bg-alpac-primary-400/25 cursor-pointer"
                                 >
                                    <X size={11} />
                                 </button>
                              )}
                           </span>
                        ))}
                     </>
                  ) : (
                     <span className="text-xs text-slate-500 dark:text-slate-400">
                        {advancedItems.length === 1
                           ? "1 filtro adicional disponible"
                           : `${advancedItems.length} filtros adicionales disponibles`}
                     </span>
                  )}
               </div>

               {!headerTitle && moreFiltersButton}
            </div>
         )}

         {error && !isModalOpen && (
            <p
               className="text-[13px] font-medium text-red-500 dark:text-red-400"
               role="alert"
            >
               {error}
            </p>
         )}

         {hasAdvancedFilters && (
            <Modal
               isOpen={isModalOpen}
               onClose={() => setIsModalOpen(false)}
               title={modalTitle}
               description={modalDescription}
               variant="default"
               size="2xl"
            >
               <div className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                     {advancedItems.map((item) => (
                        <div key={item.id} className="flex flex-col min-w-0">
                           {item.content}
                        </div>
                     ))}
                  </div>

                  {error && (
                     <p
                        className="text-[13px] font-medium text-red-500 dark:text-red-400"
                        role="alert"
                     >
                        {error}
                     </p>
                  )}

                  <div className="border-t border-slate-200 dark:border-neutral-700 -mx-6 pt-4 px-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                     <div>
                        {onClearAdvanced && activeAdvancedCount > 0 && (
                           <button
                              type="button"
                              onClick={handleClearAdvanced}
                              className="text-xs font-medium text-slate-500 underline-offset-4 hover:text-slate-800 hover:underline dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                           >
                              Limpiar filtros adicionales
                           </button>
                        )}
                     </div>

                     <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:gap-3">
                        <Button
                           type="button"
                           size="giant"
                           label="Cancelar"
                           onClick={() => setIsModalOpen(false)}
                           className="w-full! sm:w-auto! min-w-28 text-[14px]! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600! hover:bg-slate-50! dark:hover:bg-slate-700/30!"
                        />
                        <Button
                           type="button"
                           size="giant"
                           label="Aplicar filtros"
                           onClick={handleApplyFromModal}
                           className="w-full! sm:w-auto! min-w-36 text-[14px]! rounded-md! bg-alpac-primary-500! dark:bg-alpac-primary-700! text-white!"
                        />
                     </div>
                  </div>
               </div>
            </Modal>
         )}
      </div>
   );
}
