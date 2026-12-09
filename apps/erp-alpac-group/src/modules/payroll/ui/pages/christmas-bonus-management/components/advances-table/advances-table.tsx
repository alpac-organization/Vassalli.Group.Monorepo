import { DataTable } from "@alpac/design-system";
import { advancesTableColumns } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-table/advances-table.columns";
import type { AdvancesTableProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/advances-table/advances-table.types";

export const AdvancesTable = ({
  data,
  pagination,
  ...actions
}: AdvancesTableProps) => {
  const columns = advancesTableColumns(actions);

  return (
    <DataTable
      title="Lista de adelantos de aguinaldo"
      data={data}
      columns={columns}
      pagination={pagination}
    />
  );
};
