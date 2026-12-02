import { DataTable } from "@alpac/design-system";
import { useMemo } from "react";
import { periodsTableColumns } from "@app/modules/payroll/ui/pages/depreciation-management/components/periods-table/periods-table.columns";
import type { PeriodsTableProps } from "@app/modules/payroll/ui/pages/depreciation-management/components/periods-table/periods-table.types";

export const PeriodsTable = ({
  data,
  pagination,
  onViewDetail,
  onClosePeriod,
}: PeriodsTableProps) => {
  const columns = useMemo(
    () => periodsTableColumns({ onViewDetail, onClosePeriod }),
    [onViewDetail, onClosePeriod],
  );

  return (
    <DataTable
      title="Lista de períodos de depreciación"
      data={data}
      columns={columns}
      pagination={pagination}
    />
  );
};
