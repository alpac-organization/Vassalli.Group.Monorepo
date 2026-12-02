import { DataTable } from "@alpac/design-system";
import { settlementsTableColumns } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-table/settlements-table.columns";
import type { SettlementsTableProps } from "@app/modules/payroll/ui/pages/christmas-bonus-management/components/settlements-table/settlements-table.types";

export const SettlementsTable = ({
  data,
  pagination,
  canPay,
  isSelected,
  onToggle,
  onPay,
  onViewDetail,
}: SettlementsTableProps) => {
  const columns = settlementsTableColumns({
    canPay,
    isSelected,
    onToggle,
    onPay,
    onViewDetail,
  });

  return (
    <DataTable
      title="Lista de pagos de aguinaldo"
      data={data}
      columns={columns}
      pagination={pagination}
    />
  );
};
