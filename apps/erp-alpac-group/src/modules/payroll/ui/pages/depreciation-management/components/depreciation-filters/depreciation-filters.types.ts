import type { EnumType } from "@app/shared/types/enum.type";
import type { DepreciationFilterValues } from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.types";

export type DepreciationFiltersProps = {
  title?: string;
  description: string;
  registerLabel: string;
  branchOptions: EnumType[];
  statusOptions: EnumType[];
  branchId: string;
  onApply: (values: DepreciationFilterValues) => void;
  onClear: () => void;
  onRegister: () => void;
};
