import { useState } from "react";
import { Modal, ScrollArea } from "@alpac/design-system";
import dayjs from "dayjs";

import { warehouseHttpHandler } from "@app/core/adapters";
import { RoleEnum } from "@app/core/enums/role.enum";
import { Loader } from "@app/shared/components/loaders/loader";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { InventoryReportsServices } from "@app/modules/Inventory/infrastructure/services/inventory-reports-services";
import type { KardexReportType } from "@app/modules/Inventory/application/interfaces/services/IInventoryReportsServices";
import {
   KardexReportFilters,
   type KardexReportFiltersValues,
} from "./kardex-report-filters";

const inventoryReportsServices = new InventoryReportsServices(
   warehouseHttpHandler,
);

const EXCEL_MIME_TYPE =
   "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

const formatFilterDate = (
   value: KardexReportFiltersValues["from"],
): string | undefined => {
   if (!value) return undefined;
   const raw = typeof value === "object" && "$d" in value ? value.$d : value;
   return dayjs(raw as dayjs.ConfigType).format("YYYY-MM-DD");
};

const getInitialFilters = (
   branchId?: string,
   isAdministrator?: boolean,
): KardexReportFiltersValues => ({
   from: null,
   to: null,
   branch_id: isAdministrator ? branchId : undefined,
   cost_center_id: undefined,
   category_id: undefined,
   product_stock_ids: [],
   format: "excel",
});

const extractBlobErrorMessage = async (error: unknown): Promise<string> => {
   const fallback = "Error al generar el reporte Kardex.";
   if (!error || typeof error !== "object") return fallback;

   const maybeResponse = (
      error as { response?: { data?: unknown } }
   ).response;
   const data = maybeResponse?.data;

   if (data instanceof Blob) {
      try {
         const text = await data.text();
         const parsed = JSON.parse(text) as {
            description?: string;
            message?: string;
         };
         return parsed.description || parsed.message || fallback;
      } catch {
         return fallback;
      }
   }

   return fallback;
};

export const KardexReportModal = function ({
   isOpen,
   onClose,
}: {
   isOpen: boolean;
   onClose: () => void;
}) {
   const { companyId, moduleCode, branchId, role } = useUserStore();
   const isAdministrator = role === RoleEnum.ADMINISTRATOR;
   const canFilterByCostCenter =
      isAdministrator || role === RoleEnum.MANAGER;
   const { AlertComponent, handleRequestError, handleRequestSuccess } =
      useAlertState();

   const [filters, setFilters] = useState<KardexReportFiltersValues>(() =>
      getInitialFilters(branchId, isAdministrator),
   );
   const [isGenerating, setIsGenerating] = useState(false);

   const handleGenerate = async (values: KardexReportFiltersValues) => {
      setFilters(values);
      setIsGenerating(true);
      const isPdf = values.format === "pdf";

      try {
         const fromFormatted = formatFilterDate(values.from);
         const toFormatted = formatFilterDate(values.to);

         const payload: KardexReportType = {
            company_id: companyId,
            module_code: moduleCode,
            from: fromFormatted,
            to: toFormatted,
            branch_id: isAdministrator
               ? values.branch_id || undefined
               : undefined,
            cost_center_id: canFilterByCostCenter
               ? values.cost_center_id || undefined
               : undefined,
            product_stock_ids: values.product_stock_ids,
            format: isPdf ? "pdf" : "excel",
         };

         const blob = await inventoryReportsServices.GetKardexReport(payload);
         const fileBlob = new Blob([blob], {
            type: isPdf ? "application/pdf" : EXCEL_MIME_TYPE,
         });
         const url = URL.createObjectURL(fileBlob);

         if (isPdf) {
            window.open(url, "_blank");
            setTimeout(() => URL.revokeObjectURL(url), 60_000);
         } else {
            const link = document.createElement("a");
            link.href = url;
            link.download = `Kardex-${(fromFormatted ?? "").replace(/-/g, "")}-${(toFormatted ?? "").replace(/-/g, "")}.xlsx`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(url), 60_000);
         }

         handleRequestSuccess(
            isPdf
               ? "Reporte Kardex en PDF generado correctamente."
               : "Reporte Kardex en Excel descargado correctamente.",
         );
         onClose();
      } catch (error) {
         const message = await extractBlobErrorMessage(error);
         handleRequestError(message);
      } finally {
         setIsGenerating(false);
      }
   };

   return (
      <Modal
         isOpen={isOpen}
         onClose={onClose}
         title="Reporte Kardex"
         description="Selecciona el periodo, los productos de inventario y el formato (Excel o PDF) para generar el Kardex valorizado."
         size="3xl"
         variant="default"
         panelClassName="flex max-h-[calc(100dvh-2rem)] min-w-0 flex-col overflow-hidden rounded-xl sm:!rounded-2xl !p-4 sm:!p-6 [&>div:first-of-type]:shrink-0"
         contentClassName="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
         <ScrollArea
            className="min-h-0 flex-1"
            contentClassName="max-h-[calc(100dvh-10rem)] pb-2"
         >
            {isGenerating && <Loader title="Generando Kardex..." />}

            <KardexReportFilters
               filters={filters}
               onApply={handleGenerate}
               onClear={() =>
                  setFilters(getInitialFilters(branchId, isAdministrator))
               }
            />

            {AlertComponent}
         </ScrollArea>
      </Modal>
   );
};
