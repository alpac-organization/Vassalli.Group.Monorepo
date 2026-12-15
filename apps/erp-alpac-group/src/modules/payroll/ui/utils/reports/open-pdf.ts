import { pdf, type DocumentProps } from "@react-pdf/renderer";
import type { ReactElement } from "react";

const PDF_URL_LIFETIME_MS = 60_000;

export function openPdfBlob(blob: Blob): void {
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
  setTimeout(() => URL.revokeObjectURL(url), PDF_URL_LIFETIME_MS);
}

export async function openPdfDocument(
  document: ReactElement<DocumentProps>,
): Promise<void> {
  openPdfBlob(await pdf(document).toBlob());
}
