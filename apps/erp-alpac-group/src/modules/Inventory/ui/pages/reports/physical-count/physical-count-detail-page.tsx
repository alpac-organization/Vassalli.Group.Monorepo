import { useCallback, useEffect, useMemo, useState } from "react";
import { m } from "framer-motion";
import {
   CheckCircle2Icon,
   ClipboardListIcon,
   ClockIcon,
   FileDownIcon,
   FileTextIcon,
   MapPinIcon,
   PackageIcon,
   PercentIcon,
   Save,
   UserCheckIcon,
   UserIcon,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import {
   Badges,
   Breadcrumb,
   Button,
   ContextMenu,
   DataTable,
   InputText,
   MetricCard,
   Pagination,
   SectionHeader,
} from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { resolveEnumEntry } from "@app/shared/utils/enum.utils";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { DetailField } from "@app/shared/components/detail-field/detail-field";
import { Loader } from "@app/shared/components/loaders/loader";
import { InventoryReportsServices } from "@app/modules/Inventory/infrastructure/services/inventory-reports-services";
import { PhysicalCountStatus } from "@app/modules/Inventory/domain/enums/physical-count-status.enum";
import { PhysicalCountType } from "@app/modules/Inventory/domain/enums/physical-count-type.enum";
import { InventoryAdjustmentStatus } from "@app/modules/Inventory/domain/enums/inventory-adjustment.enum";
import { PhysicalCountAdjustmentModal } from "@app/modules/Inventory/ui/pages/reports/physical-count/physical-count-adjustment-modal";
import {
   PhysicalCountDocumentModal,
   type PhysicalCountDocumentFormat,
} from "@app/modules/Inventory/ui/pages/reports/physical-count/physical-count-document-modal";
import {
   downloadPhysicalCountPdf,
   getPhysicalCountPdfFileName,
} from "@app/modules/Inventory/ui/pages/reports/physical-count/download-physical-count-pdf";
import { exportPhysicalCountReportExcel } from "@app/modules/Inventory/ui/pages/reports/physical-count/excel/physical-count-report.excel";

import type { UpdatePhysicalCountLineItemType } from "@app/modules/Inventory/application/interfaces/services/IInventoryReportsServices";
import type { ContextMenuItem, TableColumn } from "@alpac/design-system";
import type {
   PhysicalCountLine,
   PhysicalCountLinesPage,
} from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

const inventoryReportsServices = new InventoryReportsServices(warehouseHttpHandler);

const CONTEXT_MENU_BUTTON_CLASS =
   "rounded-md! w-10! bg-transparent! border dark:border-slate-600! dark:hover:border-neutral-600!";

const PAGE_SIZE = 30;
const MAX_OBSERVATIONS_LENGTH = 500;
const ICON_CLASS = "text-slate-500 dark:text-slate-300";

const inlineInputClassName =
   "rounded-md! text-sm! text-slate-900! dark:text-white! bg-white! dark:bg-[#1f232b]! border-slate-300! dark:border-slate-600! focus:border-alpac-primary-500! dark:placeholder:text-slate-500!";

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
      month: "short",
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

const renderDifferenceBadge = (diff: number | null | undefined) => {
   if (diff == null || !Number.isFinite(diff)) {
      return <span className="text-sm text-slate-400 dark:text-slate-500">—</span>;
   }

   const formatted = `${diff > 0 ? "+" : ""}${formatNumber(diff)}`;

   if (diff === 0) {
      return (
         <Badges
            color="info"
            className="bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800 tabular-nums whitespace-nowrap"
            label="0.00"
         />
      );
   }

   if (diff > 0) {
      return (
         <Badges
            color="info"
            className="bg-sky-100 text-sky-800 border border-sky-200 dark:bg-sky-900/30 dark:text-sky-300 dark:border-sky-800 tabular-nums whitespace-nowrap"
            label={formatted}
         />
      );
   }

   return (
      <Badges
         color="info"
         className="bg-red-100 text-red-800 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800 tabular-nums whitespace-nowrap"
         label={formatted}
      />
   );
};

const GetPhysicalCountLinesColumnsToTable = function ({
   drafts,
   canEditLine,
   onPhysicalStockChange,
   onObservationsChange,
   onRequestAdjustment,
}: {
   drafts: Record<string, PhysicalCountLineDraft>;
   canEditLine: (item: PhysicalCountLine) => boolean;
   onPhysicalStockChange: (lineId: string, value: string) => void;
   onObservationsChange: (lineId: string, value: string) => void;
   onRequestAdjustment: (item: PhysicalCountLine) => void;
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
            return item.product_code ? (
               <Badges
                  color="info"
                  className="bg-slate-100 text-slate-800 border border-slate-200 dark:bg-slate-800/80 dark:text-slate-200 dark:border-slate-700 font-mono text-xs whitespace-nowrap"
                  label={item.product_code.toUpperCase()}
               />
            ) : (
               <span className="text-sm text-slate-400 dark:text-slate-500">—</span>
            );
         },
      },
      {
         key: "product_name",
         label: "Producto",
         render(item) {
            return (
               <div className="flex flex-col gap-0.5 max-w-[18rem]">
                  <span className="whitespace-normal text-sm font-medium text-slate-800 [overflow-wrap:anywhere] dark:text-slate-100">
                     {item.product_name || "—"}
                  </span>
                  {item.counted_by_name ? (
                     <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Contado por {item.counted_by_name}
                        {item.counted_at ? ` · ${formatDate(item.counted_at)}` : ""}
                     </span>
                  ) : null}
               </div>
            );
         },
      },
      {
         key: "system_stock",
         label: "Stock sistema",
         render(item) {
            return (
               <span className="whitespace-nowrap text-sm font-medium tabular-nums text-slate-700 dark:text-slate-200">
                  {formatNumber(item.system_stock)}
               </span>
            );
         },
      },
      {
         key: "physical_stock",
         label: "Stock físico",
         render(item) {
            if (!canEditLine(item)) {
               return (
                  <span className="whitespace-nowrap text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                     {formatNumber(item.physical_stock)}
                  </span>
               );
            }

            const draft = getDraft(item);
            const trimmed = draft.physical_stock.trim();
            const isNegative =
               trimmed !== "" && (!Number.isFinite(Number(trimmed)) || Number(trimmed) < 0);

            return (
               <InputText
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={draft.physical_stock}
                  className={`w-32! ${inlineInputClassName} ${
                     isNegative ? "border-red-500! dark:border-red-400!" : ""
                  }`}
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
            if (!canEditLine(item)) {
               return renderDifferenceBadge(item.difference);
            }

            const draft = getDraft(item);
            const value = draft.physical_stock.trim();

            if (value === "") return renderDifferenceBadge(null);

            const physicalStock = Number(value);
            if (!Number.isFinite(physicalStock) || physicalStock < 0) {
               return renderDifferenceBadge(null);
            }

            return renderDifferenceBadge(physicalStock - item.system_stock);
         },
      },
      {
         key: "observations",
         label: "Observaciones",
         render(item) {
            if (!canEditLine(item)) {
               return item.observations ? (
                  <span className="block max-w-[16rem] whitespace-normal text-sm text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300">
                     {item.observations}
                  </span>
               ) : (
                  <span className="text-sm text-slate-400 dark:text-slate-500">—</span>
               );
            }

            const draft = getDraft(item);

            return (
               <InputText
                  type="text"
                  value={draft.observations}
                  maxLength={MAX_OBSERVATIONS_LENGTH}
                  className={`min-w-44! ${inlineInputClassName}`}
                  placeholder="Agregar nota..."
                  onChange={(event) =>
                     onObservationsChange(item.physical_count_line_id, event.target.value)
                  }
               />
            );
         },
      },
      {
         key: "adjustment",
         label: "Ajuste",
         render(item) {
            if (item.adjustment_status) {
               const statusMeta =
                  resolveEnumEntry(InventoryAdjustmentStatus, item.adjustment_status) ??
                  InventoryAdjustmentStatus.PendingReview;

               return (
                  <Badges
                     color="info"
                     className={`${statusMeta.colorBadge} whitespace-nowrap text-xs`}
                     label={statusMeta.label}
                  />
               );
            }

            const hasDifference =
               item.physical_stock != null &&
               item.difference != null &&
               item.difference !== 0;

            if (!hasDifference) {
               return <span className="text-sm text-slate-400 dark:text-slate-500">—</span>;
            }

            const menuItems: ContextMenuItem[] = [
               {
                  label:
                     (item.difference ?? 0) > 0
                        ? "Generar entrada por ajuste"
                        : "Solicitar ajuste",
                  onClick: () => onRequestAdjustment(item),
               },
            ];

            return (
               <ContextMenu
                  items={menuItems}
                  triggerClassName={CONTEXT_MENU_BUTTON_CLASS}
               />
            );
         },
      },
   ];
};

