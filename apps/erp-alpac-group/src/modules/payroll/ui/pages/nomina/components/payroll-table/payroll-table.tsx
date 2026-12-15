import { useMemo, memo } from "react";
import {
  DataTable,
  Pagination,
  DataTableColumnVisibility,
} from "@alpac/design-system";
import type { PayrollTableProps } from "@app/modules/payroll/ui/pages/nomina/components/payroll-table/types/payroll-table.types";

const ClickableDataTable = DataTable as any;

function PayrollTableBase({
  rows,
  columns,
  currentPage,
  pageSize,
  totalRecords,
  visibleKeys,
  onVisibleKeysChange,
  onPageChange,
  onRowDoubleClick,
  isPending,
}: PayrollTableProps) {
  const activeColumns = useMemo(
    () => columns.filter((col) => visibleKeys.includes(col.key as string)),
    [columns, visibleKeys],
  );

  const visibilityOptions = useMemo(
    () => columns.map((c) => ({ value: c.key as string, label: c.label })),
    [columns],
  );

  return (
    <ClickableDataTable
      title="Listado de Nomina"
      data={rows}
      columns={activeColumns}
      onRowDoubleClick={onRowDoubleClick}
      toolbarEnd={
        <DataTableColumnVisibility
          options={visibilityOptions}
          selectedValues={visibleKeys}
          onChange={onVisibleKeysChange}
        />
      }
      pagination={
        <Pagination
          currentPage={currentPage}
          pageSize={pageSize}
          totalRecords={totalRecords}
          onPageChange={onPageChange}
          disabled={isPending}
        />
      }
    />
  );
}

export const PayrollTable = memo(PayrollTableBase);
