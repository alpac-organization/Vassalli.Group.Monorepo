import { useCallback, useEffect, useMemo, useState } from "react";
import { m } from "framer-motion";
import { Controller, useForm } from "react-hook-form";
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
   Dropdown,
   InputText,
   MetricCard,
   SectionHeader,
} from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { RoleEnum } from "@app/core/enums/role.enum";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { FilterBar } from "@app/shared/components/filters/filter-bar/filter-bar";
import type { FilterBarItem } from "@app/shared/components/filters/filter-bar/filter-bar.types";
import { Loader } from "@app/shared/components/loaders/loader";
import { resolveEnumEntry } from "@app/shared/utils/enum.utils";
import { InventoryReportsServices } from "@app/modules/Inventory/infrastructure/services/inventory-reports-services";
import { PhysicalCountStatus } from "@app/modules/Inventory/domain/enums/physical-count-status.enum";
import {
   PHYSICAL_COUNT_TYPE_OPTIONS,
   PhysicalCountType,
   type PhysicalCountTypeEnum,
} from "@app/modules/Inventory/domain/enums/physical-count-type.enum";
import {
   dropdownClassName,
   inputClassName,
   labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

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

const PHYSICAL_COUNT_STATUS_OPTIONS = [
   { value: "", label: "Todos" },
   { value: "Draft", label: "Borrador" },
   { value: "InProgress", label: "En proceso" },
   { value: "Completed", label: "Completado" },
   { value: "Cancelled", label: "Cancelado" },
];

type PhysicalCountFiltersForm = {
   search: string;
   status: string;
   count_type: PhysicalCountTypeEnum | "";
};

const DEFAULT_FILTERS: PhysicalCountFiltersForm = {
   search: "",
   status: "",
   count_type: "",
};

export const PhysicalCountsPage = function () {
   const navigate = useNavigate();
   const { baseUrl } = useBaseUrl();
   const { companyId, moduleCode, moduleBasePath, role } = useUserStore();
   const { urlImage } = useCompanyStore();
   const { AlertComponent, handleRequestError, handleRequestSuccess } = useAlertState();

   const canAccessPhysicalCount =
      role === RoleEnum.ADMINISTRATOR || role === RoleEnum.MANAGER;
   const canDelete = role === RoleEnum.ADMINISTRATOR;

   const [physicalCounts, setPhysicalCounts] = useState<PhysicalCountListItem[]>([]);
   const [appliedFilters, setAppliedFilters] =
      useState<PhysicalCountFiltersForm>(DEFAULT_FILTERS);
   const [isLoading, setIsLoading] = useState(false);
   const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
   const [physicalCountToDelete, setPhysicalCountToDelete] =
      useState<PhysicalCountListItem | null>(null);
   const [isPrintingId, setIsPrintingId] = useState<string | null>(null);
   const [isExportingExcelId, setIsExportingExcelId] = useState<string | null>(null);

   const { control, register, handleSubmit, reset } =
      useForm<PhysicalCountFiltersForm>({
         defaultValues: DEFAULT_FILTERS,
      });

   const loadPhysicalCounts = useCallback(async () => {
      if (!companyId || !moduleCode || !canAccessPhysicalCount) return;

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
   }, [companyId, moduleCode, canAccessPhysicalCount, handleRequestError]);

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

   const handleApplyFilters = (values: PhysicalCountFiltersForm) => {
      setAppliedFilters(values);
   };

   const handleClearFilters = () => {
      reset(DEFAULT_FILTERS);
      setAppliedFilters(DEFAULT_FILTERS);
   };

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
      const searchLower = appliedFilters.search.trim().toLowerCase();
      const targetStatus = appliedFilters.status
         ? resolveEnumEntry(PhysicalCountStatus, appliedFilters.status)
         : undefined;
      const targetType = appliedFilters.count_type
         ? resolveEnumEntry(PhysicalCountType, appliedFilters.count_type)
         : undefined;

      return physicalCounts.filter((item) => {
         if (targetStatus) {
            const itemStatus = resolveEnumEntry(PhysicalCountStatus, item.status);
            if (itemStatus?.value !== targetStatus.value) return false;
         }

         if (targetType) {
            const itemType = resolveEnumEntry(PhysicalCountType, item.count_type);
            if (itemType?.value !== targetType.value) return false;
         }

         if (searchLower) {
            const code = item.physical_count_id.slice(0, 8).toLowerCase();
            const notes = (item.notes ?? "").toLowerCase();
            const creator = (item.created_by_name ?? "").toLowerCase();
            if (
               !code.includes(searchLower) &&
               !notes.includes(searchLower) &&
               !creator.includes(searchLower)
            ) {
               return false;
            }
         }

         return true;
      });
   }, [appliedFilters, physicalCounts]);

   const filterItems: FilterBarItem[] = [
      {
         id: "search",
         content: (
            <InputText
               label="Buscar"
               placeholder="Código, observaciones o creador..."
               className={inputClassName}
               labelClassName={labelClassName}
               {...register("search")}
            />
         ),
      },
      {
         id: "status",
         content: (
            <Controller
               name="status"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     label="Estado"
                     value={field.value}
                     options={PHYSICAL_COUNT_STATUS_OPTIONS}
                     onChange={(val) => field.onChange(val ? String(val) : "")}
                     placeholder="Todos"
                     appearance="dark"
                     className={dropdownClassName}
                     labelClassName={labelClassName}
                  />
               )}
            />
         ),
      },
      {
         id: "count_type",
         content: (
            <Controller
               name="count_type"
               control={control}
               render={({ field }) => (
                  <Dropdown
                     label="Tipo de levantamiento"
                     value={field.value}
                     options={[
                        { value: "", label: "Todos" },
                        ...PHYSICAL_COUNT_TYPE_OPTIONS,
                     ]}
                     onChange={(val) =>
                        field.onChange(
                           (val ? String(val) : "") as PhysicalCountTypeEnum | "",
                        )
                     }
                     placeholder="Todos"
                     appearance="dark"
                     className={dropdownClassName}
                     labelClassName={labelClassName}
                  />
               )}
            />
         ),
      },
   ];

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

         <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SectionHeader
               title="Levantamiento físico"
               subtitle="Administra, registra conteos físicos de existencias y genera reportes oficiales por sucursal."
            />

            <Button
               type="button"
               icon={<PlusSquare size={18} />}
               size="giant"
               label="Generar levantamiento"
               className="w-full! sm:w-auto! shrink-0 rounded-md! px-5! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
               onClick={() => setIsCreateModalOpen(true)}
            />
         </div>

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

         <FilterBar
            headerTitle="Filtros de búsqueda"
            headerSubtitle="Filtra los levantamientos físicos por código, estado o tipo."
            items={filterItems}
            onSubmit={(event) => {
               void handleSubmit(handleApplyFilters)(event);
            }}
            onClear={handleClearFilters}
            shortcutsDisabled={isCreateModalOpen || Boolean(physicalCountToDelete)}
         />

         <DataTable
            title="Levantamientos físicos"
            data={filteredCounts}
            columns={columns}
            isLoading={isLoading}
            loadingTitle="Cargando levantamientos físicos..."
         />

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
