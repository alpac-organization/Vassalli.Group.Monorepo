import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Button, Modal } from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { InventoryReportsServices } from "@app/modules/Inventory/infrastructure/services/inventory-reports-services";

import type { PhysicalCountDeleteType } from "@app/modules/Inventory/application/interfaces/services/IInventoryReportsServices";
import type { PhysicalCountListItem } from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";

const inventoryReportsServices = new InventoryReportsServices(warehouseHttpHandler);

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
   const { AlertComponent, handleRequestError, handleRequestSuccess } = useAlertState();

   const [isDeleting, setIsDeleting] = useState(false);

   const handleClose = () => {
      if (isDeleting) return;

      onClose();
   };

   const handleSubmit = async () => {
      if (!companyId || !moduleCode || !physicalCount || isDeleting) return;

      setIsDeleting(true);
      try {
         const payload: PhysicalCountDeleteType = {
            company_id: companyId,
            module_code: moduleCode,
            physical_count_id: physicalCount.physical_count_id,
         };

         await inventoryReportsServices.CancelPhysicalCount(payload);

         handleRequestSuccess("Levantamiento físico eliminado correctamente.");
         onDeleted();
         onClose();
      } catch (error) {
         handleRequestError(error, "Error al eliminar el levantamiento físico.");
      } finally {
         setIsDeleting(false);
      }
   };

   const shortId = physicalCount?.physical_count_id.slice(0, 8).toUpperCase() || "—";

   return (
      <Modal
         isOpen={isOpen}
         onClose={handleClose}
         title="Eliminar levantamiento"
         description={`Se eliminará el levantamiento ${shortId} y todas sus líneas.`}
         size="sm"
         variant="default"
      >
         <div className="mt-4 flex items-start gap-3 rounded-lg border border-red-300 bg-red-50 p-4 dark:border-red-700 dark:bg-red-950/30">
            <AlertTriangle
               size={20}
               className="mt-0.5 shrink-0 text-red-600 dark:text-red-400"
            />
            <p className="text-sm text-red-700 dark:text-red-300">
               Esta operación es irreversible. ¿Seguro quieres eliminar este levanamiento?.
            </p>
         </div>

         <form
            className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end"
            onSubmit={(event) => {
               event.preventDefault();
               void handleSubmit();
            }}
         >
            <Button
               type="button"
               label="Cancelar"
               onClick={handleClose}
               disabled={isDeleting}
            />
            <Button
               type="submit"
               label="Eliminar"
               isLoading={isDeleting}
               disabled={isDeleting}
               className="bg-red-600! text-white! dark:bg-red-700!"
            />
         </form>

         {AlertComponent}
      </Modal>
   );
};
