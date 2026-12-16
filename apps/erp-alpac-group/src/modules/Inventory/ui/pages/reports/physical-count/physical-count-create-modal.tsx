import { useState } from "react";
import { Button, Dropdown, Modal, Textarea } from "@alpac/design-system";

import { warehouseHttpHandler } from "@app/core/adapters";
import { useAlertState } from "@app/shared/hooks/useAlertState";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { InventoryReportsServices } from "@app/modules/Inventory/infrastructure/services/inventory-reports-services";
import {
   PHYSICAL_COUNT_TYPE_OPTIONS,
   type PhysicalCountTypeEnum,
} from "@app/modules/Inventory/domain/enums/physical-count-type.enum";

import {
   dropdownClassName,
   inputClassName,
   labelClassName,
} from "@app/modules/purchasing/ui/pages/supplier/utils/style";

import type { PhysicalCountCreateType } from "@app/modules/Inventory/application/interfaces/services/IInventoryReportsServices";

const inventoryReportsServices = new InventoryReportsServices(warehouseHttpHandler);

const MAX_NOTES_LENGTH = 500;

export const PhysicalCountCreateModal = function ({
   isOpen,
   onClose,
   onCreated,
}: {
   isOpen: boolean;
   onClose: () => void;
   onCreated: (physicalCountId: string) => void;
}) {
   const { companyId, moduleCode } = useUserStore();
   const { AlertComponent, handleRequestError, handleRequestSuccess } = useAlertState();

   const [countType, setCountType] = useState<PhysicalCountTypeEnum>("Routine");
   const [notes, setNotes] = useState("");
   const [isCreating, setIsCreating] = useState(false);

   const handleClose = () => {
      if (isCreating) return;

      setCountType("Routine");
      setNotes("");
      onClose();
   };

   const handleSubmit = async () => {
      if (!companyId || !moduleCode || isCreating) return;

      setIsCreating(true);
      try {
         const payload: PhysicalCountCreateType = {
            company_id: companyId,
            module_code: moduleCode,
            count_type: countType,
            notes: notes.trim() || undefined,
         };

         const response = await inventoryReportsServices.CreatePhysicalCount(payload);

         handleRequestSuccess("Levantamiento físico generado correctamente.");
         setCountType("Routine");
         setNotes("");
         onClose();
         onCreated(response.physical_count_id);
      } catch (error) {
         handleRequestError(error, "Error al generar el levantamiento físico.");
      } finally {
         setIsCreating(false);
      }
   };

   return (
      <Modal
         isOpen={isOpen}
         onClose={handleClose}
         title="Generar levantamiento físico"
         description="Se creará un registro de conteo con las existencias actuales de tu sucursal."
         size="lg"
         variant="default"
      >
         <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
               event.preventDefault();
               void handleSubmit();
            }}
         >
            <Dropdown
               label="Tipo de levantamiento"
               isRequired
               value={countType}
               options={PHYSICAL_COUNT_TYPE_OPTIONS}
               onChange={(value) =>
                  setCountType((value ? String(value) : "Routine") as PhysicalCountTypeEnum)
               }
               appearance="dark"
               disabled={isCreating}
               className={dropdownClassName}
               labelClassName={labelClassName}
            />

            <Textarea
               label="Observaciones"
               placeholder="Ej. Levantamiento mensual de cierre de bodega (opcional)"
               value={notes}
               onChange={(event) => setNotes(event.target.value)}
               maxLength={MAX_NOTES_LENGTH}
               enableCharacterCount
               disabled={isCreating}
               className={inputClassName}
               labelClassName={labelClassName}
            />

            <div className="border-t border-t-slate-200 dark:border-t-neutral-700 pt-4 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end sm:gap-3">
               <Button
                  type="button"
                  size="medium"
                  label="Cancelar"
                  onClick={handleClose}
                  disabled={isCreating}
                  className="w-full! sm:w-auto! rounded-md! bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-300! border! border-slate-300! dark:border-slate-600! hover:bg-slate-50! dark:hover:bg-slate-700/30!"
               />
               <Button
                  type="submit"
                  size="medium"
                  label="Generar levantamiento"
                  isLoading={isCreating}
                  disabled={isCreating}
                  className="w-full! sm:w-auto! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700!"
               />
            </div>
         </form>

         {AlertComponent}
      </Modal>
   );
};
