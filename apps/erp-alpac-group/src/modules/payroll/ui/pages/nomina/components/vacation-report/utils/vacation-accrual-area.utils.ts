import type {
  VacationAccrualAreaRowApi,
  VacationAccrualTotalsApi,
} from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { formatDate } from "@app/shared/utils/string.utils";

export const PLACEHOLDER_DASH = "—";

export function formatVacationBalanceNumber(value: number): string {
  return parseFloat(value.toFixed(2)).toString();
}

function extractDayOfMonth(dateStr?: string): number | null {
  const trimmed = dateStr?.trim();
  if (!trimmed) return null;
  const isoMatch = trimmed.match(/^\d{4}-\d{2}-(\d{2})/);
  if (isoMatch) return Number(isoMatch[1]);
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed.getUTCDate();
}

export function isFirstFortnightPeriod(
  startDate?: string,
  endDate?: string,
): boolean {
  const startDay = extractDayOfMonth(startDate);
  const endDay = extractDayOfMonth(endDate);
  if (endDay === 15) return true;
  if (startDay !== null && startDay >= 16) return false;
  if (startDay === 1 && (endDay === null || endDay <= 15)) return true;
  return false;
}

export type VacationAccrualAreaColumnDef = {
  key: string;
  label: string;
  render: (row: VacationAccrualAreaRowApi) => string | number;
  getValue?: (row: VacationAccrualAreaRowApi) => number;
  getTotal?: (totals: VacationAccrualTotalsApi) => number;
  formatTotal?: (value: number) => string;
};

type NumericKey = Exclude<keyof VacationAccrualTotalsApi, "collaborators">;

const money = (value: number | null, currency: "NIO" | "USD" = "NIO") =>
  value == null
    ? PLACEHOLDER_DASH
    : (formatCurrency(value, currency) ?? PLACEHOLDER_DASH);

const decimals = (value: number | null) =>
  value == null ? PLACEHOLDER_DASH : formatVacationBalanceNumber(value);

function numericColumn(
  key: string,
  label: string,
  field: NumericKey,
  format: (value: number | null) => string | number,
  formatTotal: (value: number) => string,
): VacationAccrualAreaColumnDef {
  return {
    key,
    label,
    render: (row) => format(row[field]),
    getValue: (row) => row[field] ?? 0,
    getTotal: (totals) => totals[field],
    formatTotal,
  };
}

const moneyColumn = (key: string, label: string, field: NumericKey) =>
  numericColumn(key, label, field, money, (value) => money(value));

export const VACATION_ACCRUAL_AREA_COLUMNS: VacationAccrualAreaColumnDef[] = [
  {
    key: "collaborator_code",
    label: "Código de colaborador",
    render: (row) => row.collaborator_code?.trim() || PLACEHOLDER_DASH,
  },
  {
    key: "full_name",
    label: "Nombre completo",
    render: (row) => row.full_name?.trim() || PLACEHOLDER_DASH,
  },
  {
    key: "entry_date",
    label: "Fecha de ingreso",
    render: (row) => formatDate(row.entry_date ?? "") || PLACEHOLDER_DASH,
  },
  moneyColumn("monthly_salary", "Sueldo mensual", "monthly_salary"),
  moneyColumn("antique", "Antigüedad", "antique"),
  moneyColumn("salary_plus_antique", "Salario + antigüedad", "salary_plus_antique"),
  numericColumn(
    "vacation_balance",
    "Saldo vacaciones",
    "vacation_balance",
    (value) => value ?? PLACEHOLDER_DASH,
    formatVacationBalanceNumber,
  ),
  moneyColumn("equivales_quantity", "Equivalente en córdobas", "equivales_quantity"),
  numericColumn(
    "equivales_quantity_in_dollars",
    "Equivalente en dólares",
    "equivales_quantity_in_dollars",
    (value) => money(value, "USD"),
    (value) => money(value, "USD"),
  ),
  numericColumn("agui_days", "Días AGUI", "christmas_bonus_days", decimals, formatVacationBalanceNumber),
  moneyColumn("agui", "AGUI", "christmas_bonus_amount"),
  numericColumn(
    "indem_years",
    "AÑOS INDEM",
    "indemnification_years",
    (value) => value ?? PLACEHOLDER_DASH,
    String,
  ),
  moneyColumn("indem_value", "Valor INDEM", "indemnification_value"),
];

export function getVacationAccrualAreaColumns(
  isFirstPeriod: boolean,
): VacationAccrualAreaColumnDef[] {
  if (!isFirstPeriod) return VACATION_ACCRUAL_AREA_COLUMNS;
  return VACATION_ACCRUAL_AREA_COLUMNS.map((col) =>
    col.key === "monthly_salary"
      ? { ...col, label: "Salario Quincenal" }
      : col,
  );
}

export function formatVacationAccrualAreaTotals(
  totals: VacationAccrualTotalsApi,
  columns: VacationAccrualAreaColumnDef[] = VACATION_ACCRUAL_AREA_COLUMNS,
): Record<string, string> {
  return Object.fromEntries(
    columns.map((col) => [
      col.key,
      col.getTotal && col.formatTotal ? col.formatTotal(col.getTotal(totals)) : "",
    ]),
  );
}

export function rawVacationAccrualAreaTotals(
  totals: VacationAccrualTotalsApi,
  columns: VacationAccrualAreaColumnDef[] = VACATION_ACCRUAL_AREA_COLUMNS,
): Record<string, number | string> {
  return Object.fromEntries(
    columns.map((col) => [col.key, col.getTotal ? col.getTotal(totals) : ""]),
  );
}