export const PhysicalCountDetailPage = function () {
   const { physical_count_id } = useParams<{ physical_count_id: string }>();
   const navigate = useNavigate();
   const { baseUrl } = useBaseUrl();
   const { companyId, moduleCode, moduleBasePath } = useUserStore();
   const { urlImage } = useCompanyStore();
   const { AlertComponent, handleRequestError, handleRequestSuccess, handleRequestWarning } = useAlertState();

   const [linesPage, setLinesPage] = useState<PhysicalCountLinesPage | null>(null);
   const [page, setPage] = useState(1);
   const [isLoading, setIsLoading] = useState(false);
   const [isSaving, setIsSaving] = useState(false);
   const [isPrinting, setIsPrinting] = useState(false);
   const [isExportingExcel, setIsExportingExcel] = useState(false);
   const [isDocumentModalOpen, setIsDocumentModalOpen] = useState(false);
   const [originalLines, setOriginalLines] = useState<Record<string, PhysicalCountLine>>({});
   const [lineDrafts, setLineDrafts] = useState<Record<string, PhysicalCountLineDraft>>({});
   const [lineForAdjustment, setLineForAdjustment] = useState<PhysicalCountLine | null>(null);

   const listPath = `${baseUrl}/${moduleBasePath}/reports-management/physical-count`;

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
   const countTypeLabel = (
      resolveEnumEntry(PhysicalCountType, physicalCount?.count_type) ??
      PhysicalCountType.Routine
   ).label;

   const isOpen =
      statusEntry?.value === PhysicalCountStatus.Draft.value ||
      statusEntry?.value === PhysicalCountStatus.InProgress.value;

   const isCompleted = statusEntry?.value === PhysicalCountStatus.Completed.value;

   const progressPercent = useMemo(() => {
      if (!physicalCount || physicalCount.total_lines <= 0) return 0;
      return Math.round((physicalCount.completed_lines / physicalCount.total_lines) * 100);
   }, [physicalCount]);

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

   const handleExportExcel = useCallback(async () => {
      if (!companyId || !moduleCode || !physical_count_id || isExportingExcel) return;

      setIsExportingExcel(true);
      try {
         await exportPhysicalCountReportExcel({
            service: inventoryReportsServices,
            company_id: companyId,
            module_code: moduleCode,
            physical_count_id,
            logoUrl: urlImage,
         });
      } catch (error) {
         handleRequestError(error, "Error al generar el reporte Excel de levantamiento físico.");
      } finally {
         setIsExportingExcel(false);
      }
   }, [companyId, moduleCode, physical_count_id, isExportingExcel, urlImage, handleRequestError]);

   const columns = useMemo(
      () =>
         GetPhysicalCountLinesColumnsToTable({
            drafts: lineDrafts,
            canEditLine,
            onPhysicalStockChange: handlePhysicalStockChange,
            onObservationsChange: handleObservationsChange,
            onRequestAdjustment: setLineForAdjustment,
         }),
      [canEditLine, handleObservationsChange, handlePhysicalStockChange, lineDrafts],
   );

   const unsavedCount = dirtyItems.length;

   return (
      <m.div
         initial={{ opacity: 0, y: 12 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.3 }}
         className="flex flex-col gap-5"
      >
         {isPrinting ? <Loader title="Generando reporte PDF..." /> : null}
         {isExportingExcel ? <Loader title="Generando reporte Excel..." /> : null}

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
                     url: listPath,
                     onClick: (url) => navigate(url),
                  },
                  {
                     label: countTypeLabel,
                     url: `${listPath}/${physical_count_id ?? ""}`,
                  },
               ]}
            />
         </div>

         <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SectionHeader
               title={
                  physicalCount
                     ? `Levantamiento físico · ${countTypeLabel}`
                     : "Levantamiento físico"
               }
               subtitle="Registra las existencias físicas contadas en bodega y verifica las diferencias contra sistema."
            />

            <div className="flex shrink-0 flex-wrap items-center gap-2">
               {isOpen && unsavedCount > 0 ? (
                  <Badges
                     color="info"
                     className="bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800 whitespace-nowrap"
                     label={`${unsavedCount} ${unsavedCount === 1 ? "cambio sin guardar" : "cambios sin guardar"}`}
                  />
               ) : null}

               {isOpen ? (
                  <Button
                     type="button"
                     icon={<Save size={17} />}
                     size="giant"
                     label="Guardar cambios"
                     onClick={() => void handleSave()}
                     isLoading={isSaving}
                     disabled={unsavedCount === 0 || isSaving}
                     className="rounded-md! px-5! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                  />
               ) : null}

               {isCompleted ? (
                  <Button
                     type="button"
                     icon={<FileDownIcon size={18} />}
                     size="giant"
                     label="Generar documento"
                     onClick={() => setIsDocumentModalOpen(true)}
                     isLoading={isPrinting || isExportingExcel}
                     disabled={isPrinting || isExportingExcel}
                     className="rounded-md! px-5! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                  />
               ) : null}
            </div>
         </div>

         {physicalCount ? (
            <>
               <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <MetricCard
                     title="Total de líneas"
                     value={String(physicalCount.total_lines)}
                     trend="Productos incluidos en el levantamiento"
                     icon={<PackageIcon size={24} />}
                     themeClass="bg-sky-500"
                  />
                  <MetricCard
                     title="Líneas completadas"
                     value={String(physicalCount.completed_lines)}
                     trend="Productos con conteo registrado"
                     icon={<CheckCircle2Icon size={24} />}
                     themeClass="bg-emerald-500"
                  />
                  <MetricCard
                     title="Líneas pendientes"
                     value={String(physicalCount.pending_lines)}
                     trend="Productos aún por contar"
                     icon={<ClockIcon size={24} />}
                     themeClass="bg-amber-500"
                  />
                  <MetricCard
                     title="Avance del conteo"
                     value={`${progressPercent}%`}
                     trend={`${physicalCount.completed_lines} de ${physicalCount.total_lines} líneas`}
                     icon={<PercentIcon size={24} />}
                     themeClass="bg-violet-500"
                  />
               </div>

               <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-neutral-700 dark:bg-[#272B34]">
                  <SectionHeader
                     title="Información general"
                     subtitle="Datos de sucursal, tipo de levantamiento, responsables y observaciones."
                  >
                     <div className="flex w-full flex-col gap-4">
                        <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                           <DetailField
                              compact
                              label="Sucursal"
                              value={physicalCount.branch_name || "—"}
                              icon={<MapPinIcon size={16} className={ICON_CLASS} aria-hidden />}
                           />
                           <DetailField
                              compact
                              label="Tipo de levantamiento"
                              value={
                                 (resolveEnumEntry(PhysicalCountType, physicalCount.count_type) ??
                                    PhysicalCountType.Routine).label
                              }
                              icon={<ClipboardListIcon size={16} className={ICON_CLASS} aria-hidden />}
                           />
                           <DetailField
                              compact
                              label="Creado por"
                              value={physicalCount.created_by_name || "—"}
                              description={formatDate(physicalCount.created_at)}
                              avatar={
                                 physicalCount.created_by_name
                                    ? { label: physicalCount.created_by_name }
                                    : undefined
                              }
                              icon={
                                 physicalCount.created_by_name ? undefined : (
                                    <UserIcon size={16} className={ICON_CLASS} aria-hidden />
                                 )
                              }
                           />
                           <DetailField
                              compact
                              label="Completado por"
                              value={physicalCount.completed_by_name || "Pendiente"}
                              description={
                                 physicalCount.completed_at
                                    ? formatDate(physicalCount.completed_at)
                                    : undefined
                              }
                              avatar={
                                 physicalCount.completed_by_name
                                    ? { label: physicalCount.completed_by_name }
                                    : undefined
                              }
                              icon={
                                 physicalCount.completed_by_name ? undefined : (
                                    <UserCheckIcon size={16} className={ICON_CLASS} aria-hidden />
                                 )
                              }
                           />
                        </div>

                        {physicalCount.notes ? (
                           <div className="border-t border-slate-200/80 pt-3 dark:border-neutral-700/80">
                              <DetailField
                                 compact
                                 label="Observaciones"
                                 value={physicalCount.notes}
                                 icon={<FileTextIcon size={16} className={ICON_CLASS} aria-hidden />}
                              />
                           </div>
                        ) : null}
                     </div>
                  </SectionHeader>
               </div>
            </>
         ) : null}

         <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-700 dark:bg-[#272B34]">
            <DataTable
               title="Líneas del levantamiento"
               data={linesPage?.data ?? []}
               columns={columns}
               isLoading={isLoading}
               loadingTitle="Cargando líneas del levantamiento..."
               toolbarEnd={
                  <div className="flex items-center gap-2">
                     {linesPage ? (
                        <Badges
                           color="info"
                           className="bg-slate-100 text-slate-700 border border-slate-200 dark:bg-neutral-800 dark:text-slate-300 dark:border-neutral-700 whitespace-nowrap"
                           label={`${linesPage.total} ${linesPage.total === 1 ? "producto" : "productos"}`}
                        />
                     ) : null}
                     {isOpen && unsavedCount > 0 ? (
                        <Button
                           type="button"
                           icon={<Save size={14} />}
                           size="small"
                           label={`Guardar (${unsavedCount})`}
                           onClick={() => void handleSave()}
                           isLoading={isSaving}
                           disabled={isSaving}
                           className="rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                        />
                     ) : null}
                  </div>
               }
               pagination={
                  <Pagination
                     pageSize={linesPage?.page_size ?? PAGE_SIZE}
                     totalRecords={linesPage?.total ?? 0}
                     currentPage={linesPage?.page_number ?? page}
                     onPageChange={handlePageChange}
                  />
               }
            />
         </div>

         {physical_count_id ? (
            <PhysicalCountAdjustmentModal
               isOpen={Boolean(lineForAdjustment)}
               physicalCountId={physical_count_id}
               line={lineForAdjustment}
               onClose={() => setLineForAdjustment(null)}
               onCreated={(code) => {
                  const isSurplusLine = (lineForAdjustment?.difference ?? 0) > 0;
                  handleRequestSuccess(
                     isSurplusLine
                        ? `Entrada por ajuste de inventario (${code}) generada y enviada a Entradas pendientes.`
                        : `Solicitud de ajuste ${code} enviada a Gerencia correctamente.`,
                  );
                  void loadLines();
               }}
               onError={handleRequestError}
            />
         ) : null}

         <PhysicalCountDocumentModal
            isOpen={isDocumentModalOpen}
            onClose={() => setIsDocumentModalOpen(false)}
            isGenerating={isPrinting || isExportingExcel}
            onGenerate={async (format: PhysicalCountDocumentFormat) => {
               if (format === "excel") {
                  await handleExportExcel();
               } else {
                  await handlePrint();
               }
            }}
         />

         {AlertComponent}
      </m.div>
   );
};
