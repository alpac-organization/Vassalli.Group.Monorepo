import { DataTable } from "@alpac/design-system";
import { settlementsTableColumns } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-table/settlements-table.columns";
import type { SettlementsTableProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-table/settlements-table.types";
import { useMemo } from "react";

export const SettlementsTable = ({ data, pagination }: SettlementsTableProps) => {
  const columns = useMemo(() => settlementsTableColumns(), []);

  return (
    <DataTable
      title="Lista de pagos de aguinaldo"
      data={data}
      columns={columns}
      pagination={pagination}
    />
  );
};
