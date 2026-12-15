import { useCallback } from "react";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import { useClosePayroll } from "@app/modules/payroll/ui/hooks/payroll/usePayroll";

type UsePayrollFormalizationProps = {
  companyId: string;
  moduleCode: string;
  payrollId?: string;
  branch: string | null;
  type: PayrollType | null;
  onSuccess: (message: string, title: string) => void;
  onError: (message: string) => void;
};

export function usePayrollFormalization({
  companyId,
  moduleCode,
  payrollId,
  branch,
  type,
  onSuccess,
  onError,
}: UsePayrollFormalizationProps) {
  const { isPending, mutateAsync } = useClosePayroll();

  const formalize = useCallback(async () => {
    if (!payrollId || !branch || !type || type === "None") {
      onError("No se encontró la nómina activa para formalizar.");
      throw new Error("Missing payroll close context");
    }

    try {
      await mutateAsync({
        companie_id: companyId,
        module_code: moduleCode,
        payroll_id: payrollId,
        branch_id: branch,
        payroll_type: type,
      });
      onSuccess("La nómina se formalizó correctamente.", "Nómina formalizada");
    } catch (error) {
      const apiError = error as ApiErrorResponse;
      onError(
        apiError?.error?.description ||
          "No se pudo formalizar la nómina. Inténtelo nuevamente.",
      );
      throw error;
    }
  }, [payrollId, branch, type, companyId, moduleCode, mutateAsync, onSuccess, onError]);

  return { formalize, isPending };
}
