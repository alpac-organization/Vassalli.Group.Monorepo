import { getCycleRangeLabel } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-cycle.utils";
import { ChristmasBonusAdvanceStatusEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-advance-status.enum";
import { ChristmasBonusSettlementStatusEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-status.enum";
import { ChristmasBonusSettlementTypeEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";
import type { AdvancesFilterFormValues } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-filters/advances-filters.types";
import type { SettlementsFilterFormValues } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-filters/settlements-filters.types";
import type { ChristmasBonusFilterItem } from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-reports.types";

const enumLabel = (
  catalog: Record<string, { label: string }>,
  key: string,
): string => catalog[key]?.label ?? key;

const withValue = (
  key: string,
  label: string,
  value: string | undefined | null,
): ChristmasBonusFilterItem[] => {
  const text = value?.trim();
  return text ? [{ key, label, value: text }] : [];
};

type BranchSource = {
  branchId?: string;
  branchLabel?: string;
};

const branchItem = ({
  branchId,
  branchLabel,
}: BranchSource): ChristmasBonusFilterItem[] =>
  branchId ? withValue("branch", "Sucursal", branchLabel ?? branchId) : [];

export const buildSettlementsFilterItems = (
  filters: SettlementsFilterFormValues,
  branch: BranchSource,
): ChristmasBonusFilterItem[] => [
  ...branchItem(branch),
  ...withValue("full_name", "Nombre", filters.full_name),
  ...withValue("identification", "Identificación", filters.identification_number),
  ...(filters.period_end_year !== "all"
    ? withValue(
        "cycle",
        "Ciclo",
        getCycleRangeLabel(Number(filters.period_end_year)),
      )
    : []),
  ...(filters.type !== "all"
    ? withValue(
        "type",
        "Tipo",
        enumLabel(ChristmasBonusSettlementTypeEnum, filters.type),
      )
    : []),
  ...(filters.status !== "all"
    ? withValue(
        "status",
        "Estado",
        enumLabel(ChristmasBonusSettlementStatusEnum, filters.status),
      )
    : []),
];

export const buildAdvancesFilterItems = (
  filters: AdvancesFilterFormValues,
  branch: BranchSource,
): ChristmasBonusFilterItem[] => [
  ...withValue(
    "cycle",
    "Ciclo",
    getCycleRangeLabel(Number(filters.period_end_year)),
  ),
  ...branchItem(branch),
  ...withValue("full_name", "Nombre", filters.full_name),
  ...withValue("identification", "Identificación", filters.identification_number),
  ...(filters.status !== "all"
    ? withValue(
        "status",
        "Estado",
        enumLabel(ChristmasBonusAdvanceStatusEnum, filters.status),
      )
    : []),
];

export const splitFilterItems = (
  items: ChristmasBonusFilterItem[],
  appliesTo: readonly string[],
) => ({
  appliedFilters: items.filter((item) => appliesTo.includes(item.key)),
  ignoredFilters: items.filter((item) => !appliesTo.includes(item.key)),
});
