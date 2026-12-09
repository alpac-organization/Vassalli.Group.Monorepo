import dayjs from "dayjs";

import type { OutputConsolidatedByEquipmentReport } from "@app/modules/Inventory/domain/api-contract/responses/output-consolidated-by-equipment-report.response";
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
   styleGroupRow,
   styleTableHeaderRow,
   styleTotalsRow,
} from "@app/modules/Inventory/ui/pages/reports/shared/excel/report-excel.utils";

export async function exportOutputsConsolidatedByEquipmentReportExcel(
   report: OutputConsolidatedByEquipmentReport,
   logoUrl?: string | null,
): Promise<void> {
   const workbook = createStyledWorkbook();
   const sheet = workbook.addWorksheet("Salidas Consolidadas");

   const headers = [
      "Categoría",
      "Equipo",
      "Código Producto",
      "Insumo",
      "Cantidad",
      "Costo Total",
      "Centro de Costo",
      "Cliente",
   ];

   const alignments = [
      "left",
      "left",
      "left",
      "left",
      "right",
      "right",
      "left",
      "left",
   ] as const;

   await addReportHeader(sheet, {
      workbook,
      logoUrl,
      title: "REPORTE DE SALIDAS CONSOLIDADAS POR EQUIPO",
      subtitle: "Matriz consolidada del consumo de insumos por categoría y equipo",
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

   let grandQty = 0;
   let grandTotalCost = 0;
   let rowIndex = 0;

   const sortedCategories = [...(report.categories ?? [])].sort((a, b) =>
      (a.category_name || "Sin categoría").localeCompare(b.category_name || "Sin categoría", "es", {
         sensitivity: "base",
      }),
   );

   for (const category of sortedCategories) {
      const categoryName = category.category_name || "Sin categoría";
      styleGroupRow(sheet, categoryName, headers.length);

      for (const item of category.items ?? []) {
         const row = sheet.addRow([
            categoryName,
            item.equipment ?? "—",
            item.stock_code ?? "—",
            item.supply ?? "—",
            item.quantity ?? 0,
            item.total_cost ?? 0,
            item.cost_center ?? "—",
            item.customer ?? "—",
         ]);

         styleDataRow(row, rowIndex % 2 === 1, {
            alignments: [...alignments],
            numFormats: {
               5: EXCEL_NUM_FMT,
               6: EXCEL_CURRENCY_FMT,
            },
         });
         rowIndex += 1;
      }

      grandQty += category.total_quantity ?? 0;
      grandTotalCost += category.total_cost ?? 0;

      const subtotalRow = sheet.addRow([
         `Subtotal · ${categoryName}`,
         "",
         "",
         `${category.items?.length ?? 0} reg.`,
         category.total_quantity ?? 0,
         category.total_cost ?? 0,
         "",
         "",
      ]);
      styleTotalsRow(subtotalRow, {
         alignments: [...alignments],
         numFormats: {
            5: EXCEL_NUM_FMT,
            6: EXCEL_CURRENCY_FMT,
         },
      });
   }

   const grandTotalRow = sheet.addRow([
      "TOTAL GENERAL",
      "",
      "",
      "",
      grandQty,
      grandTotalCost,
      "",
      "",
   ]);
   styleTotalsRow(grandTotalRow, {
      alignments: [...alignments],
      numFormats: {
         5: EXCEL_NUM_FMT,
         6: EXCEL_CURRENCY_FMT,
      },
   });

   setColumnWidths(sheet, [24, 28, 20, 32, 14, 16, 24, 26]);

   const fromStr = dayjs(report.from).isValid()
      ? dayjs(report.from).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");
   const toStr = dayjs(report.to).isValid()
      ? dayjs(report.to).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");

   await downloadWorkbookAsExcel(workbook, `salidas-consolidadas-equipo-${fromStr}_${toStr}.xlsx`);
}
