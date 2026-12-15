import { useState } from "react";
import { Modal } from "@alpac/design-system";
import { Loader } from "@app/shared/components/loaders/loader";
import dayjs from "dayjs";

import { useUserStore } from "@app/shared/stores/useUserStore";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useAlertState } from "@app/shared/hooks/useAlertState";

import type { EquipmentReportType } from "@app/modules/Inventory/application/interfaces/services/IInventoryReportsServices";

import { EquipmentReportFilters } from "@app/modules/Inventory/ui/pages/reports/shared/equipment/equipment-report-filters";
import type { EquipmentReportFiltersValues } from "@app/modules/Inventory/ui/pages/reports/shared/equipment/equipment-report.types";
import { openEquipmentReportPdf } from "@app/modules/Inventory/ui/pages/reports/shared/equipment/open-equipment-report-pdf";

const toApiDate = (value: EquipmentReportFiltersValues["from"]): string | undefined => {
   if (!value) return undefined;
   return dayjs(value.$d ?? value).format("YYYY-MM-DD");
};

export type EquipmentReportModalProps<TReport> = {
   isOpen: boolean;
   onClose: () => void;
   title: string;
   description: string;
   loadingTitle: string;
   errorMessage: string;
   requireCategory?: boolean;
   fetchReport: (payload: EquipmentReportType) => Promise<TReport>;
   generatePdf: (params: { report: TReport; logoUrl?: string | null }) => Promise<Blob>;
   exportExcel: (report: TReport, logoUrl?: string | null) => Promise<void>;
};

export function EquipmentReportModal<TReport>({
   isOpen,
   onClose,
   title,
   description,
   loadingTitle,
   errorMessage,
   requireCategory,
   fetchReport,
   generatePdf,
   exportExcel,
}: EquipmentReportModalProps<TReport>) {
   const { companyId, moduleCode } = useUserStore();
   const { urlImage } = useCompanyStore();
   const { AlertComponent, handleRequestError, handleRequestSuccess } = useAlertState();

   const [filters, setFilters] = useState<EquipmentReportFiltersValues>({
      from: null,
      to: null,
      branch_id: "",
      category_ids: [],
      equipment_ids: [],
      product_ids: [],
      format: "pdf",
   });
   const [isGenerating, setIsGenerating] = useState(false);

   const handleGenerate = async (values: EquipmentReportFiltersValues) => {
      setFilters(values);
      setIsGenerating(true);

      try {
         const report = await fetchReport({
            company_id: companyId,
            module_code: moduleCode,
            from: toApiDate(values.from),
            to: toApiDate(values.to),
            branch_id: values.branch_id || undefined,
            category_ids: values.category_ids,
            equipment_ids: values.equipment_ids,
            product_ids: values.product_ids,
         });

         if (values.format === "excel") {
            await exportExcel(report, urlImage);
         } else {
            const blob = await generatePdf({
               report,
               logoUrl: urlImage,
            });

            openEquipmentReportPdf(blob);
         }

         handleRequestSuccess("Reporte generado correctamente.");
         onClose();
      } catch (error) {
         console.error("[EquipmentReportModal] Error generando reporte:", error);
         handleRequestError(errorMessage);
      } finally {
         setIsGenerating(false);
      }
   };

   return (
      <Modal
         isOpen={isOpen}
         onClose={onClose}
         title={title}
         description={description}
         size="3xl"
         panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden"
         contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
         <div className="-mx-6 mb-4 shrink-0 border-t border-slate-200 dark:border-neutral-600" />

         <div className="min-h-0 flex-1 overflow-y-auto">
            {isGenerating && <Loader title={loadingTitle} />}

            <EquipmentReportFilters
               filters={filters}
               onApply={handleGenerate}
               onClear={() =>
                  setFilters({
                     from: null,
                     to: null,
                     branch_id: "",
                     category_ids: [],
                     equipment_ids: [],
                     product_ids: [],
                     format: "pdf",
                  })
               }
               applyLabel="Exportar PDF"
               forceEnableApply
               requireCategory={requireCategory}
            />

            {AlertComponent}
         </div>
      </Modal>
   );
}
