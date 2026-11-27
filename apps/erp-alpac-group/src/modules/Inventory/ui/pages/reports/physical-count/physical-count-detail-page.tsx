import { useCallback, useEffect, useMemo, useState } from "react";
import { Printer, Save } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import {
   Badges,
   Breadcrumb,
   Button,
   DataTable,
   InputText,
   Pagination,
   SectionHeader,
   useTheme,
} from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { resolveEnumEntry } from "@app/shared/utils/enum.utils";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { InventoryReportsServices } from "@app/modules/Inventory/infrastructure/services/inventory-reports-services";
import { PhysicalCountStatus } from "@app/modules/Inventory/domain/enums/physical-count-status.enum";
import {
   downloadPhysicalCountPdf,
   getPhysicalCountPdfFileName,
} from "@app/modules/Inventory/ui/pages/reports/physical-count/download-physical-count-pdf";

import type { UpdatePhysicalCountLineItemType } from "@app/modules/Inventory/application/interfaces/services/IInventoryReportsServices";
import type { TableColumn } from "@alpac/design-system";
import type {
   PhysicalCountLine,
   PhysicalCountLinesPage,
} from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

const inventoryReportsServices = new InventoryReportsServices(warehouseHttpHandler);

const PAGE_SIZE = 30;
const MAX_OBSERVATIONS_LENGTH = 500;

type PhysicalCountLineDraft = {
   physical_stock: string;
   observations: string;
};

const getStatusEntry = (status: string | number | null | undefined) =>
   resolveEnumEntry(PhysicalCountStatus, status);

const formatDate = (value: string | null): string => {
   if (!value) return "—";

   const date = new Date(value);
   if (Number.isNaN(date.getTime())) return "—";

   return date.toLocaleString("es-NI", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
   });
};

const formatNumber = (value: number | null | undefined): string => {
   if (value == null) return "—";

   return new Intl.NumberFormat("es-NI", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
   }).format(value);
};

const GetPhysicalCountLinesColumnsToTable = function ({
   drafts,
   canEditLine,
   onPhysicalStockChange,
   onObservationsChange,
}: {
   drafts: Record<string, PhysicalCountLineDraft>;
   canEditLine: (item: PhysicalCountLine) => boolean;
   onPhysicalStockChange: (lineId: string, value: string) => void;
   onObservationsChange: (lineId: string, value: string) => void;
}): TableColumn<PhysicalCountLine>[] {
   const getDraft = (item: PhysicalCountLine): PhysicalCountLineDraft =>
      drafts[item.physical_count_line_id] ?? {
         physical_stock: item.physical_stock == null ? "" : String(item.physical_stock),
         observations: item.observations ?? "",
      };

   return [
      {
         key: "product_code",
         label: "Código",
         render(item) {
            return <span>{item.product_code || "—"}</span>;
         },
      },
      {
         key: "product_name",
         label: "Producto",
         render(item) {
            return <span>{item.product_name || "—"}</span>;
         },
      },
      {
         key: "system_stock",
         label: "Stock sistema",
         render(item) {
            return <span>{formatNumber(item.system_stock)}</span>;
         },
      },
      {
         key: "physical_stock",
         label: "Stock físico",
         render(item) {
            if (!canEditLine(item)) return <span>{formatNumber(item.physical_stock)}</span>;

            const draft = getDraft(item);

            return (
               <InputText
                  type="number"
                  step="0.01"
                  min="0"
                  value={draft.physical_stock}
                  className="w-30! bg-transparent!"
                  onChange={(event) =>
                     onPhysicalStockChange(item.physical_count_line_id, event.target.value)
                  }
               />
            );
         },
      },
      {
         key: "difference",
         label: "Diferencia",
         render(item) {
            if (!canEditLine(item)) return <span>{formatNumber(item.difference)}</span>;

            const draft = getDraft(item);
            const value = draft.physical_stock.trim();

            if (value === "") return <span>—</span>;

            const physicalStock = Number(value);
            if (!Number.isFinite(physicalStock) || physicalStock < 0) {
               return <span>—</span>;
            }

            return <span>{formatNumber(physicalStock - item.system_stock)}</span>;
         },
      },
      {
         key: "observations",
         label: "Observaciones",
         render(item) {
            if (!canEditLine(item)) return <span>{item.observations || "—"}</span>;

            const draft = getDraft(item);

            return (
               <InputText
                  type="text"
                  value={draft.observations}
                  maxLength={MAX_OBSERVATIONS_LENGTH}
                  className="min-w-40! bg-transparent!"
                  placeholder="—"
                  onChange={(event) =>
                     onObservationsChange(item.physical_count_line_id, event.target.value)
                  }
               />
            );
         },
      },
   ];
};

