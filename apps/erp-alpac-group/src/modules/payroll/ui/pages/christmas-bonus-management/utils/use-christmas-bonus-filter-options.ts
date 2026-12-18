import { useCallback, useMemo } from "react";
import { useCompanies } from "@app/modules/auth/ui/hooks/useCompanies";
import { useChristmasBonusCycles } from "@app/modules/payroll/ui/hooks/christmas-bonus/useChristmasBonusSettlement";
import {
  getClosedCycleYears,
  getCurrentCycleEndYear,
  getCycleRangeLabel,
  getLastClosedCycleYear,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-cycle.utils";
import { useUserStore } from "@app/shared/stores/useUserStore";
import { getMappedOptionList } from "@app/shared/utils/values.utils";

export const useChristmasBonusFilterOptions = () => {
  const { companyId, moduleCode } = useUserStore();
  const GetCycles = useChristmasBonusCycles(companyId, moduleCode);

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

  const cycles = useMemo(() => {
    if (GetCycles.data?.length) {
      return GetCycles.data.map((cycle) => ({
        year: cycle.end_year,
        isOpen: !cycle.is_closed,
      }));
    }

    const currentYear = getCurrentCycleEndYear();
    const lastClosedYear = getLastClosedCycleYear();
    return [
      ...(currentYear > lastClosedYear ? [{ year: currentYear, isOpen: true }] : []),
      ...getClosedCycleYears().map((year) => ({ year, isOpen: false })),
    ];
  }, [GetCycles.data]);

  const toCycleOptionList = useCallback(
    (allLabel?: string) =>
      getMappedOptionList({
        list: cycles,
        label: ({ year, isOpen }) =>
          isOpen
            ? `${getCycleRangeLabel(year)} · en curso`
            : getCycleRangeLabel(year),
        value: ({ year }) => String(year),
        allLabel,
      }),
    [cycles],
  );

  const cycleOptions = useMemo(
    () => toCycleOptionList("Todos los ciclos"),
    [toCycleOptionList],
  );
  const advanceCycleOptions = useMemo(
    () => toCycleOptionList(),
    [toCycleOptionList],
  );

  return { branchOptions, cycleOptions, advanceCycleOptions };
};
