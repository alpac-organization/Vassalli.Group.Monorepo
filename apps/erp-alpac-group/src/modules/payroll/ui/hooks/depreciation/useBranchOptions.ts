import { useMemo } from "react";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useUserStore } from "@app/shared/stores/useUserStore";
import type { EnumType } from "@app/shared/types/enum.type";

export const useBranchOptions = () => {
  const { companyId } = useUserStore();
  const { GetBranchesQuery } = useCompanies(
    companyId ? { company_id: companyId } : undefined,
  );

  const branchOptions = useMemo<EnumType[]>(
    () =>
      (GetBranchesQuery.data ?? []).map((branch) => ({
        value: String(branch.branch_id),
        label: branch.branch_name,
      })),
    [GetBranchesQuery.data],
  );

  return { branchOptions, isLoadingBranches: GetBranchesQuery.isLoading };
};
