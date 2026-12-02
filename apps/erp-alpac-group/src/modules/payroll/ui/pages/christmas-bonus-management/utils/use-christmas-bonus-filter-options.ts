import { useMemo } from "react";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { getClosedCycleYears } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-cycle.utils";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { getMappedOptionList } from "@app/shared/utils/values.utils";

export const useChristmasBonusFilterOptions = () => {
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
        allLabel: "Todas las sucursales",
      }),
    [GetBranchesQuery.data],
  );

  const closedCycleOptions = useMemo(
    () =>
      getMappedOptionList({
        list: getClosedCycleYears(),
        label: (year) => String(year),
        value: (year) => String(year),
      }),
    [],
  );

  return { branchOptions, closedCycleOptions };
};
