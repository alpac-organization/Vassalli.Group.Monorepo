import { getDeductionPaymentStatusLabel } from "@app/modules/payroll/domain/enums/deduction-enums/deduction-payment-status.enum";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { toDateOnlyValue } from "@app/shared/utils/date.utils";
import { formatDate } from "@app/shared/utils/string.utils";

export const EXCEL_MONEY_FMT = '#,##0.00;[Red]-#,##0.00; "-"';
export const EXCEL_NUM_FMT = "#,##0.00";

const NUMBER_FORMATTER_NI = new Intl.NumberFormat("es-NI", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatIsoDateToDmy(value?: string | null): string {
  const iso = toDateOnlyValue(value);
  return iso ? formatDate(iso) : value?.trim() || "—";
}

export function formatNumberNi(value: number): string {
  return NUMBER_FORMATTER_NI.format(value);
}

export function formatMoneyNi(value: number): string {
  return formatCurrency(value, "NIO");
}

export function formatPaymentStatusLabel(
  status?: string | number | null,
): string {
  if (status === null || status === undefined || status === "") return "—";
  return getDeductionPaymentStatusLabel(status);
}

export function buildPeriodSubtitle(startDate?: string, endDate?: string): string {
  if (!startDate || !endDate) return "";
  return `Período: ${formatIsoDateToDmy(startDate)} - ${formatIsoDateToDmy(endDate)}`;
}
