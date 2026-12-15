import { memo } from "react";
import { Button, Modal } from "@alpac/design-system";

type PayrollStatusErrorModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onChangeSelection: () => void;
};

function PayrollStatusErrorModalBase({
  isOpen,
  onClose,
  onChangeSelection,
}: PayrollStatusErrorModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="error"
      size="md"
      title="No se pudo verificar el estado"
      description="No se pudo comprobar si ya existe una nómina en progreso para la selección realizada. Verifique su conexión o cambie el tipo de nómina y sucursal."
    >
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button
          type="button"
          size="giant"
          label="Cambiar nómina"
          onClick={onChangeSelection}
          className="w-full! text-[15px]! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! sm:w-auto!"
        />
        <Button
          type="button"
          size="giant"
          label="Cerrar"
          onClick={onClose}
          className="w-full! text-[15px]! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! sm:w-auto!"
        />
      </div>
    </Modal>
  );
}

export const PayrollStatusErrorModal = memo(PayrollStatusErrorModalBase);
