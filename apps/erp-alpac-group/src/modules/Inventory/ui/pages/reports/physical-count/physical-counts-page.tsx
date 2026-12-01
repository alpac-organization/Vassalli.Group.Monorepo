import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PlusSquare } from "lucide-react";
import { Breadcrumb, Button, DataTable, SectionHeader, useTheme } from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { RoleEnum } from "@app/core/enums/role.enum";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useBaseUrl } from "@app/shared/hooks/useBaseUrl";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { InventoryReportsServices } from "@app/modules/Inventory/infrastructure/services/inventory-reports-services";

import { GetPhysicalCountsColumnsToTable } from "@app/modules/Inventory/ui/pages/reports/physical-count/physical-count.variants";
import { PhysicalCountCreateModal } from "@app/modules/Inventory/ui/pages/reports/physical-count/physical-count-create-modal";
import { PhysicalCountDeleteModal } from "@app/modules/Inventory/ui/pages/reports/physical-count/physical-count-delete-modal";
import {
   downloadPhysicalCountPdf,
   getPhysicalCountPdfFileName,
} from "@app/modules/Inventory/ui/pages/reports/physical-count/download-physical-count-pdf";

import type { PhysicalCountListItem } from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

const inventoryReportsServices = new InventoryReportsServices(warehouseHttpHandler);

export const PhysicalCountsPage = function () {
   const navigate = useNavigate();
   const { baseUrl } = useBaseUrl();
   const { companyId, moduleCode, moduleBasePath, role } = useUserStore();
   const { urlImage, neutralUrlImage } = useCompanyStore();
   const { theme } = useTheme();
   const { AlertComponent, handleRequestError } = useAlertState();

   const activeLogo = theme === "dark" ? neutralUrlImage : urlImage;
   const canDelete = role === RoleEnum.ADMINISTRATOR;

   const [physicalCounts, setPhysicalCounts] = useState<PhysicalCountListItem[]>([]);
   const [isLoading, setIsLoading] = useState(false);
   const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
   const [physicalCountToDelete, setPhysicalCountToDelete] = useState<PhysicalCountListItem | null>(null);
   const [isPrintingId, setIsPrintingId] = useState<string | null>(null);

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

   const columns = GetPhysicalCountsColumnsToTable({
      onEdit: (item) => goToDetail(item.physical_count_id),
      onDelete: setPhysicalCountToDelete,
      onPrint: (item) => void handlePrint(item),
      isPrintingId,
      canDelete,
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
                  },
               ]}
            />
         </div>

         <div className="flex flex-row justify-between items-start sm:items-center gap-3 min-w-0">
            <div className="flex flex-col justify-center gap-1 sm:gap-2 min-w-0 flex-1">
               <SectionHeader
                  title="Levantamiento físico"
                  subtitle="Levantamientos físicos registrados para la sucursal."
               />
            </div>

            <div className="flex shrink-0 flex-col items-end gap-3 sm:flex-row sm:items-center">
               <Button
                  icon={<PlusSquare size={15} />}
                  size="medium"
                  label="Generar levantamiento"
                  onClick={() => setIsCreateModalOpen(true)}
               />

               {activeLogo && (
                  <img
                     className="h-10 sm:h-16 md:h-20 w-auto max-w-[35%] sm:max-w-none object-contain"
                     src={activeLogo}
                     alt="vassalli group"
                  />
               )}
            </div>
         </div>

         <DataTable
            title="Levantamientos físicos"
            data={physicalCounts}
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
            onDeleted={() => void loadPhysicalCounts()}
         />

         {AlertComponent}
      </div>
   );
};
