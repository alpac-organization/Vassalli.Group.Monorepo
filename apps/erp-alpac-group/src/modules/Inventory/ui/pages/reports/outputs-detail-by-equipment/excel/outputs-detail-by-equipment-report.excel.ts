import dayjs from "dayjs";

import type { OutputDetailByEquipmentReport } from "@app/modules/Inventory/domain/api-contract/responses/output-detail-by-equipment-report.response";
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

export async function exportOutputsDetailByEquipmentReportExcel(
   report: OutputDetailByEquipmentReport,
   logoUrl?: string | null,
): Promise<void> {
   const workbook = createStyledWorkbook();
   const sheet = workbook.addWorksheet("Salidas a Detalle");

   const headers = [
      "Código Salida",
      "Solicitud",
      "Fecha Salida",
      "Equipo",
      "Categoría",
      "Código Producto",
      "Insumo",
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
      "center",
      "left",
      "left",
      "left",
      "left",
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
      title: "REPORTE DE SALIDAS A DETALLE POR EQUIPO",
      subtitle: "Desglose ítem por ítem de cada despacho realizado a maquinaria",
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

   (report.items ?? []).forEach((item, index) => {
      const row = sheet.addRow([
         item.output_code ?? "—",
         item.request_code ?? "—",
         formatExcelDate(item.output_date),
         item.equipment ?? "—",
         item.category ?? "—",
         item.stock_code ?? "—",
         item.supply ?? "—",
         item.quantity ?? 0,
         item.cost ?? 0,
         item.total_cost ?? 0,
         item.cost_center ?? "—",
         item.service_order_code ?? "—",
         item.customer ?? "—",
      ]);

      styleDataRow(row, index % 2 === 1, {
         alignments: [...alignments],
         numFormats: {
            8: EXCEL_NUM_FMT,
            9: EXCEL_CURRENCY_FMT,
            10: EXCEL_CURRENCY_FMT,
         },
      });
   });

   const totalsRow = sheet.addRow([
      "TOTALES",
      `${report.items?.length ?? 0} reg.`,
      "",
      "",
      "",
      "",
      "",
      report.total_quantity ?? 0,
      "",
      report.total_total_cost ?? 0,
      "",
      "",
      "",
   ]);

   styleTotalsRow(totalsRow, {
      alignments: [...alignments],
      numFormats: {
         8: EXCEL_NUM_FMT,
         10: EXCEL_CURRENCY_FMT,
      },
   });

   setColumnWidths(sheet, [18, 18, 14, 28, 22, 18, 30, 13, 15, 16, 22, 18, 24]);

   const fromStr = dayjs(report.from).isValid()
      ? dayjs(report.from).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");
   const toStr = dayjs(report.to).isValid()
      ? dayjs(report.to).format("YYYY-MM-DD")
      : dayjs().format("YYYY-MM-DD");

   await downloadWorkbookAsExcel(workbook, `salidas-detalle-equipo-${fromStr}_${toStr}.xlsx`);
}
