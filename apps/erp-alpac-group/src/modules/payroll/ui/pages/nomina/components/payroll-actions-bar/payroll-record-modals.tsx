import { NewPermissionRequestModal } from "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/new-permission-modal";
import { AddDeductionModal } from "@app/modules/payroll/ui/pages/nomina/components/deductions/add-deduction-modal/add-deduction-modal";
import { CreateIncomeModal } from "@app/modules/payroll/ui/pages/nomina/components/incomes/create-income-modal/create-income-modal";

export type PayrollRecordModal = "income" | "deduction" | "permission";

type PayrollRecordModalsProps = {
  active: PayrollRecordModal | null;
  payrollId: string;
  branchId: string;
  onClose: () => void;
  onSuccess: (message: string, title: string) => void;
  onError: (message: string) => void;
};

export function PayrollRecordModals({
  active,
  payrollId,
  branchId,
  onClose,
  onSuccess,
  onError,
}: PayrollRecordModalsProps) {
  const succeed = (title: string) => (message: string) => {
    onSuccess(message, title);
    onClose();
  };

  return (
    <>
      <CreateIncomeModal
        isOpen={active === "income"}
        payrollId={payrollId}
        branchId={branchId}
        onClose={onClose}
        onRequestSuccess={succeed("Ingreso registrado")}
        onRequestError={(message) =>
          onError(message || "Error al registrar el ingreso")
        }
      />

      <AddDeductionModal
        isOpen={active === "deduction"}
        branchId={branchId}
        payrollId={payrollId}
        onClose={onClose}
        onRequestSuccess={succeed("Deducción registrada")}
        onRequestError={(message) =>
          onError(message || "Error al registrar la deducción")
        }
      />

      <NewPermissionRequestModal
        isOpen={active === "permission"}
        payrollId={payrollId}
        onClose={onClose}
        onRequestSuccess={succeed("Solicitud de permiso creada exitosamente")}
        onRequestError={(message) =>
          onError(message || "Error al crear la solicitud de permiso")
        }
      />
    </>
  );
}
