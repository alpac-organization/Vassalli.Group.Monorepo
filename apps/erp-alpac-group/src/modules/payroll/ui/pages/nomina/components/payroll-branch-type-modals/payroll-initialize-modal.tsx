import { memo } from "react";
import { Button, Modal } from "@alpac/design-system";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import {
  PayrollBranchTypeFields,
  type PayrollBranchOption,
} from "./payroll-branch-type-fields";

type PayrollInitializeModalProps = {
  isOpen: boolean;
  isPending: boolean;
  onClose: () => void;
  branchOptions: PayrollBranchOption[];
  branch: string | null;
  type: PayrollType | null;
  onBranchChange: (branchId: string) => void;
  onTypeChange: (type: PayrollType) => void;
  onConfirm: () => void;
};

function PayrollInitializeModalBase({
  isOpen,
  isPending,
  onClose,
  branchOptions,
  branch,
  type,
  onBranchChange,
  onTypeChange,
  onConfirm,
}: PayrollInitializeModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      variant="default"
      size="sm"
      title="Confirmar inicialización"
      description="Por favor, seleccione primero la sucursal y luego el tipo de nómina para inicializar."
    >
      <PayrollBranchTypeFields
        branchOptions={branchOptions}
        branch={branch}
        type={type}
        onBranchChange={onBranchChange}
        onTypeChange={onTypeChange}
      />
      <div className="mt-6 flex w-full flex-col gap-3 sm:flex-row sm:items-stretch">
        <Button
          type="button"
          size="giant"
          label="Inicializar"
          onClick={onConfirm}
          isLoading={isPending}
          disabled={isPending || !type || !branch}
          className="w-full! min-h-12! shrink-0 text-[15px]! leading-snug! rounded-md! text-white! bg-alpac-primary-500! dark:bg-alpac-primary-700! sm:flex-1 sm:min-w-0 enabled:opacity-100! disabled:pointer-events-none disabled:opacity-50 disabled:saturate-75"
        />
        <Button
          type="button"
          size="giant"
          label="Cancelar"
          onClick={onClose}
          disabled={isPending}
          className="w-full! min-h-12! shrink-0 text-[15px]! leading-snug! rounded-md! text-white! bg-slate-500! dark:bg-slate-700! sm:flex-1 sm:min-w-0"
        />
      </div>
    </Modal>
  );
}

export const PayrollInitializeModal = memo(PayrollInitializeModalBase);
