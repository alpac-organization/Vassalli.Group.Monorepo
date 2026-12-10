import { DataTable, Modal } from "@alpac/design-system"
import type { SelectMachineryModalProps } from "./select-machinery-modal.types"

export const SelectMachineryModal = function(props: SelectMachineryModalProps) {

   const {
      isOpen = false,
      title = "Seleccionar maquinaria",
      tableTitle = "Maquinarias",
      onClose = () => {}
   } = props


   return (
      <Modal
         title={title}
         isOpen={isOpen}
         onClose={onClose}
      >
        <DataTable
            data={[]}
            columns={[]}
            title={tableTitle}
        />

      </Modal>
   )
}