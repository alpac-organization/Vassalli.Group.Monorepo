import { useCallback, useEffect, useMemo, useState } from "react";
import { m } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
   CheckCircle2Icon,
   ClipboardListIcon,
   ClockIcon,
   PackageIcon,
   PlusSquare,
} from "lucide-react";
import {
   Breadcrumb,
   Button,
   DataTable,
   MetricCard,
   SectionHeader,
   useTheme,
} from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { RoleEnum } from "@app/core/enums/role.enum";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { StatusTabsOverlay } from "@app/shared/components/status-tabs-overlay/status-tabs-overlay";
import { Loader } from "@app/shared/components/loaders/loader";
import { resolveEnumEntry } from "@app/shared/utils/enum.utils";
import { InventoryReportsServices } from "@app/modules/Inventory/infrastructure/services/inventory-reports-services";
import { PhysicalCountStatus } from "@app/modules/Inventory/domain/enums/physical-count-status.enum";

import { GetPhysicalCountsColumnsToTable } from "@app/modules/Inventory/ui/pages/reports/physical-count/physical-count.variants";
import { PhysicalCountCreateModal } from "@app/modules/Inventory/ui/pages/reports/physical-count/physical-count-create-modal";
import { PhysicalCountDeleteModal } from "@app/modules/Inventory/ui/pages/reports/physical-count/physical-count-delete-modal";
import {
   downloadPhysicalCountPdf,
   getPhysicalCountPdfFileName,
} from "@app/modules/Inventory/ui/pages/reports/physical-count/download-physical-count-pdf";
import { exportPhysicalCountReportExcel } from "@app/modules/Inventory/ui/pages/reports/physical-count/excel/physical-count-report.excel";

import type { PhysicalCountListItem } from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

const inventoryReportsServices = new InventoryReportsServices(warehouseHttpHandler);

const PHYSICAL_COUNT_STATUS_TABS = [
   { id: "", label: "Todos", color: "#94a3b8" },
   { id: "Draft", label: "Borrador", color: "#64748b" },
   { id: "InProgress", label: "En proceso", color: "#3b82f6" },
   { id: "Completed", label: "Completado", color: "#22c55e" },
   { id: "Cancelled", label: "Cancelado", color: "#ef4444" },
] as const;

