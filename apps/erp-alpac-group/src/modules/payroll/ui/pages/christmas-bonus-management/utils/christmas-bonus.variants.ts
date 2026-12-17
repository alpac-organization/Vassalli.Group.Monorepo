import { ChristmasBonusAdvanceStatusEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-advance-status.enum";
import { ChristmasBonusSettlementStatusEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-status.enum";
import { ChristmasBonusSettlementTypeEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";
import type { AdvancesFilterFormValues } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-filters/advances-filters.types";
import type { SettlementsFilterFormValues } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-filters/settlements-filters.types";
import { getCurrentCycleEndYear } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/christmas-bonus-cycle.utils";
import { resolveEnumValue } from "@app/shared/utils/enum.utils";
import { getMappedOptionList } from "@app/shared/utils/values.utils";

export {
  disciplinaryDropdownClassName as christmasBonusDropdownClassName,
  disciplinaryInputClassName as christmasBonusInputClassName,
  disciplinaryLabelClassName as christmasBonusLabelClassName,
  disciplinaryPrimaryButtonClassName as christmasBonusPrimaryButtonClassName,
  disciplinarySecondaryButtonClassName as christmasBonusSecondaryButtonClassName,
} from "@app/modules/payroll/ui/pages/disciplinary-management/utils/disciplinary-managment.variants";

export const CHRISTMAS_BONUS_PAGE_SIZE = 10;

export const ADVANCES_DEFAULT_FILTERS: AdvancesFilterFormValues = {
  full_name: "",
  identification_number: "",
  branch_id: "all",
  period_end_year: String(getCurrentCycleEndYear()),
  status: "all",
};

export const SETTLEMENTS_DEFAULT_FILTERS: SettlementsFilterFormValues = {
  full_name: "",
  identification_number: "",
  branch_id: "all",
  period_end_year: "all",
  type: "all",
  status: "all",
};

export const CHRISTMAS_BONUS_ADVANCE_STATUS_FILTER_OPTIONS = getMappedOptionList({
  list: Object.entries(ChristmasBonusAdvanceStatusEnum),
  label: ([, item]) => item.label,
  value: ([key]) => key,
  allLabel: "Todos los estados",
});

export const CHRISTMAS_BONUS_SETTLEMENT_STATUS_FILTER_OPTIONS = getMappedOptionList({
  list: Object.entries(ChristmasBonusSettlementStatusEnum),
  label: ([, item]) => item.label,
  value: ([key]) => key,
  allLabel: "Todos los estados",
});

export const CHRISTMAS_BONUS_SETTLEMENT_TYPE_FILTER_OPTIONS = getMappedOptionList({
  list: Object.entries(ChristmasBonusSettlementTypeEnum),
  label: ([, item]) => item.label,
  value: ([key]) => key,
  allLabel: "Todos los tipos",
});

const DEFAULT_BADGE_CLASS =
  "bg-slate-100! text-slate-700! dark:bg-slate-700/50! dark:text-slate-300!";

const AdvanceStatusBadgeClassByKey: Record<string, string> = {
  Pending: "bg-amber-100! text-amber-800! dark:bg-amber-900/40! dark:text-amber-200!",
  Approved: "bg-sky-100! text-sky-800! dark:bg-sky-900/40! dark:text-sky-200!",
  Paid: "bg-emerald-100! text-emerald-800! dark:bg-emerald-900/40! dark:text-emerald-200!",
  Cancelled: "bg-rose-100! text-rose-800! dark:bg-rose-900/40! dark:text-rose-200!",
};

const AdvanceStatusBadgeClassByValue: Record<number, string> = {
  1: AdvanceStatusBadgeClassByKey.Pending,
  2: AdvanceStatusBadgeClassByKey.Approved,
  3: AdvanceStatusBadgeClassByKey.Paid,
  4: AdvanceStatusBadgeClassByKey.Cancelled,
};

const SettlementStatusBadgeClassByKey: Record<string, string> = {
  Calculated: "bg-amber-100! text-amber-800! dark:bg-amber-900/40! dark:text-amber-200!",
  Paid: "bg-emerald-100! text-emerald-800! dark:bg-emerald-900/40! dark:text-emerald-200!",
};

const SettlementStatusBadgeClassByValue: Record<number, string> = {
  1: SettlementStatusBadgeClassByKey.Calculated,
  2: SettlementStatusBadgeClassByKey.Paid,
};

const SettlementTypeBadgeClassByKey: Record<string, string> = {
  Annual: "bg-sky-100! text-sky-800! dark:bg-sky-900/40! dark:text-sky-200!",
  EmploymentTermination: "bg-violet-100! text-violet-800! dark:bg-violet-900/40! dark:text-violet-200!",
};

const SettlementTypeBadgeClassByValue: Record<number, string> = {
  1: SettlementTypeBadgeClassByKey.Annual,
  2: SettlementTypeBadgeClassByKey.EmploymentTermination,
};

export const getChristmasBonusAdvanceStatusBadgeClass = (
  value: string | number | null | undefined,
): string =>
  resolveEnumValue(
    value,
    AdvanceStatusBadgeClassByKey,
    AdvanceStatusBadgeClassByValue,
    DEFAULT_BADGE_CLASS,
  );

export const getChristmasBonusSettlementStatusBadgeClass = (
  value: string | number | null | undefined,
): string =>
  resolveEnumValue(
    value,
    SettlementStatusBadgeClassByKey,
    SettlementStatusBadgeClassByValue,
    DEFAULT_BADGE_CLASS,
  );

export const getChristmasBonusSettlementTypeBadgeClass = (
  value: string | number | null | undefined,
): string =>
  resolveEnumValue(
    value,
    SettlementTypeBadgeClassByKey,
    SettlementTypeBadgeClassByValue,
    DEFAULT_BADGE_CLASS,
  );
