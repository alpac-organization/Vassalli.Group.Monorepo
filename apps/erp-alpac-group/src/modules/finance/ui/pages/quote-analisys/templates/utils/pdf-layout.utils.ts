import {
  PROVIDERS_TOTAL_WIDTH,
  QUALITATIVE_PROVIDERS_WIDTH,
  type QuoteAnalysisPdfPalette,
  type QuoteAnalysisPdfProviderColor,
} from "@app/modules/finance/ui/pages/quote-analisys/templates/constants/quote-analysis-report";
import type { QuoteAnalysisPdfSupplier } from "@app/modules/finance/ui/pages/quote-analisys/templates/types/quote-analysis.types";

const PROVIDERS_WIDTH_PCT = Number.parseFloat(PROVIDERS_TOTAL_WIDTH);
const QUALITATIVE_WIDTH_PCT = Number.parseFloat(QUALITATIVE_PROVIDERS_WIDTH);

export const SUPPLIERS_PER_PAGE_CHUNK = 3;

export const SUPPLIER_ROWS_PER_PAGE = 2;

export const ITEMS_PER_PAGE = 4;

export function chunkArray<T>(items: T[], size: number): T[][] {
  const chunkSize = Math.max(size, 1);
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += chunkSize) {
    chunks.push(items.slice(i, i + chunkSize));
  }
  return chunks;
}

export function chunkSuppliers(
  suppliers: QuoteAnalysisPdfSupplier[],
  size = SUPPLIERS_PER_PAGE_CHUNK,
): QuoteAnalysisPdfSupplier[][] {
  const chunks = chunkArray(suppliers, size);
  return chunks.length > 0 ? chunks : [[]];
}

export function getProviderBlockWidth(supplierCount: number): string {
  const count = Math.max(supplierCount, 1);
  return `${PROVIDERS_WIDTH_PCT / count}%`;
}

export function getProviderHeaderColor(
  index: number,
  palette: QuoteAnalysisPdfPalette,
): QuoteAnalysisPdfProviderColor {
  return palette.providerHeaders[index % palette.providerHeaders.length];
}

export function getQualitativeProviderWidth(supplierCount: number): string {
  const count = Math.max(supplierCount, 1);
  return `${QUALITATIVE_WIDTH_PCT / count}%`;
}
