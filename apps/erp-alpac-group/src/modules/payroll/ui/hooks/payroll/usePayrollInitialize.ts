import { useCallback, useState } from "react";
import type { ApiErrorResponse } from "@app/core/interfaces/ErrorResponse";
import type { InitializePayrollParams } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-initialize.request";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import { useInitializePayroll } from "@app/modules/payroll/ui/hooks/payroll/usePayroll";

type UsePayrollInitializeProps = {
  companyId?: string | null;
  moduleCode?: string | null;
  selectedType: PayrollType | null;
  selectedBranch: string | null;
  onInitialized: (type: PayrollType, branchId: string) => void;
  onSuccess: (message: string, title: string) => void;
  onError: (message: string) => void;
};

export function usePayrollInitialize({
  companyId,
  moduleCode,
  selectedType,
  selectedBranch,
  onInitialized,
  onSuccess,
  onError,
}: UsePayrollInitializeProps) {
  const mutation = useInitializePayroll();
  const { isPending, mutate } = mutation;

  const [isOpen, setIsOpen] = useState(false);
  const [type, setType] = useState<PayrollType | null>(null);
  const [branch, setBranch] = useState<string | null>(null);

  const open = useCallback(() => {
    if (isPending) return;
    setType(selectedType);
    setBranch(selectedBranch);
    setIsOpen(true);
  }, [isPending, selectedType, selectedBranch]);

  const close = useCallback(() => {
    if (isPending) return;
    setIsOpen(false);
  }, [isPending]);

  const selectBranch = useCallback((value: string) => {
    setBranch(value);
    setType(null);
  }, []);

  const confirm = useCallback(() => {
    if (!type || !branch) return;

    mutate(
      {
        companie_id: companyId,
        module_code: moduleCode,
        type,
        branch_id: branch,
      } as InitializePayrollParams,
      {
        onSuccess: () => {
          onInitialized(type, branch);
          setIsOpen(false);
          onSuccess("La nómina se inicializó correctamente.", "Nómina inicializada");
        },
        onError: (error) => {
          const apiError = error as ApiErrorResponse;
          onError(
            apiError?.error?.description ||
              "No se pudo inicializar la nómina. Inténtelo nuevamente.",
          );
        },
      },
    );
  }, [
    type,
    branch,
    mutate,
    companyId,
    moduleCode,
    onInitialized,
    onSuccess,
    onError,
  ]);

  return {
    isOpen,
    type,
    branch,
    isPending,
    open,
    close,
    selectBranch,
    selectType: setType,
    confirm,
  };
}
