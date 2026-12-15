import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";

export function buildBacReportPeriodLabel(
  startDate?: string,
  endDate?: string,
): string | undefined {
  const start = startDate?.trim();
  const end = endDate?.trim();

  if (!start || !end) return undefined;

  return `Fecha de: ${formatDateToSpanishWords(start)} al ${formatDateToSpanishWords(end)}`;
}
