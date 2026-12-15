import { memo } from "react";
import { Dropdown, useTheme } from "@alpac/design-system";
import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import {
  DROPDOWN_DISABLED_TRIGGER_CLASS,
  payrollTypeOptions,
} from "@app/modules/payroll/ui/pages/nomina/constants/payroll.constants";

export type PayrollBranchOption = { label: string; value: string };

type PayrollBranchTypeFieldsProps = {
  branchOptions: PayrollBranchOption[];
  branch: string | null;
  type: PayrollType | null;
  onBranchChange: (branchId: string) => void;
  onTypeChange: (type: PayrollType) => void;
};

function PayrollBranchTypeFieldsBase({
  branchOptions,
  branch,
  type,
  onBranchChange,
  onTypeChange,
}: PayrollBranchTypeFieldsProps) {
  const { theme } = useTheme();
  const appearance = theme === "dark" ? "dark" : "default";

  return (
    <div className="mt-4 flex flex-col gap-4">
      <Dropdown
        label="Sucursal"
        placeholder="Seleccione una sucursal"
        options={branchOptions}
        value={branch || undefined}
        appearance={appearance}
        labelClassName="text-white!"
        onChange={(value) => onBranchChange(String(value))}
      />
      <Dropdown
        label="Tipo de nómina"
        placeholder="Seleccione tipo de nómina"
        options={payrollTypeOptions}
        value={type || undefined}
        appearance={appearance}
        labelClassName="text-white!"
        className={!branch ? DROPDOWN_DISABLED_TRIGGER_CLASS : undefined}
        onChange={(value) => onTypeChange(value as PayrollType)}
      />
    </div>
  );
}

export const PayrollBranchTypeFields = memo(PayrollBranchTypeFieldsBase);
