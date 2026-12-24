import { useState } from "react";

import { warehouseHttpHandler } from "@app/core/adapters";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { ConfirmModal } from "@app/shared/components/confirm-modal/confirm-modal";
import { InventoryReportsServices } from "@app/modules/Inventory/infrastructure/services/inventory-reports-services";

import type { PhysicalCountDeleteType } from "@app/modules/Inventory/application/interfaces/services/IInventoryReportsServices";
import type { PhysicalCountListItem } from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

const inventoryReportsServices = new InventoryReportsServices(warehouseHttpHandler);

const deleteButtonClass =
   "rounded-md! h-11 px-6! border border-red-200 dark:border-red-500/30 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-500/20 hover:border-red-400 dark:hover:border-red-500/60 hover:text-red-700 dark:hover:text-red-300 shadow-sm transition-all duration-200";
const cancelButtonClass =
   "rounded-md! h-11 px-6! hover:bg-slate-200 bg-slate-500 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 text-white";

export const PhysicalCountDeleteModal = function ({
   isOpen,
   onClose,
   physicalCount,
   onDeleted,
}: {
   isOpen: boolean;
   onClose: () => void;
   physicalCount: PhysicalCountListItem | null;
   onDeleted: () => void;
}) {
   const { companyId, moduleCode } = useUserStore();
   const { AlertComponent, handleRequestError } = useAlertState();
   const [isDeleting, setIsDeleting] = useState(false);

   const handleClose = () => {
      if (isDeleting) return;
      onClose();
   };

   const handleConfirmDelete = async () => {
      if (!companyId || !moduleCode || !physicalCount || isDeleting) return;

      setIsDeleting(true);
      try {
         const payload: PhysicalCountDeleteType = {
            company_id: companyId,
            module_code: moduleCode,
            physical_count_id: physicalCount.physical_count_id,
         };

         await inventoryReportsServices.CancelPhysicalCount(payload);
         onDeleted();
         onClose();
      } catch (error) {
         handleRequestError(error, "Error al cancelar el levantamiento físico.");
      } finally {
         setIsDeleting(false);
      }
   };

   const shortId = physicalCount?.physical_count_id.slice(0, 8).toUpperCase() || "—";

   return (
      <>
         <ConfirmModal
            type="DELETE"
            variant="warning"
            isOpen={isOpen}
            title={`¿Está seguro que desea cancelar el levantamiento físico (${shortId})? El registro permanecerá en el historial como cancelado.`}
            handleFinalAction={(actionType) => {
               if (actionType === "DELETE") void handleConfirmDelete();
            }}
            onClose={handleClose}
            buttonActionLabel="Cancelar levantamiento"
            buttonActionClass={deleteButtonClass}
            buttonCancelClass={cancelButtonClass}
            isLoading={isDeleting}
            disabled={isDeleting}
         />
         {AlertComponent}
      </>
   );
};
