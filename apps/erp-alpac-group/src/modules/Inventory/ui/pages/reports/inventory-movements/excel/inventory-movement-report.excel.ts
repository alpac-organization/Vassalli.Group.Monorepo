import dayjs from "dayjs";

import type { InventoryMovementReport } from "@app/modules/Inventory/domain/api-contract/responses/inventory-movement-report.response";
import {
   addReportHeader,
   createStyledWorkbook,
   downloadWorkbookAsExcel,
   EXCEL_CURRENCY_FMT,
   EXCEL_INT_FMT,
   EXCEL_NUM_FMT,
   formatExcelDate,
   formatExcelDateTime,
   freezeHeaderRow,
   setColumnWidths,
   styleDataRow,
   styleTableHeaderRow,
   styleTotalsRow,
} from "@app/modules/Inventory/ui/pages/reports/shared/excel/report-excel.utils";

export async function exportInventoryMovementReportExcel(
   report: InventoryMovementReport,
   logoUrl?: string | null,
): Promise<void> {
   const workbook = createStyledWorkbook();
   const periodLabel = `${formatExcelDate(report.from)} al ${formatExcelDate(report.to)}`;
   const generatedLabel = formatExcelDateTime(report.generated_at);

   // Sheet 1: Resumen
   const summarySheet = workbook.addWorksheet("Resumen");
   await addReportHeader(summarySheet, {
      workbook,
      logoUrl,
      title: "REPORTE DE MOVIMIENTOS DE INVENTARIO",
      subtitle: "Resumen ejecutivo de entradas, salidas y balance del período",
      metadata: [
         { label: "Período", value: periodLabel },
         { label: "Generado el", value: generatedLabel },
         { label: "Generado por", value: report.generated_by || "—" },
      ],
      columnCount: 4,
   });

   const summaryHeaders = ["Concepto", "Documentos", "Unidades", "Importe Total"];
   const summaryAlignments = ["left", "right", "right", "right"] as const;
   styleTableHeaderRow(summarySheet.addRow(summaryHeaders), [...summaryAlignments]);

   const summaryRows = [
      ["Total Entradas", report.total_entrada?.count ?? 0, report.total_entrada?.units ?? 0, report.total_entrada?.total ?? 0],
      ["Total Salidas", report.total_salida?.count ?? 0, report.total_salida?.units ?? 0, report.total_salida?.total ?? 0],
      ["Movimiento Neto", report.movimiento_producto?.count ?? 0, report.movimiento_producto?.units ?? 0, report.movimiento_producto?.total ?? 0],
   ];

   summaryRows.forEach((values, index) => {
      const row = summarySheet.addRow(values);
      const formatConfig = {
         alignments: [...summaryAlignments],
         numFormats: {
            2: EXCEL_INT_FMT,
            3: EXCEL_NUM_FMT,
            4: EXCEL_CURRENCY_FMT,
         },
      };
      if (index === summaryRows.length - 1) {
         styleTotalsRow(row, formatConfig);
      } else {
         styleDataRow(row, index % 2 === 1, formatConfig);
      }
   });
   setColumnWidths(summarySheet, [26, 16, 18, 20]);

   // Sheet 2: Entradas
   const entriesSheet = workbook.addWorksheet("Entradas");
   const entryHeaders = [
      "Fecha",
      "Documento",
      "Código",
      "Producto",
      "Referencia",
      "Proveedor",
      "Unidades",
      "Costo Unit.",
      "Total",
      "Costo Mín.",
      "Costo Máx.",
   ];
   const entryAlignments = [
      "center",
      "left",
      "left",
      "left",
      "left",
      "left",
      "right",
      "right",
      "right",
      "right",
      "right",
   ] as const;

   await addReportHeader(entriesSheet, {
      workbook,
      logoUrl,
      title: "ENTRADAS DE INVENTARIO",
      subtitle: "Detalle de compras y devoluciones recibidas en el período",
      metadata: [
         { label: "Período", value: periodLabel },
         { label: "Generado el", value: generatedLabel },
      ],
      columnCount: entryHeaders.length,
   });
   const entriesHeaderRow = entriesSheet.addRow(entryHeaders);
   styleTableHeaderRow(entriesHeaderRow, [...entryAlignments]);
   freezeHeaderRow(entriesSheet, entriesHeaderRow);

   (report.entradas ?? []).forEach((item, index) => {
      const row = entriesSheet.addRow([
         formatExcelDate(item.date),
         item.document_code ?? "—",
         item.stock_code ?? "—",
         item.product_name ?? "—",
         item.reference ?? "—",
         item.supplier ?? "—",
         item.units ?? 0,
         item.cost ?? 0,
         item.total ?? 0,
         item.minimum_cost ?? 0,
         item.maximum_cost ?? 0,
      ]);

      styleDataRow(row, index % 2 === 1, {
         alignments: [...entryAlignments],
         numFormats: {
            7: EXCEL_NUM_FMT,
            8: EXCEL_CURRENCY_FMT,
            9: EXCEL_CURRENCY_FMT,
            10: EXCEL_CURRENCY_FMT,
            11: EXCEL_CURRENCY_FMT,
         },
      });
   });

   const entryTotalsRow = entriesSheet.addRow([
      "TOTAL ENTRADAS",
      `${report.total_entrada?.count ?? 0} reg.`,
      "",
      "",
      "",
      "",
      report.total_entrada?.units ?? 0,
      "",
      report.total_entrada?.total ?? 0,
      "",
      "",
   ]);
   styleTotalsRow(entryTotalsRow, {
      alignments: [...entryAlignments],
      numFormats: { 7: EXCEL_NUM_FMT, 9: EXCEL_CURRENCY_FMT },
   });
   setColumnWidths(entriesSheet, [14, 18, 20, 32, 22, 26, 14, 15, 16, 15, 15]);

   // Sheet 3: Salidas
   const exitsSheet = workbook.addWorksheet("Salidas");
   const exitHeaders = [
      "Fecha",
      "Documento",
      "Código",
      "Producto",
      "Referencia",
      "Orden de Servicio",
      "Unidades",
      "Costo Unit.",
      "Total",
      "Costo Máx.",
   ];
   const exitAlignments = [
      "center",
      "left",
      "left",
      "left",
      "left",
      "left",
      "right",
      "right",
      "right",
      "right",
   ] as const;

   await addReportHeader(exitsSheet, {
      workbook,
      logoUrl,
      title: "SALIDAS DE INVENTARIO",
      subtitle: "Detalle de despachos realizados en el período",
      metadata: [
         { label: "Período", value: periodLabel },
         { label: "Generado el", value: generatedLabel },
      ],
      columnCount: exitHeaders.length,
   });
   const exitsHeaderRow = exitsSheet.addRow(exitHeaders);
   styleTableHeaderRow(exitsHeaderRow, [...exitAlignments]);
   freezeHeaderRow(exitsSheet, exitsHeaderRow);

   (report.salidas ?? []).forEach((item, index) => {
      const row = exitsSheet.addRow([
         formatExcelDate(item.date),
         item.document_code ?? "—",
         item.stock_code ?? "—",
         item.product_name ?? "—",
         item.reference ?? "—",
         item.service_order_code ?? "—",
         item.units ?? 0,
         item.cost ?? 0,
         item.total ?? 0,
         item.maximum_cost ?? 0,
      ]);

      styleDataRow(row, index % 2 === 1, {
         alignments: [...exitAlignments],
         numFormats: {
            7: EXCEL_NUM_FMT,
            8: EXCEL_CURRENCY_FMT,
            9: EXCEL_CURRENCY_FMT,
            10: EXCEL_CURRENCY_FMT,
         },
      });
   });

   const exitTotalsRow = exitsSheet.addRow([
      "TOTAL SALIDAS",
      `${report.total_salida?.count ?? 0} reg.`,
      "",
      "",
      "",
      "",
      report.total_salida?.units ?? 0,
      "",
      report.total_salida?.total ?? 0,
      "",
   ]);
   styleTotalsRow(exitTotalsRow, {
      alignments: [...exitAlignments],
      numFormats: { 7: EXCEL_NUM_FMT, 9: EXCEL_CURRENCY_FMT },
   });
   setColumnWidths(exitsSheet, [14, 18, 20, 32, 22, 20, 14, 15, 16, 15]);

   const fromStr = dayjs(report.from).isValid()
      ? dayjs(report.from).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");
   const toStr = dayjs(report.to).isValid()
      ? dayjs(report.to).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");

   await downloadWorkbookAsExcel(workbook, `movimientos-inventario-${fromStr}_${toStr}.xlsx`);
}