const MetadataItem = function ({
   label,
   children,
}: {
   label: string;
   children: React.ReactNode;
}) {
   return (
      <div className="flex flex-col gap-1 min-w-0">
         <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {label}
         </span>
         <div className="text-sm text-slate-800 dark:text-slate-100">{children}</div>
      </div>
   );
};

export const PhysicalCountDetailPage = function () {
   const { physical_count_id } = useParams<{ physical_count_id: string }>();
   const navigate = useNavigate();
   const { baseUrl } = useBaseUrl();
   const { companyId, moduleCode, moduleBasePath } = useUserStore();
   const { urlImage, neutralUrlImage } = useCompanyStore();
   const { theme } = useTheme();
   const { AlertComponent, handleRequestError, handleRequestSuccess, handleRequestWarning } = useAlertState();

   const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;

   const [linesPage, setLinesPage] = useState<PhysicalCountLinesPage | null>(null);
   const [page, setPage] = useState(1);
   const [isLoading, setIsLoading] = useState(false);
   const [isSaving, setIsSaving] = useState(false);
   const [isPrinting, setIsPrinting] = useState(false);
   const [originalLines, setOriginalLines] = useState<Record<string, PhysicalCountLine>>({});
   const [lineDrafts, setLineDrafts] = useState<Record<string, PhysicalCountLineDraft>>({});

   const shortId = physical_count_id?.slice(0, 8).toUpperCase() || "—";

   const loadLines = useCallback(async () => {
      if (!companyId || !moduleCode || !physical_count_id) return;

      setIsLoading(true);
      try {
         const data = await inventoryReportsServices.GetPhysicalCountLines({
            company_id: companyId,
            module_code: moduleCode,
            physical_count_id,
            page_number: page,
            page_size: PAGE_SIZE,
         });

         setLinesPage(data);
         setOriginalLines((previous) => {
            const next = { ...previous };
            for (const line of data.data) {
               next[line.physical_count_line_id] = line;
            }
            return next;
         });
         setLineDrafts((previous) => {
            const next = { ...previous };
            for (const line of data.data) {
               if (next[line.physical_count_line_id]) continue;

               next[line.physical_count_line_id] = {
                  physical_stock: line.physical_stock == null ? "" : String(line.physical_stock),
                  observations: line.observations ?? "",
               };
            }
            return next;
         });
      } catch (error) {
         handleRequestError(error, "Error al cargar las líneas del levantamiento físico.");
      } finally {
         setIsLoading(false);
      }
   }, [companyId, moduleCode, physical_count_id, page, handleRequestError]);

   useEffect(() => {
      void loadLines();
   }, [loadLines]);

   const handlePageChange = useCallback((nextPage: number) => {
      setPage(nextPage);
   }, []);

   const physicalCount = linesPage?.physical_count;
   const statusEntry = physicalCount ? getStatusEntry(physicalCount.status) : undefined;

   const isOpen =
      statusEntry?.value === PhysicalCountStatus.Draft.value ||
      statusEntry?.value === PhysicalCountStatus.InProgress.value;

   const isCompleted = statusEntry?.value === PhysicalCountStatus.Completed.value;

   const canEditLine = useCallback(
      (item: PhysicalCountLine) => isOpen && item.physical_stock == null,
      [isOpen],
   );

   const handlePhysicalStockChange = useCallback((lineId: string, value: string) => {
      setLineDrafts((previous) => ({
         ...previous,
         [lineId]: {
            physical_stock: value,
            observations: previous[lineId]?.observations ?? "",
         },
      }));
   }, []);

   const handleObservationsChange = useCallback((lineId: string, value: string) => {
      setLineDrafts((previous) => ({
         ...previous,
         [lineId]: {
            physical_stock: previous[lineId]?.physical_stock ?? "",
            observations: value,
         },
      }));
   }, []);

   const { dirtyItems, hasInvalidStock } = useMemo(() => {
      const items: UpdatePhysicalCountLineItemType[] = [];
      let invalidStock = false;

      for (const [lineId, draft] of Object.entries(lineDrafts)) {
         const original = originalLines[lineId];
         if (!original || !canEditLine(original)) continue;

         const originalPhysicalStock =
            original.physical_stock == null ? "" : String(original.physical_stock);
         const originalObservations = original.observations ?? "";

         if (
            draft.physical_stock === originalPhysicalStock &&
            draft.observations === originalObservations
         ) {
            continue;
         }

         const stockValue = draft.physical_stock.trim();
         let physicalStock: number | null = null;

         if (stockValue !== "") {
            physicalStock = Number(stockValue);
            if (!Number.isFinite(physicalStock) || physicalStock < 0) {
               invalidStock = true;
               continue;
            }
         }

         items.push({
            physical_count_line_id: lineId,
            physical_stock: physicalStock,
            observations: draft.observations.trim() || null,
         });
      }

      return { dirtyItems: items, hasInvalidStock: invalidStock };
   }, [lineDrafts, originalLines, canEditLine]);

   const handleSave = useCallback(async () => {
      if (!companyId || !moduleCode || !physical_count_id || isSaving) return;
      if (dirtyItems.length === 0) return;

      if (hasInvalidStock) {
         handleRequestWarning("El stock físico debe ser un número mayor o igual a cero.");
         return;
      }

      setIsSaving(true);
      try {
         await inventoryReportsServices.UpdatePhysicalCountLines({
            company_id: companyId,
            module_code: moduleCode,
            physical_count_id,
            items: dirtyItems,
         });

         handleRequestSuccess("Líneas del levantamiento actualizadas correctamente.");
         setLineDrafts({});
         await loadLines();
      } catch (error) {
         handleRequestError(error, "Error al guardar las líneas del levantamiento.");
      } finally {
         setIsSaving(false);
      }
   }, [
      companyId,
      moduleCode,
      physical_count_id,
      isSaving,
      dirtyItems,
      hasInvalidStock,
      loadLines,
      handleRequestSuccess,
      handleRequestError,
      handleRequestWarning,
   ]);

   const handlePrint = useCallback(async () => {
      if (!companyId || !moduleCode || !physical_count_id || isPrinting) return;

      setIsPrinting(true);
      try {
         const blob = await inventoryReportsServices.GetPhysicalCountPdf({
            company_id: companyId,
            module_code: moduleCode,
            physical_count_id,
         });

         downloadPhysicalCountPdf(
            blob,
            getPhysicalCountPdfFileName(physicalCount?.created_at),
         );
      } catch (error) {
         handleRequestError(error, "Error al generar el reporte de levantamiento físico.");
      } finally {
         setIsPrinting(false);
      }
   }, [
      companyId,
      moduleCode,
      physical_count_id,
      physicalCount,
      isPrinting,
      handleRequestError,
   ]);

   const columns = GetPhysicalCountLinesColumnsToTable({
      drafts: lineDrafts,
      canEditLine,
      onPhysicalStockChange: handlePhysicalStockChange,
      onObservationsChange: handleObservationsChange,
   });

   return (
      <div className="flex flex-col gap-4">
         <div className="flex justify-start min-w-0 overflow-x-auto">
            <Breadcrumb
               items={[
                  {
                     label: "Dashboard",
                     url: `${baseUrl}/`,
                     onClick: (url) => navigate(url),
                  },
                  {
                     label: "Gestión de Reportes",
                     url: `${baseUrl}/${moduleBasePath}/reports-management`,
                     onClick: (url) => navigate(url),
                  },
                  {
                     label: "Levantamiento físico",
                     url: `${baseUrl}/${moduleBasePath}/reports-management/physical-count`,
                     onClick: (url) => navigate(url),
                  },
                  {
                     label: shortId,
                     url: `${baseUrl}/${moduleBasePath}/reports-management/physical-count/${physical_count_id ?? ""}`,
                  },
               ]}
            />
         </div>

         <div className="flex flex-row justify-between items-start sm:items-center gap-3 min-w-0">
            <div className="flex flex-col justify-center gap-1 sm:gap-2 min-w-0 flex-1">
               <SectionHeader
                  title="Detalle del levantamiento"
                  subtitle={`Líneas registradas en el levantamiento ${shortId}.`}
               />
            </div>

            <div className="flex shrink-0 flex-col items-end gap-3 sm:flex-row sm:items-center">
               {isOpen && (
                  <Button
                     icon={<Save size={15} />}
                     size="medium"
                     label="Guardar cambios"
                     onClick={() => void handleSave()}
                     isLoading={isSaving}
                     disabled={dirtyItems.length === 0 || isSaving}
                  />
               )}

               {isCompleted && (
                  <Button
                     icon={<Printer size={15} />}
                     size="medium"
                     label="Imprimir"
                     onClick={() => void handlePrint()}
                     isLoading={isPrinting}
                     disabled={isPrinting}
                  />
               )}

               {activeLogo && (
                  <img
                     className="h-10 sm:h-16 md:h-20 w-auto max-w-[35%] sm:max-w-none object-contain"
                     src={activeLogo}
                     alt="vassalli group"
                  />
               )}
            </div>
         </div>

         {physicalCount && (
            <div className="grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900 sm:grid-cols-3 lg:grid-cols-4">
               <MetadataItem label="Sucursal">
                  {physicalCount.branch_name || "—"}
               </MetadataItem>
               <MetadataItem label="Estado">
                  {statusEntry && (
                     <Badges
                        color="info"
                        className={statusEntry.colorBadge}
                        label={statusEntry.label}
                     />
                  )}
               </MetadataItem>
               <MetadataItem label="Creado por">
                  {physicalCount.created_by_name || "—"}
               </MetadataItem>
               <MetadataItem label="Fecha de creación">
                  {formatDate(physicalCount.created_at)}
               </MetadataItem>
               <MetadataItem label="Completado por">
                  {physicalCount.completed_by_name || "—"}
               </MetadataItem>
               <MetadataItem label="Fecha de finalización">
                  {formatDate(physicalCount.completed_at)}
               </MetadataItem>
               <MetadataItem label="Total de líneas">
                  {physicalCount.total_lines}
               </MetadataItem>
               <MetadataItem label="Líneas completadas">
                  {physicalCount.completed_lines}
               </MetadataItem>
               <MetadataItem label="Líneas pendientes">
                  {physicalCount.pending_lines}
               </MetadataItem>
               <MetadataItem label="Observaciones">
                  {physicalCount.notes || "—"}
               </MetadataItem>
            </div>
         )}

         <DataTable
            title="Líneas del levantamiento"
            data={linesPage?.data ?? []}
            columns={columns}
            isLoading={isLoading}
            loadingTitle="Cargando líneas del levantamiento..."
            pagination={
               <Pagination
                  pageSize={linesPage?.page_size ?? PAGE_SIZE}
                  totalRecords={linesPage?.total ?? 0}
                  currentPage={linesPage?.page_number ?? page}
                  onPageChange={handlePageChange}
               />
            }
         />

         {AlertComponent}
      </div>
   );
};
