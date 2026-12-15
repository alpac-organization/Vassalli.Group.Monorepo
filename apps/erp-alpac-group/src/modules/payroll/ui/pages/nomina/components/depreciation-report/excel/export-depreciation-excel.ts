import type { Row, Worksheet } from "exceljs";
import type {
  DepreciationItemApi,
  DepreciationMonthReport,
} from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import {
  formatPeriodLabel,
  projectedNote,
} from "@app/modules/payroll/ui/pages/nomina/components/depreciation-report/utils/depreciation-report.utils";
import { appendExcelLogo } from "@app/modules/payroll/ui/utils/reports/excel-logo";
import {
  C,
  LOGO_MAX_HEIGHT,
  THIN_BORDER,
} from "@app/modules/payroll/ui/utils/reports/excel-theme";
import { downloadWorkbook, slugify } from "@app/modules/payroll/ui/utils/reports/report-file";

const MONEY_FORMAT = '#,##0.00;[Red]-#,##0.00; "-"';
const RATE_FORMAT = "#,##0.0000";

type Column<T> = {
  label: string;
  width: number;
  value: (row: T) => string | number | null;
  numFmt?: string;
};

type ExcelSection<T> = {
  columns: Column<T>[];
  rows: T[];
  totals?: (string | number | null)[];
};

type BaseExportParams = {
  branchName?: string;
  filterLines: string[];
  logoUrl?: string | null;
};

const writeTitle = (ws: Worksheet, text: string, colCount: number, height: number, bold = true) => {
  const row = ws.addRow([text]);
  ws.mergeCells(row.number, 1, row.number, colCount);
  row.height = height;
  const cell = row.getCell(1);
  cell.font = bold ? { bold: true, size: 14 } : { size: 10, color: { argb: C.subtitleText } };
  cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
};

const styleRow = (row: Row, colCount: number, header = false, total = false) => {
  for (let c = 1; c <= colCount; c += 1) {
    const cell = row.getCell(c);
    cell.border = THIN_BORDER;
    if (header) {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: C.headerBg } };
      cell.font = { bold: true, size: 10 };
      cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    } else if (total) {
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: C.globalBg } };
      cell.font = { bold: true, size: 9, color: { argb: C.globalText } };
    } else {
      cell.font = { size: 9 };
    }
  }
};

const writeSection = <T,>(ws: Worksheet, { columns, rows, totals }: ExcelSection<T>) => {
  const colCount = columns.length;
  styleRow(ws.addRow(columns.map((col) => col.label)), colCount, true);

  const applyFormats = (row: Row) =>
    columns.forEach((col, index) => {
      if (col.numFmt) {
        const cell = row.getCell(index + 1);
        cell.numFmt = col.numFmt;
        cell.alignment = { horizontal: "right", vertical: "middle" };
      }
    });

  rows.forEach((item) => {
    const row = ws.addRow(columns.map((col) => col.value(item)));
    styleRow(row, colCount);
    applyFormats(row);
  });

  if (totals) {
    const row = ws.addRow(totals);
    styleRow(row, colCount, false, true);
    applyFormats(row);
  }
};

