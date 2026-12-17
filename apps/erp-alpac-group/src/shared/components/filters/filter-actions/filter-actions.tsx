import { useEffect, useRef } from "react";
import { Button } from "@alpac/design-system";
import type { FilterActionsProps } from "@app/shared/components/filters/filter-actions/filter-actions.types";

export function FilterActions({
   onClear,
   onApply,
   applyLabel = "Filtrar",
   clearLabel = "Limpiar",
   enableShortcuts = true,
   shortcutsDisabled = false,
}: FilterActionsProps) {
   const applyContainerRef = useRef<HTMLDivElement | null>(null);

   useEffect(() => {
      if (!enableShortcuts || shortcutsDisabled) return;

      const handleKeyDown = (event: KeyboardEvent) => {
         if (event.altKey || event.shiftKey) return;
         if (!event.ctrlKey && !event.metaKey) return;

         if (event.key === "Enter") {
            event.preventDefault();
            if (onApply) {
               onApply();
               return;
            }
            const form = applyContainerRef.current?.closest("form");
            if (form) {
               form.requestSubmit();
            }
            return;
         }

         if (event.key.toLowerCase() === "c") {
            const activeElement = document.activeElement;
            const hasInputSelection =
               (activeElement instanceof HTMLInputElement ||
                  activeElement instanceof HTMLTextAreaElement) &&
               activeElement.selectionStart !== null &&
               activeElement.selectionEnd !== null &&
               activeElement.selectionStart !== activeElement.selectionEnd;
            const hasWindowSelection = Boolean(window.getSelection()?.toString());

            if (hasInputSelection || hasWindowSelection) return;

            event.preventDefault();
            onClear();
         }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
   }, [enableShortcuts, onApply, onClear, shortcutsDisabled]);

   const resolvedApplyLabel = enableShortcuts
      ? `${applyLabel} · Ctrl+Enter`
      : applyLabel;
   const resolvedClearLabel = enableShortcuts
      ? `${clearLabel} · Ctrl+C`
      : clearLabel;

   return (
      <>
         <div ref={applyContainerRef} className="flex flex-col min-w-0 w-full sm:w-auto">
            <Button
               type="submit"
               size="giant"
               className="w-full! sm:w-auto! px-4! text-[14px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
               label={resolvedApplyLabel}
            />
         </div>

         <div className="flex flex-col min-w-0 w-full sm:w-auto">
            <Button
               type="button"
               size="giant"
               className="w-full! sm:w-auto! px-4! text-[14px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700!"
               label={resolvedClearLabel}
               onClick={onClear}
            />
         </div>
      </>
   );
}
