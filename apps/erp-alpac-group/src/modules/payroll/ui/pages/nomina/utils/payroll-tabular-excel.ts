import { appendExcelLogo } from "@app/modules/payroll/ui/utils/reports/excel-logo";
import {
  C,
  LOGO_MAX_HEIGHT,
  THIN_BORDER,
} from "@app/modules/payroll/ui/utils/reports/excel-theme";
import { downloadWorkbook } from "@app/modules/payroll/ui/utils/reports/report-file";

export type TabularExcelAlign = "left" | "center" | "right";

export type TabularExcelColumn<TRow> = {
  label: string;
  width: number;
  align?: TabularExcelAlign;
  numFmt?: string;
  value: (row: TRow) => string | number;
};

export type ExportTabularPayrollExcelParams<TRow> = {
  sheetName: string;
  title: string;
  branchName?: string;
  periodLabel?: string;
  logoUrl?: string | null;
  fileName: string;
  columns: readonly TabularExcelColumn<TRow>[];
  rows: readonly TRow[];
  totals?: {
    label: string;
    mergeCount: number;
    values: Record<number, string | number>;
  };
};

const HEADER_ROW = 3;

export async function exportTabularPayrollExcel<TRow>({
  sheetName,
  title,
  branchName,
  periodLabel,
  logoUrl,
  fileName,
  columns,
  rows,
  totals,
}: ExportTabularPayrollExcelParams<TRow>): Promise<void> {
  const { Workbook } = await import("exceljs");

  const colCount = columns.length;
  const wb = new Workbook();
  wb.creator = "ALPAC ERP";

  const ws = wb.addWorksheet(sheetName, {
    pageSetup: {
      orientation: "landscape",
      paperSize: 5,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
    views: [{ state: "frozen", ySplit: HEADER_ROW }],
  });

  ws.columns = columns.map((col) => ({ width: col.width }));
  ws.getColumn(colCount + 1).width = 18;

  {
    const fullTitle = branchName ? `${title} - ${branchName}` : title;
    const row = ws.addRow([fullTitle]);
    ws.mergeCells(1, 1, 1, colCount);
    row.height = LOGO_MAX_HEIGHT + 8;
    const cell = row.getCell(1);
    cell.font = { bold: true, size: 14 };
    cell.alignment = { horizontal: "center", vertical: "middle" };
  }

  {
    const row = ws.addRow([periodLabel || "Período no disponible"]);
    ws.mergeCells(2, 1, 2, colCount);
    row.height = 18;
    const cell = row.getCell(1);
    cell.font = { size: 10, color: { argb: C.subtitleText } };
    cell.alignment = { horizontal: "center", vertical: "middle" };
  }

  {
    const row = ws.addRow(columns.map((col) => col.label));
    row.height = 24;
    for (let c = 1; c <= colCount; c += 1) {
      const col = columns[c - 1];
      const cell = row.getCell(c);
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: C.headerBg },
      };
      cell.font = { bold: true, size: 10 };
      cell.alignment = {
        horizontal: col?.align ?? "center",
        vertical: "middle",
        wrapText: true,
      };
      cell.border = THIN_BORDER;
    }
  }

  rows.forEach((item) => {
    const row = ws.addRow(columns.map((col) => col.value(item)));
    row.height = 20;

    columns.forEach((col, index) => {
      const cell = row.getCell(index + 1);
      cell.border = THIN_BORDER;
      cell.font = { size: 9 };
      cell.alignment = {
        vertical: "middle",
        horizontal: col.align ?? "left",
      };
      if (col.numFmt) {
        cell.numFmt = col.numFmt;
      }
    });
  });

  if (totals) {
    const rowValues: (string | number)[] = columns.map((_, index) => {
      if (index === 0) return totals.label;
      if (index < totals.mergeCount) return "";
      return totals.values[index] ?? "";
    });

    const row = ws.addRow(rowValues);
    row.height = 22;

    columns.forEach((col, index) => {
      const cell = row.getCell(index + 1);
      cell.border = THIN_BORDER;
      cell.font = { bold: true, size: 9, color: { argb: C.globalText } };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: C.globalBg },
      };
      cell.alignment = {
        vertical: "middle",
        horizontal: index < totals.mergeCount ? "left" : (col.align ?? "right"),
      };
      if (col.numFmt && index >= totals.mergeCount && totals.values[index] !== undefined) {
        cell.numFmt = col.numFmt;
      }
    });

    if (totals.mergeCount > 1) {
      ws.mergeCells(row.number, 1, row.number, totals.mergeCount);
    }
  }

  await appendExcelLogo(wb, ws, logoUrl, colCount);

  await downloadWorkbook(wb, fileName);
}
