import dayjs from "dayjs";

import type { PeriodInventoryReport } from "@app/modules/Inventory/domain/api-contract/responses/period-inventory-report.response";
import {
   addReportHeader,
   createStyledWorkbook,
   downloadWorkbookAsExcel,
   EXCEL_CURRENCY_FMT,
   EXCEL_NUM_FMT,
   formatExcelDate,
   formatExcelDateTime,
   freezeHeaderRow,
   setColumnWidths,
   styleDataRow,
   styleTableHeaderRow,
   styleTotalsRow,
} from "@app/modules/Inventory/ui/pages/reports/shared/excel/report-excel.utils";

export async function exportInventoryPeriodReportExcel(
   report: PeriodInventoryReport,
   logoUrl?: string | null,
): Promise<void> {
   const workbook = createStyledWorkbook();
   const sheet = workbook.addWorksheet("Inventario por Periodo");

   const headers = [
      "Código",
      "Producto",
      "Cant. Inicial",
      "Costo Inicial",
      "Total Inicial",
      "Cant. Entradas",
      "Total Entradas",
      "Cant. Salidas",
      "Total Salidas",
      "Cant. Final",
      "Costo Final",
      "Total Final",
   ];

   const alignments = [
      "left",
      "left",
      "right",
      "right",
      "right",
      "right",
      "right",
      "right",
      "right",
      "right",
      "right",
      "right",
   ] as const;

   const numFormats: Record<number, string> = {
      3: EXCEL_NUM_FMT,
      4: EXCEL_CURRENCY_FMT,
      5: EXCEL_CURRENCY_FMT,
      6: EXCEL_NUM_FMT,
      7: EXCEL_CURRENCY_FMT,
      8: EXCEL_NUM_FMT,
      9: EXCEL_CURRENCY_FMT,
      10: EXCEL_NUM_FMT,
      11: EXCEL_CURRENCY_FMT,
      12: EXCEL_CURRENCY_FMT,
   };

   await addReportHeader(sheet, {
      workbook,
      logoUrl,
      title: "REPORTE DE INVENTARIO POR PERIODO",
      subtitle: "Balance valorizado de saldo inicial, entradas, salidas y saldo final",
      metadata: [
         {
            label: "Período",
            value: `${formatExcelDate(report.from)} al ${formatExcelDate(report.to)}`,
         },
         { label: "Generado el", value: formatExcelDateTime(report.generated_at) },
         { label: "Generado por", value: report.generated_by || "—" },
      ],
      columnCount: headers.length,
   });

   const headerRow = sheet.addRow(headers);
   styleTableHeaderRow(headerRow, [...alignments]);
   freezeHeaderRow(sheet, headerRow);

   let totalInitQty = 0;
   let totalEntryQty = 0;
   let totalExitQty = 0;
   let totalFinalQty = 0;

   (report.items ?? []).forEach((item, index) => {
      totalInitQty += item.initial_quantity ?? 0;
      totalEntryQty += item.entry_quantity ?? 0;
      totalExitQty += item.exit_quantity ?? 0;
      totalFinalQty += item.final_quantity ?? 0;

      const row = sheet.addRow([
         item.stock_code ?? "—",
         item.product_name ?? "—",
         item.initial_quantity ?? 0,
         item.initial_cost ?? 0,
         item.initial_total ?? 0,
         item.entry_quantity ?? 0,
         item.entry_total_cost ?? 0,
         item.exit_quantity ?? 0,
         item.exit_total_cost ?? 0,
         item.final_quantity ?? 0,
         item.final_cost ?? 0,
         item.final_total ?? 0,
      ]);

      styleDataRow(row, index % 2 === 1, {
         alignments: [...alignments],
         numFormats,
      });
   });

   const totalsRow = sheet.addRow([
      "TOTALES",
      `${report.items?.length ?? 0} productos`,
      totalInitQty,
      "",
      report.total_initial_total ?? 0,
      totalEntryQty,
      report.total_entry_total_cost ?? 0,
      totalExitQty,
      report.total_exit_total_cost ?? 0,
      totalFinalQty,
      "",
      report.total_final_total ?? 0,
   ]);

   styleTotalsRow(totalsRow, {
      alignments: [...alignments],
      numFormats: {
         3: EXCEL_NUM_FMT,
         5: EXCEL_CURRENCY_FMT,
         6: EXCEL_NUM_FMT,
         7: EXCEL_CURRENCY_FMT,
         8: EXCEL_NUM_FMT,
         9: EXCEL_CURRENCY_FMT,
         10: EXCEL_NUM_FMT,
         12: EXCEL_CURRENCY_FMT,
      },
   });

   setColumnWidths(sheet, [20, 34, 14, 15, 16, 15, 16, 14, 16, 14, 15, 16]);

   const fromStr = dayjs(report.from).isValid()
      ? dayjs(report.from).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");
   const toStr = dayjs(report.to).isValid()
      ? dayjs(report.to).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");

   await downloadWorkbookAsExcel(workbook, `inventario-periodo-${fromStr}_${toStr}.xlsx`);
}