export const PhysicalCountsPage = function () {
   const navigate = useNavigate();
   const { baseUrl } = useBaseUrl();
   const { companyId, moduleCode, moduleBasePath, role } = useUserStore();
   const { urlImage, neutralUrlImage } = useCompanyStore();
   const { theme } = useTheme();
   const { AlertComponent, handleRequestError, handleRequestSuccess } = useAlertState();

   const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;
   const canDelete = role === RoleEnum.ADMINISTRATOR;

   const [physicalCounts, setPhysicalCounts] = useState<PhysicalCountListItem[]>([]);
   const [statusFilter, setStatusFilter] = useState<string>("");
   const [isLoading, setIsLoading] = useState(false);
   const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
   const [physicalCountToDelete, setPhysicalCountToDelete] = useState<PhysicalCountListItem | null>(null);
   const [isPrintingId, setIsPrintingId] = useState<string | null>(null);
   const [isExportingExcelId, setIsExportingExcelId] = useState<string | null>(null);

   const loadPhysicalCounts = useCallback(async () => {
      if (!companyId || !moduleCode) return;

      setIsLoading(true);
      try {
         const counts = await inventoryReportsServices.GetPhysicalCounts({
            company_id: companyId,
            module_code: moduleCode,
         });

         setPhysicalCounts(counts ?? []);
      } catch (error) {
         handleRequestError(error, "Error al cargar los levantamientos físicos.");
      } finally {
         setIsLoading(false);
      }
   }, [companyId, moduleCode, handleRequestError]);

   useEffect(() => {
      void loadPhysicalCounts();
   }, [loadPhysicalCounts]);

   const goToDetail = useCallback(
      (physicalCountId: string) =>
         navigate(
            `${baseUrl}/${moduleBasePath}/reports-management/physical-count/${physicalCountId}`,
         ),
      [baseUrl, moduleBasePath, navigate],
   );

   const handlePrint = useCallback(
      async (item: PhysicalCountListItem) => {
         if (!companyId || !moduleCode || isPrintingId) return;

         setIsPrintingId(item.physical_count_id);
         try {
            const blob = await inventoryReportsServices.GetPhysicalCountPdf({
               company_id: companyId,
               module_code: moduleCode,
               physical_count_id: item.physical_count_id,
            });

            downloadPhysicalCountPdf(
               blob,
               getPhysicalCountPdfFileName(item.created_at),
            );
         } catch (error) {
            handleRequestError(error, "Error al generar el reporte de levantamiento físico.");
         } finally {
            setIsPrintingId(null);
         }
      },
      [companyId, moduleCode, isPrintingId, handleRequestError],
   );

   const handleExportExcel = useCallback(
      async (item: PhysicalCountListItem) => {
         if (!companyId || !moduleCode || isExportingExcelId) return;

         setIsExportingExcelId(item.physical_count_id);
         try {
            await exportPhysicalCountReportExcel({
               service: inventoryReportsServices,
               company_id: companyId,
               module_code: moduleCode,
               physical_count_id: item.physical_count_id,
               logoUrl: urlImage,
            });
         } catch (error) {
            handleRequestError(error, "Error al generar el reporte Excel de levantamiento físico.");
         } finally {
            setIsExportingExcelId(null);
         }
      },
      [companyId, moduleCode, isExportingExcelId, urlImage, handleRequestError],
   );

   const metrics = useMemo(() => {
      let openCount = 0;
      let completedCount = 0;
      let totalLines = 0;

      for (const item of physicalCounts) {
         const entry = resolveEnumEntry(PhysicalCountStatus, item.status);
         totalLines += item.total_lines ?? 0;

         if (entry?.value === PhysicalCountStatus.Completed.value) {
            completedCount += 1;
         } else if (
            entry?.value === PhysicalCountStatus.Draft.value ||
            entry?.value === PhysicalCountStatus.InProgress.value
         ) {
            openCount += 1;
         }
      }

      return {
         total: physicalCounts.length,
         openCount,
         completedCount,
         totalLines,
      };
   }, [physicalCounts]);

   const filteredCounts = useMemo(() => {
      if (!statusFilter) return physicalCounts;

      const targetEntry = resolveEnumEntry(PhysicalCountStatus, statusFilter);
      if (!targetEntry) return physicalCounts;

      return physicalCounts.filter(
         (item) => resolveEnumEntry(PhysicalCountStatus, item.status)?.value === targetEntry.value,
      );
   }, [physicalCounts, statusFilter]);

   const columns = useMemo(
      () =>
         GetPhysicalCountsColumnsToTable({
            onEdit: (item) => goToDetail(item.physical_count_id),
            onDelete: setPhysicalCountToDelete,
            onPrint: (item) => void handlePrint(item),
            onExportExcel: (item) => void handleExportExcel(item),
            isPrintingId,
            isExportingExcelId,
            canDelete,
         }),
      [canDelete, goToDetail, handleExportExcel, handlePrint, isExportingExcelId, isPrintingId],
   );

   return (
      <m.div
         initial={{ opacity: 0, y: 12 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ duration: 0.3 }}
         className="flex flex-col gap-5"
      >
         {isPrintingId ? <Loader title="Generando reporte PDF..." /> : null}
         {isExportingExcelId ? <Loader title="Generando reporte Excel..." /> : null}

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
                  },
               ]}
            />
         </div>

         <SectionHeader
            title="Levantamiento físico"
            subtitle="Administra, registra conteos físicos de existencias y genera reportes oficiales por sucursal."
            logoImage={activeLogo}
         />

         <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
               title="Total levantamientos"
               value={String(metrics.total)}
               trend="Levantamientos en la página actual"
               icon={<ClipboardListIcon size={24} />}
               themeClass="bg-sky-500"
            />
            <MetricCard
               title="Abiertos / En proceso"
               value={String(metrics.openCount)}
               trend="Pendientes de finalizar conteo"
               icon={<ClockIcon size={24} />}
               themeClass="bg-amber-500"
            />
            <MetricCard
               title="Completados"
               value={String(metrics.completedCount)}
               trend="Levantamientos cerrados y listos para PDF"
               icon={<CheckCircle2Icon size={24} />}
               themeClass="bg-emerald-500"
            />
            <MetricCard
               title="Total de líneas"
               value={String(metrics.totalLines)}
               trend="Productos incluidos en los levantamientos"
               icon={<PackageIcon size={24} />}
               themeClass="bg-violet-500"
            />
         </div>

         <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-700 dark:bg-[#272B34]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
               <div className="flex flex-col gap-0.5">
                  <h3 className="m-0 text-base font-semibold text-slate-900 dark:text-white">
                     Historial de levantamientos
                  </h3>
                  <p className="m-0 text-xs text-slate-500 dark:text-slate-400">
                     Filtra por estado o inicia un nuevo levantamiento físico para tu sucursal.
                  </p>
               </div>

               <Button
                  type="button"
                  icon={<PlusSquare size={16} />}
                  size="medium"
                  label="Generar levantamiento"
                  className="w-full! sm:w-auto! rounded-md! text-[14px]! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
                  onClick={() => setIsCreateModalOpen(true)}
               />
            </div>

            <div className="relative">
               <DataTable
                  title="Levantamientos físicos"
                  data={filteredCounts}
                  columns={columns}
                  isLoading={isLoading}
                  loadingTitle="Cargando levantamientos físicos..."
               />
               <StatusTabsOverlay
                  tabs={PHYSICAL_COUNT_STATUS_TABS}
                  activeTab={statusFilter}
                  onChange={setStatusFilter}
               />
            </div>
         </div>

         <PhysicalCountCreateModal
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            onCreated={goToDetail}
         />

         <PhysicalCountDeleteModal
            isOpen={physicalCountToDelete !== null}
            onClose={() => setPhysicalCountToDelete(null)}
            physicalCount={physicalCountToDelete}
            onDeleted={() => {
               handleRequestSuccess("Levantamiento físico eliminado correctamente.");
               void loadPhysicalCounts();
            }}
         />

         {AlertComponent}
      </m.div>
   );
};
