import type { VacationControlAreaRow, VacationControlAreaTotals } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/types/vacation-control-area.types";
import {
  formatBalanceValue,
  formatPermissionDaysForTable,
  formatPermissionEndTime,
  formatPermissionPeriod,
  formatPermissionStartTime,
  formatPermissionStatus,
  formatPermissionType,
} from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/utils/vacation-control.utils";

const PLACEHOLDER_DASH = "—";

export type VacationControlAreaColumnDef = {
  key: string;
  label: string;
  render: (row: VacationControlAreaRow) => string;
};

export const VACATION_CONTROL_AREA_COLUMNS: VacationControlAreaColumnDef[] = [
  {
    key: "collaborator_code",
    label: "Código",
    render: (row) => row.collaborator_code || PLACEHOLDER_DASH,
  },
  {
    key: "collaborator_fullname",
    label: "Nombre completo",
    render: (row) => row.collaborator_fullname || PLACEHOLDER_DASH,
  },
  {
    key: "beginning_balance",
    label: "Saldo Inicial",
    render: (row) =>
      row.show_balances
        ? formatBalanceValue(row.beginning_balance)
        : PLACEHOLDER_DASH,
  },
  {
    key: "final_balance",
    label: "Saldo Final",
    render: (row) =>
      row.show_balances
        ? formatBalanceValue(row.final_balance)
        : PLACEHOLDER_DASH,
  },
  {
    key: "permission_type",
    label: "Tipo",
    render: (row) =>
      row.permission
        ? formatPermissionType(row.permission.type)
        : PLACEHOLDER_DASH,
  },
  {
    key: "permission_period",
    label: "Fecha de Permiso",
    render: (row) =>
      row.permission
        ? formatPermissionPeriod(
            row.permission.start_date,
            row.permission.end_date,
          )
        : PLACEHOLDER_DASH,
  },
  {
    key: "permission_start_time",
    label: "Hora inicio",
    render: (row) =>
      row.permission
        ? formatPermissionStartTime(row.permission)
        : PLACEHOLDER_DASH,
  },
  {
    key: "permission_end_time",
    label: "Hora fin",
    render: (row) =>
      row.permission
        ? formatPermissionEndTime(row.permission)
        : PLACEHOLDER_DASH,
  },
  {
    key: "permission_days",
    label: "Días",
    render: (row) =>
      row.permission
        ? formatPermissionDaysForTable(row.permission)
        : PLACEHOLDER_DASH,
  },
  {
    key: "permission_status",
    label: "Estado",
    render: (row) =>
      row.permission
        ? formatPermissionStatus(row.permission.status)
        : PLACEHOLDER_DASH,
  },
];

export function getVacationControlAreaTotalForColumn(
  totals: VacationControlAreaTotals,
  columnKey: string,
): string {
  if (columnKey === "beginning_balance") return totals.beginning_balance;
  if (columnKey === "final_balance") return totals.final_balance;
  if (columnKey === "permission_days") return totals.days;
  return "";
}
