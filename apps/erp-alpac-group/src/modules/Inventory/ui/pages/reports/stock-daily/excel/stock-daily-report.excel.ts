import dayjs from "dayjs";

import type { StockDailyReport } from "@app/modules/Inventory/domain/api-contract/responses/stock-daily-report.response";
import {
   addReportHeader,
   createStyledWorkbook,
   downloadWorkbookAsExcel,
   EXCEL_NUM_FMT,
   formatExcelDateTime,
   freezeHeaderRow,
   setColumnWidths,
   styleDataRow,
   styleGroupRow,
   styleTableHeaderRow,
} from "@app/modules/Inventory/ui/pages/reports/shared/excel/report-excel.utils";

const USAGE_TYPE_LABELS: Record<string, string> = {
   Operational: "Operacional",
   Administrative: "Administrativo",
};

const STOCK_STATUS_LABELS: Record<string, string> = {
   OutOfStock: "Sin stock",
   BelowMinimum: "Bajo mínimo",
   Normal: "Normal",
   OverMaximum: "Sobre máximo",
};

export async function exportStockDailyReportExcel(
   report: StockDailyReport,
   logoUrl?: string | null,
): Promise<void> {
   const workbook = createStyledWorkbook();
   const sheet = workbook.addWorksheet("Stock Diario");

   const headers = [
      "Sucursal",
      "Área",
      "Centro de Costo",
      "Tipo de Uso",
      "Código",
      "Producto",
      "Descripción",
      "Unidad",
      "Existencia",
      "Stock Mínimo",
      "Stock Máximo",
      "Estado",
   ];

   const alignments = [
      "left",
      "left",
      "left",
      "left",
      "left",
      "left",
      "left",
      "center",
      "right",
      "right",
      "right",
      "center",
   ] as const;

   await addReportHeader(sheet, {
      workbook,
      logoUrl,
      title: "REPORTE DE STOCK DIARIO",
      subtitle: "Corte actual de existencias por sucursal, área y centro de costo",
      metadata: [
         { label: "Generado el", value: formatExcelDateTime(report.generated_at) },
         {
            label: "Generado por",
            value: report.generated_by_user_name || report.generated_by || "—",
         },
         {
            label: "Resumen",
            value: `Total: ${report.total_products} | Normal: ${report.normal_count} | Bajo mínimo: ${report.below_minimum_count} | Sin stock: ${report.out_of_stock_count} | Sobre máximo: ${report.over_maximum_count}`,
         },
      ],
      columnCount: headers.length,
   });

   const headerRow = sheet.addRow(headers);
   styleTableHeaderRow(headerRow, [...alignments]);
   freezeHeaderRow(sheet, headerRow);

   let rowIndex = 0;

   for (const branch of report.branches ?? []) {
      const branchName = branch.branch_name || "Sin sucursal";

      for (const area of branch.areas ?? []) {
         const areaName = area.area_name || "Sin área";

         for (const cc of area.cost_centers ?? []) {
            const ccName = cc.cost_center_name || "Sin centro de costo";
            styleGroupRow(
               sheet,
               `${branchName}  ·  ${areaName}  ·  ${ccName} (${cc.product_count} productos)`,
               headers.length,
            );

            for (const usage of cc.usage_types ?? []) {
               const usageLabel =
                  (usage.usage_type && USAGE_TYPE_LABELS[usage.usage_type]) ||
                  usage.usage_type ||
                  "—";

               for (const product of usage.products ?? []) {
                  const statusLabel =
                     (product.stock_status && STOCK_STATUS_LABELS[product.stock_status]) ||
                     product.stock_status ||
                     "—";

                  const row = sheet.addRow([
                     branchName,
                     areaName,
                     ccName,
                     usageLabel,
                     product.product_code ?? "—",
                     product.product_name ?? "—",
                     product.product_description ?? "",
                     product.unit_measure ?? "—",
                     product.inventory_stock ?? 0,
                     product.minimum_stock ?? 0,
                     product.maximum_stock ?? "",
                     statusLabel,
                  ]);

                  styleDataRow(row, rowIndex % 2 === 1, {
                     alignments: [...alignments],
                     numFormats: {
                        9: EXCEL_NUM_FMT,
                        10: EXCEL_NUM_FMT,
                        ...(product.maximum_stock != null ? { 11: EXCEL_NUM_FMT } : {}),
                     },
                  });

                  rowIndex += 1;
               }
            }
         }
      }
   }

   setColumnWidths(sheet, [18, 18, 22, 15, 20, 32, 34, 12, 14, 14, 14, 15]);

   const dateSuffix = dayjs(report.generated_at).isValid()
      ? dayjs(report.generated_at).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");

   await downloadWorkbookAsExcel(workbook, `stock-diario-${dateSuffix}.xlsx`);
}
