import { pdf, type DocumentProps } from "@react-pdf/renderer";
import dayjs from "dayjs";
import type { ReactElement } from "react";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { useUserStore } from "@app/shared/stores/useUserStore";
import type { PdfDocumentMeta } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/shared/depreciation-pdf.types";

export const openPdfInNewTab = async (
  document: ReactElement<DocumentProps>,
): Promise<void> => {
  const blob = await pdf(document).toBlob();
  window.open(URL.createObjectURL(blob), "_blank");
};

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
