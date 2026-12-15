import { CONTRACT_CURRENCY_SYMBOLS } from "@app/modules/finance/domain/enums/contract-currency.enum";

import type { ContractDocumentInput } from "@app/modules/finance/domain/ApiContract/requests/contract-requests/create-contract.request";
import type { ContractCurrencyType } from "@app/modules/finance/domain/enums/contract-currency.enum";

/** Límite del PDF que se acepta por contrato (10 MB). */
export const MAX_CONTRACT_PDF_BYTES = 10 * 1024 * 1024;

export const CONTRACT_PDF_ACCEPT = ".pdf,application/pdf";

export const isPdfFile = (file: File): boolean =>
  file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

export const formatFileSize = (bytes: number | null | undefined): string => {
  if (bytes == null) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = String(reader.result ?? "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64 ?? "");
    };
    reader.onerror = () =>
      reject(new Error("No se pudo leer el archivo seleccionado."));
    reader.readAsDataURL(file);
  });

export const fileToContractDocument = async (
  file: File,
): Promise<ContractDocumentInput> => ({
  file_name: file.name,
  content_type: file.type || "application/pdf",
  size_bytes: file.size,
  file_base64: await fileToBase64(file),
});

export const downloadContractFile = (
  blob: Blob,
  fileName: string,
): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

export const formatContractAmount = (
  amount: number,
  currency: ContractCurrencyType,
): string => {
  const formatted = new Intl.NumberFormat("es-NI", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);

  return `${CONTRACT_CURRENCY_SYMBOLS[currency]} ${formatted}`;
};

/** Fecha ISO (YYYY-MM-DD) del día de hoy. */
export const todayIsoDate = (): string => new Date().toISOString().slice(0, 10);

/** Suma años a una fecha ISO conservando el formato YYYY-MM-DD. */
export const addYearsToIsoDate = (value: string, years: number): string => {
  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return value;

  const date = new Date(Date.UTC(year + years, month - 1, day, 12));

  return date.toISOString().slice(0, 10);
};

/** Día siguiente a una fecha ISO. */
export const nextDayIsoDate = (value: string): string => {
  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return value;

  const date = new Date(Date.UTC(year, month - 1, day + 1, 12));

  return date.toISOString().slice(0, 10);
};