const createSheet = async (title: string, sheetName: string, colWidths: number[]) => {
  const { Workbook } = await import("exceljs");
  const wb = new Workbook();
  wb.creator = "ALPAC ERP";
  const ws = wb.addWorksheet(sheetName, {
    pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  ws.columns = colWidths.map((width) => ({ width }));
  ws.getColumn(colWidths.length + 1).width = 18;
  writeTitle(ws, title, colWidths.length, LOGO_MAX_HEIGHT + 8);
  return { wb, ws };
};

const ITEM_COLUMNS: Column<DepreciationItemApi>[] = [
  { label: "Código", width: 12, value: (r) => r.collaborator_code || "—" },
  { label: "Cédula", width: 18, value: (r) => r.identification_number || "—" },
  { label: "Colaborador", width: 32, value: (r) => r.collaborator_full_name || "—" },
  { label: "Sucursal", width: 18, value: (r) => r.branch_name || "—" },
  { label: "Moneda", width: 9, value: (r) => r.original_currency },
  { label: "Monto asignado", width: 15, value: (r) => r.original_amount, numFmt: MONEY_FORMAT },
  { label: "Tipo de cambio", width: 13, value: (r) => r.exchange_rate, numFmt: RATE_FORMAT },
  { label: "Mensual (C$)", width: 15, value: (r) => r.monthly_amount, numFmt: MONEY_FORMAT },
  { label: "Días base", width: 10, value: (r) => r.base_days },
  { label: "Días elegibles", width: 12, value: (r) => r.eligible_days },
  { label: "Días subsidio", width: 12, value: (r) => r.subsidy_deducted_days },
  { label: "Bruto", width: 15, value: (r) => r.gross_amount, numFmt: MONEY_FORMAT },
  { label: "Deducción", width: 15, value: (r) => r.deduction_amount, numFmt: MONEY_FORMAT },
  { label: "Neto", width: 15, value: (r) => r.net_amount, numFmt: MONEY_FORMAT },
];

export async function exportDepreciationMonthExcel({
  report,
  branchName,
  filterLines,
  logoUrl,
}: BaseExportParams & { report: DepreciationMonthReport }): Promise<void> {
  const period = formatPeriodLabel(report.year, report.month);
  const colCount = ITEM_COLUMNS.length;
  const { wb, ws } = await createSheet(
    `Depreciación ${period}${branchName ? ` - ${branchName}` : ""}`,
    "Depreciación",
    ITEM_COLUMNS.map((col) => col.width),
  );

  writeTitle(ws, [`${report.days_in_month} días calendario`, ...filterLines].join("  ·  "), colCount, 18, false);
  const note = projectedNote(report);
  if (note) writeTitle(ws, note, colCount, 18, false);

  writeSection(ws, {
    columns: ITEM_COLUMNS,
    rows: report.items,
    totals: [
      "Total",
      "",
      `${report.total_collaborators} colaboradores`,
      "",
      "",
      null,
      null,
      null,
      null,
      null,
      null,
      report.total_gross_amount,
      report.total_deduction_amount,
      report.total_net_amount,
    ],
  });

  await appendExcelLogo(wb, ws, logoUrl, colCount);
  await downloadWorkbook(
    wb,
    `depreciacion-${slugify(branchName || "todas")}-${report.year}-${String(report.month).padStart(2, "0")}.xlsx`,
  );
}

const MONTH_COLUMNS: Column<DepreciationMonthReport>[] = [
  {
    label: "Mes",
    width: 22,
    value: (r) => `${formatPeriodLabel(r.year, r.month)}${r.is_current_month ? " (proyectado)" : ""}`,
  },
  // Ancho compartido con la columna "Sucursal" del detalle.
  { label: "Días", width: 20, value: (r) => r.days_in_month },
  { label: "Colaboradores", width: 14, value: (r) => r.total_collaborators },
  { label: "Tipo de cambio", width: 14, value: (r) => r.exchange_rate, numFmt: RATE_FORMAT },
  { label: "Bruto", width: 16, value: (r) => r.total_gross_amount, numFmt: MONEY_FORMAT },
  { label: "Deducción", width: 16, value: (r) => r.total_deduction_amount, numFmt: MONEY_FORMAT },
  { label: "Neto", width: 16, value: (r) => r.total_net_amount, numFmt: MONEY_FORMAT },
];

const DETAIL_COLUMNS: Column<DepreciationItemApi>[] = [
  { label: "Mes", width: 22, value: (r) => formatPeriodLabel(r.year, r.month) },
  { label: "Sucursal", width: 20, value: (r) => r.branch_name || "—" },
  { label: "Días elegibles/base", width: 14, value: (r) => `${r.eligible_days}/${r.base_days}` },
  { label: "Días subsidio", width: 14, value: (r) => r.subsidy_deducted_days },
  { label: "Bruto", width: 16, value: (r) => r.gross_amount, numFmt: MONEY_FORMAT },
  { label: "Deducción", width: 16, value: (r) => r.deduction_amount, numFmt: MONEY_FORMAT },
  { label: "Neto", width: 16, value: (r) => r.net_amount, numFmt: MONEY_FORMAT },
];

export async function exportDepreciationHistoryExcel({
  months,
  year,
  branchName,
  filterLines,
  logoUrl,
}: BaseExportParams & { months: DepreciationMonthReport[]; year?: number }): Promise<void> {
  const colCount = MONTH_COLUMNS.length;
  const { wb, ws } = await createSheet(
    `Historial de depreciación${year ? ` ${year}` : ""}${branchName ? ` - ${branchName}` : ""}`,
    "Historial",
    MONTH_COLUMNS.map((col) => col.width),
  );
  writeTitle(ws, filterLines.join("  ·  "), colCount, 18, false);

  const total = (field: "total_gross_amount" | "total_deduction_amount" | "total_net_amount") =>
    months.reduce((acc, month) => acc + month[field], 0);

  writeSection(ws, {
    columns: MONTH_COLUMNS,
    rows: months,
    totals: ["Total", null, null, null, total("total_gross_amount"), total("total_deduction_amount"), total("total_net_amount")],
  });

  const details = months.flatMap((month) => month.items);
  if (details.length > 0) {
    ws.addRow([]);
    writeTitle(ws, `Detalle: ${details[0].collaborator_full_name ?? ""}`, colCount, 20);
    writeSection(ws, { columns: DETAIL_COLUMNS, rows: details });
  }

  await appendExcelLogo(wb, ws, logoUrl, colCount);
  await downloadWorkbook(
    wb,
    `historial-depreciacion-${slugify(branchName || "todas")}${year ? `-${year}` : ""}.xlsx`,
  );
}
