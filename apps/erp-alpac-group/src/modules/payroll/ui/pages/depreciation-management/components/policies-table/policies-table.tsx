import { DataTable } from "@alpac/design-system";
import { useMemo } from "react";
import { policiesTableColumns } from "@app/modules/payroll/ui/pages/depreciation-management/components/policies-table/policies-table.columns";
import type { PoliciesTableProps } from "@app/modules/payroll/ui/pages/depreciation-management/components/policies-table/policies-table.types";
import { POLICY_STATUS } from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import { getPolicyStatus } from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.utils";

export const PoliciesTable = ({
  data,
  isLoading = false,
  pagination,
  onEdit,
}: PoliciesTableProps) => {
  const hasEditablePolicies = useMemo(
    () => data.some((policy) => getPolicyStatus(policy) !== POLICY_STATUS.ENDED),
    [data],
  );

  const columns = useMemo(
    () => policiesTableColumns({ onEdit }, hasEditablePolicies),
    [onEdit, hasEditablePolicies],
  );

  return (
    <DataTable
      title="Lista de políticas de depreciación"
      data={data}
      columns={columns}
      isLoading={isLoading}
      pagination={pagination}
    />
  );
};
