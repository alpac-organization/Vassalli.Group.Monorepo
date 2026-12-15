import { useCallback, useMemo, useState } from "react";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import { PAYROLL_SELECTION_STORAGE_KEY } from "@app/modules/payroll/ui/pages/nomina/constants/payroll.constants";
import type { StoredPayrollSelection } from "@app/modules/payroll/ui/pages/nomina/types/payroll.types";
import { isSelectablePayrollType } from "@app/modules/payroll/ui/pages/nomina/utils/payroll.utls";

type BranchLike = { branch_id: string; branch_name: string };

type UsePayrollSelectionProps = {
  companyId?: string | null;
  moduleCode?: string | null;
  branches?: BranchLike[];
  branchesPending: boolean;
  onSelectionConfirmed?: () => void;
};

export const parseStoredPayrollSelection = (
  raw: string,
  validBranchIds: string[],
): StoredPayrollSelection | null => {
  try {
    const parsed = JSON.parse(raw) as Partial<StoredPayrollSelection>;
    const { type, branch_id: branchId } = parsed;
    if (!isSelectablePayrollType(type)) return null;
    if (typeof branchId !== "string" || !validBranchIds.includes(branchId)) {
      return null;
    }
    return { type, branch_id: branchId };
  } catch {
    return null;
  }
};

export function usePayrollSelection({
  companyId,
  moduleCode,
  branches,
  branchesPending,
  onSelectionConfirmed,
}: UsePayrollSelectionProps) {
  const [selectedPayrollType, setSelectedPayrollType] =
    useState<PayrollType | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [tempSelectedType, setTempSelectedType] = useState<PayrollType | null>(
    null,
  );
  const [tempSelectedBranch, setTempSelectedBranch] = useState<string | null>(
    null,
  );
  const [isPayrollSelectionModalOpen, setIsPayrollSelectionModalOpen] =
    useState(false);
  const [selectionHydrated, setSelectionHydrated] = useState(false);

  const selectionStorageKey = useMemo(() => {
    if (!companyId || !moduleCode) return null;
    return `${PAYROLL_SELECTION_STORAGE_KEY}:${companyId}:${moduleCode}`;
  }, [companyId, moduleCode]);

  const branchOptions = useMemo(
    () =>
      (branches ?? []).map((branch) => ({
        label: branch.branch_name,
        value: branch.branch_id,
      })),
    [branches],
  );

  const selectedBranchName = useMemo(
    () =>
      (branches ?? []).find((branch) => branch.branch_id === selectedBranch)
        ?.branch_name ?? null,
    [branches, selectedBranch],
  );

  if (!selectionHydrated && selectionStorageKey && !branchesPending) {
    const raw = localStorage.getItem(selectionStorageKey);
    const restored = raw
      ? parseStoredPayrollSelection(
          raw,
          branchOptions.map((option) => option.value),
        )
      : null;

    if (raw && !restored) localStorage.removeItem(selectionStorageKey);

    setSelectionHydrated(true);
    if (restored) {
      setSelectedPayrollType(restored.type);
      setSelectedBranch(restored.branch_id);
      setTempSelectedType(restored.type);
      setTempSelectedBranch(restored.branch_id);
    }
  }

  const hasSelection = selectedPayrollType !== null && selectedBranch !== null;

  const openSelectionModal = useCallback(() => {
    setTempSelectedBranch(null);
    setTempSelectedType(null);
    setIsPayrollSelectionModalOpen(true);
  }, []);

  const selectTempBranch = useCallback((branchId: string) => {
    setTempSelectedBranch(branchId);
    setTempSelectedType(null);
  }, []);

  const closeSelectionModal = useCallback(() => {
    setIsPayrollSelectionModalOpen(false);
  }, []);

  const applySelection = useCallback(
    (type: PayrollType, branchId: string) => {
      setSelectedPayrollType(type);
      setSelectedBranch(branchId);
    },
    [],
  );

  const confirmSelection = useCallback((): boolean | null => {
    if (!tempSelectedType || !tempSelectedBranch) return null;

    const isSameSelection =
      tempSelectedType === selectedPayrollType &&
      tempSelectedBranch === selectedBranch;

    setSelectedPayrollType(tempSelectedType);
    setSelectedBranch(tempSelectedBranch);
    setIsPayrollSelectionModalOpen(false);
    onSelectionConfirmed?.();

    if (selectionStorageKey) {
      const selection: StoredPayrollSelection = {
        type: tempSelectedType,
        branch_id: tempSelectedBranch,
      };
      localStorage.setItem(selectionStorageKey, JSON.stringify(selection));
    }

    return isSameSelection;
  }, [
    tempSelectedType,
    tempSelectedBranch,
    selectedPayrollType,
    selectedBranch,
    selectionStorageKey,
    onSelectionConfirmed,
  ]);

  return {
    selectedPayrollType,
    selectedBranch,
    selectedBranchName,
    tempSelectedType,
    tempSelectedBranch,
    setTempSelectedType,
    setTempSelectedBranch,
    isPayrollSelectionModalOpen,
    selectionHydrated,
    hasSelection,
    branchOptions,
    openSelectionModal,
    closeSelectionModal,
    selectTempBranch,
    applySelection,
    confirmSelection,
  };
}
