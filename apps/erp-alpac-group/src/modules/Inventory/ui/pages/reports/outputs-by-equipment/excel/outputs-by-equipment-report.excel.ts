import dayjs from "dayjs";

import type { OutputLineEquipmentReport } from "@app/modules/Inventory/domain/api-contract/responses/output-line-equipment-report.response";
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

export async function exportOutputsByEquipmentReportExcel(
   report: OutputLineEquipmentReport,
   logoUrl?: string | null,
): Promise<void> {
   const workbook = createStyledWorkbook();
   const sheet = workbook.addWorksheet("Línea - Equipo");

   const headers = [
      "Línea / Categoría",
      "Equipo",
      "Código Producto",
      "Insumo",
      "Código Salida",
      "Solicitud",
      "Fecha Salida",
      "Cantidad",
      "Costo Unit.",
      "Costo Total",
      "Centro de Costo",
      "Orden Servicio",
      "Cliente",
   ];

   const alignments = [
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
      "left",
      "left",
      "left",
   ] as const;

   await addReportHeader(sheet, {
      workbook,
      logoUrl,
      title: "REPORTE DE SALIDAS POR EQUIPO (LÍNEA - EQUIPO)",
      subtitle: "Desglose jerárquico de salidas agrupadas por línea operativa, equipo e insumo",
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

      for (const equipment of category.equipments ?? []) {
         const info = equipment.equipment_information;
         const equipmentLabel = [info?.code, info?.brand, info?.model]
            .filter(Boolean)
            .join(" | ") || "Sin equipo";

         styleGroupRow(sheet, `${categoryName}  ·  ${equipmentLabel}`, headers.length);

         for (const product of equipment.products ?? []) {
            for (const item of product.items ?? []) {
               const row = sheet.addRow([
                  categoryName,
                  equipmentLabel,
                  product.stock_code ?? "—",
                  product.supply ?? "—",
                  item.output_code ?? "—",
                  item.request_code ?? "—",
                  formatExcelDate(item.output_date),
                  item.quantity ?? 0,
                  item.cost ?? 0,
                  item.total_cost ?? 0,
                  item.cost_center ?? "—",
                  item.service_order_code ?? "—",
                  item.customer ?? "—",
               ]);

               styleDataRow(row, rowIndex % 2 === 1, {
                  alignments: [...alignments],
                  numFormats: {
                     8: EXCEL_NUM_FMT,
                     9: EXCEL_CURRENCY_FMT,
                     10: EXCEL_CURRENCY_FMT,
                  },
               });
               rowIndex += 1;
            }

            grandQty += product.total_quantity ?? 0;
            grandTotalCost += product.total_total_cost ?? 0;

            const subtotalRow = sheet.addRow([
               "",
               "",
               "Subtotal",
               product.supply ?? "—",
               "",
               "",
               "",
               product.total_quantity ?? 0,
               "",
               product.total_total_cost ?? 0,
               "",
               "",
               "",
            ]);
            styleTotalsRow(subtotalRow, {
               alignments: [...alignments],
               numFormats: {
                  8: EXCEL_NUM_FMT,
                  10: EXCEL_CURRENCY_FMT,
               },
            });
         }
      }
   }

   const grandTotalRow = sheet.addRow([
      "TOTAL GENERAL",
      "",
      "",
      "",
      "",
      "",
      "",
      grandQty,
      "",
      grandTotalCost,
      "",
      "",
      "",
   ]);
   styleTotalsRow(grandTotalRow, {
      alignments: [...alignments],
      numFormats: {
         8: EXCEL_NUM_FMT,
         10: EXCEL_CURRENCY_FMT,
      },
   });

   setColumnWidths(sheet, [22, 28, 18, 30, 18, 18, 14, 13, 15, 16, 22, 18, 24]);

   const fromStr = dayjs(report.from).isValid()
      ? dayjs(report.from).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");
   const toStr = dayjs(report.to).isValid()
      ? dayjs(report.to).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");

   await downloadWorkbookAsExcel(workbook, `salidas-linea-equipo-${fromStr}_${toStr}.xlsx`);
}
