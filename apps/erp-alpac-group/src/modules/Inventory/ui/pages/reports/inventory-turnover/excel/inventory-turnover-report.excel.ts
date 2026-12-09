import dayjs from "dayjs";

import type { InventoryTurnoverReportItem } from "@app/modules/Inventory/domain/api-contract/responses/inventory-turnover-report.response";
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

export async function exportInventoryTurnoverReportExcel(
   items: InventoryTurnoverReportItem[],
   range?: { from?: string; to?: string },
   logoUrl?: string | null,
): Promise<void> {
   const workbook = createStyledWorkbook();
   const sheet = workbook.addWorksheet("Rotación de Inventario");

   const headers = [
      "Categoría",
      "Código",
      "Producto",
      "Unid. Disponibles",
      "Costo Unit.",
      "Valor Total",
      "Total Compras",
      "Unid. Compradas",
      "Últ. Compra",
      "Total Despachos",
      "Unid. Despachadas",
      "Últ. Despacho",
      "Costo Mín. Hist.",
      "Costo Máx. Hist.",
      "Mín. Desp.",
      "Máx. Desp.",
      "Stock Mín. Conf.",
      "Stock Máx. Conf.",
      "Rotación Mensual",
      "Rotación Anual",
   ];

   const alignments = [
      "left",
      "left",
      "left",
      "right",
      "right",
      "right",
      "right",
      "right",
      "center",
      "right",
      "right",
      "center",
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
      4: EXCEL_NUM_FMT,
      5: EXCEL_CURRENCY_FMT,
      6: EXCEL_CURRENCY_FMT,
      7: EXCEL_CURRENCY_FMT,
      8: EXCEL_NUM_FMT,
      10: EXCEL_CURRENCY_FMT,
      11: EXCEL_NUM_FMT,
      13: EXCEL_CURRENCY_FMT,
      14: EXCEL_CURRENCY_FMT,
      15: EXCEL_NUM_FMT,
      16: EXCEL_NUM_FMT,
      17: EXCEL_NUM_FMT,
      18: EXCEL_NUM_FMT,
      19: EXCEL_NUM_FMT,
      20: EXCEL_NUM_FMT,
   };

   const periodLabel =
      range?.from && range?.to
         ? `${formatExcelDate(range.from)} al ${formatExcelDate(range.to)}`
         : "Período consultado";

   await addReportHeader(sheet, {
      workbook,
      logoUrl,
      title: "REPORTE DE ROTACIÓN DE INVENTARIO",
      subtitle: "Indicadores de rotación, compras, despachos y costos históricos por producto",
      metadata: [
         { label: "Período", value: periodLabel },
         { label: "Generado el", value: formatExcelDateTime(new Date().toISOString()) },
      ],
      columnCount: headers.length,
   });

   const headerRow = sheet.addRow(headers);
   styleTableHeaderRow(headerRow, [...alignments]);
   freezeHeaderRow(sheet, headerRow);

   let sumAvailable = 0;
   let sumTotal = 0;
   let sumPurchases = 0;
   let sumPurchaseUnits = 0;
   let sumDispatches = 0;
   let sumDispatchedUnits = 0;

   (items ?? []).forEach((item, index) => {
      sumAvailable += item.available_units ?? 0;
      sumTotal += item.total ?? 0;
      sumPurchases += item.total_purchases ?? 0;
      sumPurchaseUnits += item.purchase_units ?? 0;
      sumDispatches += item.total_dispatches ?? 0;
      sumDispatchedUnits += item.dispatched_units ?? 0;

      const row = sheet.addRow([
         item.category ?? "—",
         item.stock_code ?? "—",
         item.product_name ?? "—",
         item.available_units ?? 0,
         item.unit_cost ?? 0,
         item.total ?? 0,
         item.total_purchases ?? 0,
         item.purchase_units ?? 0,
         formatExcelDate(item.last_purchase_date),
         item.total_dispatches ?? 0,
         item.dispatched_units ?? 0,
         formatExcelDate(item.last_dispatch_date),
         item.historical_min_cost ?? 0,
         item.historical_max_cost ?? 0,
         item.min_dispatched_units ?? 0,
         item.max_dispatched_units ?? 0,
         item.configured_min_stock ?? 0,
         item.configured_max_stock ?? "",
         item.monthly_rotation_index ?? 0,
         item.annual_rotation_index ?? 0,
      ]);

      styleDataRow(row, index % 2 === 1, {
         alignments: [...alignments],
         numFormats: {
            ...numFormats,
            ...(item.configured_max_stock == null ? { 18: "@" } : {}),
         },
      });
   });

   const totalsRow = sheet.addRow([
      "TOTALES",
      `${items?.length ?? 0} prod.`,
      "",
      sumAvailable,
      "",
      sumTotal,
      sumPurchases,
      sumPurchaseUnits,
      "",
      sumDispatches,
      sumDispatchedUnits,
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
      "",
   ]);

   styleTotalsRow(totalsRow, {
      alignments: [...alignments],
      numFormats: {
         4: EXCEL_NUM_FMT,
         6: EXCEL_CURRENCY_FMT,
         7: EXCEL_CURRENCY_FMT,
         8: EXCEL_NUM_FMT,
         10: EXCEL_CURRENCY_FMT,
         11: EXCEL_NUM_FMT,
      },
   });

   setColumnWidths(sheet, [
      22, 20, 32, 16, 15, 16, 16, 15, 14, 16, 16, 14, 15, 15, 13, 13, 15, 15, 16, 15,
   ]);

   const fromStr = range?.from && dayjs(range.from).isValid()
      ? dayjs(range.from).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");
   const toStr = range?.to && dayjs(range.to).isValid()
      ? dayjs(range.to).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");

   await downloadWorkbookAsExcel(workbook, `rotacion-inventario-${fromStr}_${toStr}.xlsx`);
}
