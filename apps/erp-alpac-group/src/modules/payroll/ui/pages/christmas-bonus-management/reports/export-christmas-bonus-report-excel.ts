import { C, THIN_BORDER } from "@app/modules/payroll/ui/utils/reports/excel-theme";
import type {
  ChristmasBonusReportData,
  ReportCell,
  ReportColumn,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-report.utils";
import { appendExcelLogo } from "@app/modules/payroll/ui/utils/reports/excel-logo";
import { downloadWorkbook } from "@app/modules/payroll/ui/utils/reports/report-file";
import { setupSheetHeader } from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/export-christmas-bonus-excel";
import type { Worksheet } from "exceljs";

const NUMBER_FORMATS = {
  money: "#,##0.00;[Red]-#,##0.00;0.00",
  number: "#,##0.####",
} as const;

type RowStyle = "body" | "header" | "footer" | "totals";

const ROW_FILLS: Partial<Record<RowStyle, string>> = {
  header: C.headerBg,
  footer: C.headerBg,
  totals: C.globalBg,
};

function addRow(
  ws: Worksheet,
  columns: ReportColumn[],
  cells: ReportCell[],
  style: RowStyle = "body",
): void {
  const row = ws.addRow(cells.map((value) => value ?? ""));

  columns.forEach((column, index) => {
    const cell = row.getCell(index + 1);
    const fill = ROW_FILLS[style];
    cell.border = THIN_BORDER;
    cell.font = { size: 9, bold: style !== "body" };
    cell.alignment = {
      vertical: "middle",
      horizontal: column.type && style !== "header" ? "right" : "left",
    };
    if (column.type && style !== "header") {
      cell.numFmt = NUMBER_FORMATS[column.type];
    }
    if (fill) {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: fill } };
    }
  });
}

function addGroupTitle(ws: Worksheet, title: string, colCount: number): void {
  const row = ws.addRow([title]);
  ws.mergeCells(row.number, 1, row.number, colCount);
  row.height = 18;
  const cell = row.getCell(1);
  cell.font = { bold: true, size: 10, color: { argb: C.areaHeaderText } };
  cell.alignment = { vertical: "middle" };
  cell.border = THIN_BORDER;
  cell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: C.areaTotalsBg },
  };
}

export async function exportChristmasBonusReportExcel(
  report: ChristmasBonusReportData,
  logoUrl?: string | null,
): Promise<void> {
  const { Workbook } = await import("exceljs");
  const wb = new Workbook();
  wb.creator = "ALPAC ERP";

  const ws = wb.addWorksheet("Aguinaldo", {
    pageSetup: {
      orientation: "landscape",
      paperSize: 5,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      printTitlesRow: "3:3",
    },
    views: [{ state: "frozen", ySplit: 3 }],
  });

  setupSheetHeader(
    ws,
    report.columns.map((column) => ({ ...column, key: column.label })),
    report.title,
    report.subtitle,
  );
  report.rows.forEach((cells) => addRow(ws, report.columns, cells));

  report.groups?.forEach((group) => {
    addGroupTitle(ws, group.title, report.columns.length);
    group.rows.forEach((cells) => addRow(ws, report.columns, cells));
    if (group.footer) addRow(ws, report.columns, group.footer, "footer");
  });

  if (report.totals) addRow(ws, report.columns, report.totals, "totals");

  if (report.summary) {
    const { title, columns, rows } = report.summary;
    ws.addRow([]);
    ws.addRow([title]).font = { bold: true, size: 11 };
    addRow(
      ws,
      columns,
      columns.map((column) => column.label),
      "header",
    );
    rows.forEach((cells) => addRow(ws, columns, cells));
  }

  await appendExcelLogo(wb, ws, logoUrl, report.columns.length);
  await downloadWorkbook(wb, `${report.fileName}.xlsx`);
}
