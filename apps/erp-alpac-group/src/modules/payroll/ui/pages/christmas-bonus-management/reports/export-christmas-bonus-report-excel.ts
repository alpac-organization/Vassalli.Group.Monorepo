import {
  C,
  THIN_BORDER,
} from "@app/modules/payroll/ui/pages/nomina/components/payroll-excel/constants/excel-constants";
import type {
  ChristmasBonusReportData,
  ReportCell,
  ReportColumn,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-report.utils";
import {
  appendCompanyLogo,
  downloadWorkbook,
  setupSheetHeader,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/utils/export-christmas-bonus-excel";
import type { Worksheet } from "exceljs";

const NUMBER_FORMATS = {
  money: "#,##0.00;[Red]-#,##0.00;0.00",
  number: "#,##0.##",
} as const;

function addRow(
  ws: Worksheet,
  columns: ReportColumn[],
  cells: ReportCell[],
  style: "body" | "header" | "totals" = "body",
): void {
  const row = ws.addRow(cells.map((value) => value ?? ""));

  columns.forEach((column, index) => {
    const cell = row.getCell(index + 1);
    cell.border = THIN_BORDER;
    cell.font = { size: 9, bold: style !== "body" };
    if (column.type && style !== "header") {
      cell.numFmt = NUMBER_FORMATS[column.type];
    }
    if (style !== "body") {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: style === "header" ? C.headerBg : C.globalBg },
      };
    }
  });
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

  await appendCompanyLogo(wb, ws, logoUrl, report.columns.length);
  await downloadWorkbook(wb, `${report.fileName}.xlsx`);
}
