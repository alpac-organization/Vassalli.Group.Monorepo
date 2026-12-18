import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { getMappedOptionList } from "@app/shared/utils/values.utils";
import { useMemo } from "react";

export const useBranchFilterOptions = (
  allLabel: string | null = "Todas las sucursales",
) => {
  const { companyId } = useUserStore();
  const { GetBranchesQuery } = useCompanies(
    companyId ? { company_id: companyId } : undefined,
  );

  const branchOptions = useMemo(
    () =>
      getMappedOptionList({
        list: GetBranchesQuery.data ?? [],
        label: (branch) => branch.branch_name,
        value: (branch) => branch.branch_id,
        ...(allLabel !== null ? { allLabel } : {}),
      }),
    [GetBranchesQuery.data, allLabel],
  );

  return {
    branchOptions,
    branchesQuery: GetBranchesQuery,
  };
};
