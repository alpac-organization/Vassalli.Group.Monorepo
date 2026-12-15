import { memo } from "react";
import {
  LazyAddDeductionModal,
  LazyCreateIncomeModal,
  LazyNewPermissionRequestModal,
  MountOnFirstOpen,
} from "@app/modules/payroll/ui/pages/nomina/components/deferred-modals/deferred-modals";

export type PayrollRecordModal = "income" | "deduction" | "permission";

type PayrollRecordModalsProps = {
  active: PayrollRecordModal | null;
  payrollId: string;
  branchId: string;
  onClose: () => void;
  onSuccess: (message: string, title: string) => void;
  onError: (message: string) => void;
};

function PayrollRecordModalsBase({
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
      <MountOnFirstOpen isOpen={active === "income"}>
        <LazyCreateIncomeModal
          isOpen={active === "income"}
          payrollId={payrollId}
          branchId={branchId}
          onClose={onClose}
          onRequestSuccess={succeed("Ingreso registrado")}
          onRequestError={(message) =>
            onError(message || "Error al registrar el ingreso")
          }
          />
      </MountOnFirstOpen>

      <MountOnFirstOpen isOpen={active === "deduction"}>
        <LazyAddDeductionModal
          isOpen={active === "deduction"}
          branchId={branchId}
          payrollId={payrollId}
          onClose={onClose}
          onRequestSuccess={succeed("Deducción registrada")}
          onRequestError={(message) =>
            onError(message || "Error al registrar la deducción")
          }
          />
      </MountOnFirstOpen>

      <MountOnFirstOpen isOpen={active === "permission"}>
        <LazyNewPermissionRequestModal
          isOpen={active === "permission"}
          payrollId={payrollId}
          onClose={onClose}
          onRequestSuccess={succeed("Solicitud de permiso creada exitosamente")}
          onRequestError={(message) =>
            onError(message || "Error al crear la solicitud de permiso")
          }
          />
      </MountOnFirstOpen>
    </>
  );
}

export const PayrollRecordModals = memo(PayrollRecordModalsBase);
