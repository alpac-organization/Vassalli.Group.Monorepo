import type { Workbook } from "exceljs";

const EXCEL_MIME_TYPE =
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9-_]/g, "")
    .toLowerCase();
}

type PeriodFileNameParams = {
  prefix: string;
  branchName?: string | null;
  startDate?: string | null;
  endDate?: string | null;
};

export const buildPeriodFileName = ({
  prefix,
  branchName,
  startDate,
  endDate,
}: PeriodFileNameParams): string =>
  `${prefix}-${slugify(branchName?.trim() || "sin-sucursal")}-` +
  `${slugify(startDate?.trim() || "sin-inicio")}-a-${slugify(endDate?.trim() || "sin-fin")}.xlsx`;

export const buildDatedFileName = (prefix: string, branchName: string): string =>
  `${prefix}-${slugify(branchName)}-${new Date().toISOString().split("T")[0]}.xlsx`;

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export async function downloadWorkbook(
  wb: Workbook,
  fileName: string,
): Promise<void> {
  const buffer = await wb.xlsx.writeBuffer();
  downloadBlob(new Blob([buffer], { type: EXCEL_MIME_TYPE }), fileName);
}
