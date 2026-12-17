export const EXCEL_MONEY_FMT = '#,##0.00;[Red]-#,##0.00; "-"';
export const EXCEL_NUM_FMT = "#,##0.00";

const NUMBER_FORMATTER_NI = new Intl.NumberFormat("es-NI", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatIsoDateToDmy(value?: string | null): string {
  if (!value) return "—";
  const trimmed = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (!match) return trimmed;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatNumberNi(value: number): string {
  return NUMBER_FORMATTER_NI.format(value);
}

export function formatMoneyNi(value: number, currency = "C$"): string {
  return `${currency} ${NUMBER_FORMATTER_NI.format(value)}`;
}

export function formatPaymentStatusLabel(status?: string | null): string {
  switch (status) {
    case "Paid":
      return "Pagado";
    case "Pending":
      return "Pendiente";
    case "Held":
      return "Cheque Retenido";
    default:
      return "—";
  }
}

export function buildPeriodSubtitle(startDate?: string, endDate?: string): string {
  if (!startDate || !endDate) return "";
  return `Período: ${formatIsoDateToDmy(startDate)} - ${formatIsoDateToDmy(endDate)}`;
}
