import ExcelJS from "exceljs";
import dayjs from "dayjs";

export type ReportOutputFormat = "pdf" | "excel";

export const REPORT_FORMAT_OPTIONS: Array<{ label: string; value: ReportOutputFormat }> = [
   { label: "PDF (.pdf)", value: "pdf" },
   { label: "Excel (.xlsx)", value: "excel" },
];

export const EXCEL_NUM_FMT = "#,##0.00";
export const EXCEL_CURRENCY_FMT = '"C$"#,##0.00';
export const EXCEL_INT_FMT = "#,##0";

const PRIMARY_HEADER_FILL = "FF1E3A5F";
const SUBHEADER_FILL = "FFE2E8F0";
const GROUP_FILL = "FFDBEAFE";
const ZEBRA_FILL = "FFF8FAFC";
const BORDER_COLOR = "FFCBD5E1";

const THIN_BORDER: Partial<ExcelJS.Borders> = {
   top: { style: "thin", color: { argb: BORDER_COLOR } },
   left: { style: "thin", color: { argb: BORDER_COLOR } },
   bottom: { style: "thin", color: { argb: BORDER_COLOR } },
   right: { style: "thin", color: { argb: BORDER_COLOR } },
};

const TOTALS_BORDER: Partial<ExcelJS.Borders> = {
   top: { style: "medium", color: { argb: PRIMARY_HEADER_FILL } },
   left: { style: "thin", color: { argb: BORDER_COLOR } },
   bottom: { style: "double", color: { argb: PRIMARY_HEADER_FILL } },
   right: { style: "thin", color: { argb: BORDER_COLOR } },
};

export const formatExcelDate = (value: string | null | undefined): string => {
   if (!value) return "—";
   const parsed = dayjs(value);
   return parsed.isValid() ? parsed.format("DD/MM/YYYY") : "—";
};

export const formatExcelDateTime = (value: string | null | undefined): string => {
   if (!value) return "—";
   const parsed = dayjs(value);
   return parsed.isValid() ? parsed.format("DD/MM/YYYY HH:mm") : "—";
};

export const createStyledWorkbook = (creator = "ERP Grupo Vassalli"): ExcelJS.Workbook => {
   const workbook = new ExcelJS.Workbook();
   workbook.creator = creator;
   workbook.created = new Date();
   return workbook;
};

export const addReportHeader = (
   sheet: ExcelJS.Worksheet,
   options: {
      title: string;
      subtitle?: string;
      metadata?: Array<{ label: string; value: string }>;
      columnCount: number;
   },
): void => {
   const { title, subtitle, metadata = [], columnCount } = options;
   const colSpan = Math.max(columnCount, 1);

   const titleRow = sheet.addRow([title]);
   sheet.mergeCells(titleRow.number, 1, titleRow.number, colSpan);
   titleRow.height = 28;
   const titleCell = titleRow.getCell(1);
   titleCell.font = { name: "Calibri", size: 14, bold: true, color: { argb: "FFFFFFFF" } };
   titleCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PRIMARY_HEADER_FILL } };
   titleCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };

   if (subtitle) {
      const subRow = sheet.addRow([subtitle]);
      sheet.mergeCells(subRow.number, 1, subRow.number, colSpan);
      subRow.height = 20;
      const subCell = subRow.getCell(1);
      subCell.font = { name: "Calibri", size: 10, italic: true, color: { argb: "FF334155" } };
      subCell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: SUBHEADER_FILL } };
      subCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
   }

   for (const item of metadata) {
      const metaRow = sheet.addRow([`${item.label}: ${item.value}`]);
      sheet.mergeCells(metaRow.number, 1, metaRow.number, colSpan);
      metaRow.height = 18;
      const metaCell = metaRow.getCell(1);
      metaCell.font = { name: "Calibri", size: 10, color: { argb: "FF1E293B" } };
      metaCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
   }

   sheet.addRow([]);
};

export const styleTableHeaderRow = (
   row: ExcelJS.Row,
   alignments?: Array<ExcelJS.Alignment["horizontal"]>,
): void => {
   row.height = 24;
   row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FFFFFFFF" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PRIMARY_HEADER_FILL } };
      cell.alignment = {
         vertical: "middle",
         horizontal: alignments?.[colNumber - 1] ?? "left",
         wrapText: true,
      };
      cell.border = THIN_BORDER;
   });
};

export const styleGroupRow = (
   sheet: ExcelJS.Worksheet,
   label: string,
   columnCount: number,
   fillArgb = GROUP_FILL,
): ExcelJS.Row => {
   const row = sheet.addRow([label]);
   sheet.mergeCells(row.number, 1, row.number, Math.max(columnCount, 1));
   row.height = 21;
   const cell = row.getCell(1);
   cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FF0F172A" } };
   cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: fillArgb } };
   cell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
   cell.border = THIN_BORDER;
   return row;
};

export const styleDataRow = (
   row: ExcelJS.Row,
   isAlternate: boolean,
   options?: {
      alignments?: Array<ExcelJS.Alignment["horizontal"]>;
      numFormats?: Record<number, string>;
   },
): void => {
   row.height = 19;
   row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.font = { name: "Calibri", size: 10, color: { argb: "FF1E293B" } };
      if (isAlternate) {
         cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA_FILL } };
      }
      cell.alignment = {
         vertical: "middle",
         horizontal: options?.alignments?.[colNumber - 1] ?? "left",
      };
      const fmt = options?.numFormats?.[colNumber];
      if (fmt) {
         cell.numFmt = fmt;
      }
      cell.border = THIN_BORDER;
   });
};

export const styleTotalsRow = (
   row: ExcelJS.Row,
   options?: {
      alignments?: Array<ExcelJS.Alignment["horizontal"]>;
      numFormats?: Record<number, string>;
   },
): void => {
   row.height = 22;
   row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.font = { name: "Calibri", size: 10, bold: true, color: { argb: "FF0F172A" } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: SUBHEADER_FILL } };
      cell.alignment = {
         vertical: "middle",
         horizontal: options?.alignments?.[colNumber - 1] ?? "left",
      };
      const fmt = options?.numFormats?.[colNumber];
      if (fmt) {
         cell.numFmt = fmt;
      }
      cell.border = TOTALS_BORDER;
   });
};

export const setColumnWidths = (sheet: ExcelJS.Worksheet, widths: number[]): void => {
   widths.forEach((width, index) => {
      sheet.getColumn(index + 1).width = width;
   });
};

export const downloadWorkbookAsExcel = async (
   workbook: ExcelJS.Workbook,
   fileName: string,
): Promise<void> => {
   const buffer = await workbook.xlsx.writeBuffer();
   const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
   });

   const finalName = fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`;
   const url = URL.createObjectURL(blob);
   const link = document.createElement("a");
   link.href = url;
   link.download = finalName;
   document.body.appendChild(link);
   link.click();
   link.remove();

   setTimeout(() => URL.revokeObjectURL(url), 60_000);
};
