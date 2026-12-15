import dayjs from "dayjs";
import type {
  DepreciationItemApi,
  DepreciationMonthReport,
} from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import type { PdfDocumentMeta } from "@app/modules/payroll/ui/pages/nomina/components/depreciation-report/shared/depreciation-pdf.types";
import { formatCurrency } from "@app/shared/utils/currency.utils";

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;

export const getMonthName = (month: number): string =>
  MONTH_NAMES[month - 1] ?? String(month);

export const formatPeriodLabel = (year: number, month: number): string =>
  `${getMonthName(month)} ${year}`;

export const formatNio = (value: number): string => formatCurrency(value, "NIO");

export const formatOriginalAmount = (item: DepreciationItemApi): string =>
  formatCurrency(item.original_amount, item.original_currency);

export const formatExchangeRate = (rate: number | null): string =>
  rate ? rate.toFixed(4) : "—";

export const projectedNote = (report: DepreciationMonthReport): string | null =>
  report.is_current_month
    ? "Mes en curso: montos proyectados, pueden cambiar hasta el cierre del mes."
    : null;

export const buildFilterLines = (
  entries: Array<[label: string, value?: string | null]>,
): string[] => {
  const applied = entries
    .filter(([, value]) => Boolean(value))
    .map(([label, value]) => `${label}: ${value}`);

  return applied.length > 0
    ? [applied.join("  ·  ")]
    : ["Sin filtros adicionales"];
};

export const buildPdfMeta = (
  companyName: string,
  logoUrl: string | null | undefined,
  filterLines: string[],
): PdfDocumentMeta => ({
  companyName,
  logoUrl,
  generatedAt: dayjs().format("DD/MM/YYYY HH:mm"),
  filterLines,
});
