import { useMemo } from "react";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { getMappedOptionList } from "@app/shared/utils/values.utils";

const YEARS_BACK = 5;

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

  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = Array.from(
      { length: YEARS_BACK + 2 },
      (_, index) => currentYear + 1 - index,
    );

    return getMappedOptionList({
      list: years,
      label: (year) => String(year),
      value: (year) => String(year),
      allLabel: "Todos los ciclos",
    });
  }, []);

  return { branchOptions, yearOptions };
};
