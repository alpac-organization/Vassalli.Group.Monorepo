import { DataTable } from "@alpac/design-system";
import { advancesTableColumns } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-table/advances-table.columns";
import type { AdvancesTableProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-table/advances-table.types";
import { useMemo } from "react";

export const AdvancesTable = ({ data, pagination }: AdvancesTableProps) => {
  const columns = useMemo(() => advancesTableColumns(), []);

  return (
    <DataTable
      title="Lista de adelantos de aguinaldo"
      data={data}
      columns={columns}
      pagination={pagination}
    />
  );
};
