import { useEffect, useState } from "react";
import { FileDownIcon, FileSpreadsheet, Printer } from "lucide-react";
import { Button, Dropdown, Modal, SectionHeader } from "@alpac/design-system";

import {
   dropdownClassName,
   labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

export type PhysicalCountDocumentFormat = "pdf" | "excel";

const FORMAT_OPTIONS = [
   { value: "pdf", label: "Documento PDF" },
   { value: "excel", label: "Archivo Excel (.xlsx)" },
];

export interface PhysicalCountDocumentModalProps {
   isOpen: boolean;
   onClose: () => void;
   onGenerate: (format: PhysicalCountDocumentFormat) => Promise<void> | void;
   isGenerating?: boolean;
}

export const PhysicalCountDocumentModal = function ({
   isOpen,
   onClose,
   onGenerate,
   isGenerating = false,
}: PhysicalCountDocumentModalProps) {
   const [format, setFormat] = useState<PhysicalCountDocumentFormat | "">("");

   useEffect(() => {
      if (isOpen) {
         setFormat("");
      }
   }, [isOpen]);

   const handleSubmit = async (event: React.FormEvent) => {
      event.preventDefault();
      if (!format || isGenerating) return;
      await onGenerate(format);
      onClose();
   };

   return (
      <Modal
         isOpen={isOpen}
         onClose={() => !isGenerating && onClose()}
         variant="default"
         size="lg"
         panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
         contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
         <form
            onSubmit={(e) => void handleSubmit(e)}
            className="flex flex-col gap-5"
            noValidate
         >
            <div className="pr-10">
               <SectionHeader
                  title="Generar documento"
                  subtitle="Selecciona el formato en el que deseas descargar el levantamiento físico."
               />
            </div>

            <Dropdown
               label="Formato de salida"
               placeholder="Selecciona un formato"
               isRequired
               value={format}
               options={FORMAT_OPTIONS}
               onChange={(value) =>
                  setFormat(
                     value === "pdf" || value === "excel" ? value : "",
                  )
               }
               appearance="dark"
               disabled={isGenerating}
               className={dropdownClassName}
               labelClassName={labelClassName}
            />

            <div className="border-t border-slate-200 pt-4 dark:border-neutral-700 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
               <Button
                  type="button"
                  size="giant"
                  label="Cancelar"
                  onClick={onClose}
                  disabled={isGenerating}
                  className="w-full! sm:w-auto! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600! hover:bg-slate-50! dark:hover:bg-slate-700/30!"
               />
               <Button
                  type="submit"
                  size="giant"
                  icon={
                     format === "excel" ? (
                        <FileSpreadsheet size={16} />
                     ) : format === "pdf" ? (
                        <Printer size={16} />
                     ) : (
                        <FileDownIcon size={16} />
                     )
                  }
                  label={
                     format === "excel"
                        ? "Exportar Excel"
                        : format === "pdf"
                          ? "Generar PDF"
                          : "Generar documento"
                  }
                  isLoading={isGenerating}
                  disabled={!format || isGenerating}
                  className={
                     format === "excel"
                        ? "w-full! sm:w-auto! rounded-md! text-white! bg-emerald-600! hover:bg-emerald-700! dark:bg-emerald-700! dark:hover:bg-emerald-600!"
                        : "w-full! sm:w-auto! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                  }
               />
            </div>
         </form>
      </Modal>
   );
};
