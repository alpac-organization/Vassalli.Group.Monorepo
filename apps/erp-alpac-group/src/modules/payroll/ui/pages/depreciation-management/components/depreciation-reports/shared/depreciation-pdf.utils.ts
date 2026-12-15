import dayjs from "dayjs";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import type { PdfDocumentMeta } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/shared/depreciation-pdf.types";
import { openPdfDocument } from "@app/modules/payroll/ui/utils/reports/open-pdf";

export const openPdfInNewTab = openPdfDocument;

export const buildPdfMeta = (filterLines: string[]): PdfDocumentMeta => ({
  companyName: useUserStore.getState().companyName,
  logoUrl: useCompanyStore.getState().urlImage,
  generatedAt: dayjs().format("DD/MM/YYYY HH:mm"),
  filterLines,
});

export const buildFilterLines = (
  entries: Array<[label: string, value?: string | null]>,
): string[] => {
  const applied = entries
    .filter(([, value]) => Boolean(value))
    .map(([label, value]) => `${label}: ${value}`);

  return applied.length > 0 ? [applied.join("  ·  ")] : ["Sin filtros adicionales"];
};
