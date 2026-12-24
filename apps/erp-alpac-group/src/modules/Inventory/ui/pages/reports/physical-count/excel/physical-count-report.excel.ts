import dayjs from "dayjs";

import { resolveEnumEntry } from "@app/shared/utils/enum.utils";
import { PhysicalCountStatus } from "@app/modules/Inventory/domain/enums/physical-count-status.enum";
import type { IInventoryReportsServices } from "@app/modules/Inventory/application/interfaces/services/IInventoryReportsServices";
import type {
   PhysicalCountLine,
   PhysicalCountSummary,
} from "@app/modules/Inventory/domain/api-contract/responses/physical-count.response";
import {
   addReportHeader,
   createStyledWorkbook,
   downloadWorkbookAsExcel,
   EXCEL_NUM_FMT,
   formatExcelDateTime,
   freezeHeaderRow,
   setColumnWidths,
   styleDataRow,
   styleTableHeaderRow,
   styleTotalsRow,
} from "@app/modules/Inventory/ui/pages/reports/shared/excel/report-excel.utils";

const FETCH_PAGE_SIZE = 200;

export async function exportPhysicalCountReportExcel(params: {
   service: IInventoryReportsServices;
   company_id: string;
   module_code: string;
   physical_count_id: string;
   logoUrl?: string | null;
}): Promise<void> {
   const { service, company_id, module_code, physical_count_id, logoUrl } = params;

   const firstPage = await service.GetPhysicalCountLines({
      company_id,
      module_code,
      physical_count_id,
      page_number: 1,
      page_size: FETCH_PAGE_SIZE,
   });

   const summary: PhysicalCountSummary | undefined = firstPage.physical_count;
   const allLines: PhysicalCountLine[] = [...(firstPage.data ?? [])];
   const totalPages = Math.ceil((firstPage.total ?? allLines.length) / FETCH_PAGE_SIZE);

   for (let currentPage = 2; currentPage <= totalPages; currentPage += 1) {
      const nextPage = await service.GetPhysicalCountLines({
         company_id,
         module_code,
         physical_count_id,
         page_number: currentPage,
         page_size: FETCH_PAGE_SIZE,
      });
      allLines.push(...(nextPage.data ?? []));
   }

   const workbook = createStyledWorkbook();
   const sheet = workbook.addWorksheet("Levantamiento Físico");

   const headers = [
      "Código",
      "Producto",
      "Stock Sistema",
      "Stock Físico",
      "Diferencia",
      "Contado por",
      "Fecha Conteo",
      "Observaciones",
   ];

   const alignments = [
      "left",
      "left",
      "right",
      "right",
      "right",
      "left",
      "center",
      "left",
   ] as const;

   const shortId = physical_count_id.slice(0, 8).toUpperCase();
   const statusLabel = summary
      ? (resolveEnumEntry(PhysicalCountStatus, summary.status)?.label ?? String(summary.status))
      : "—";

   await addReportHeader(sheet, {
      workbook,
      logoUrl,
      title: `ACTA DE LEVANTAMIENTO FÍSICO · ${shortId}`,
      subtitle: summary?.notes?.trim() || "Registro de existencias físicas contadas en bodega",
      metadata: [
         { label: "Sucursal", value: summary?.branch_name || "—" },
         { label: "Estado", value: statusLabel },
         {
            label: "Creado por",
            value: `${summary?.created_by_name || "—"} (${formatExcelDateTime(summary?.created_at)})`,
         },
         {
            label: "Completado por",
            value: summary?.completed_by_name
               ? `${summary.completed_by_name} (${formatExcelDateTime(summary.completed_at)})`
               : "Pendiente",
         },
      ],
      columnCount: headers.length,
   });

   const headerRow = sheet.addRow(headers);
   styleTableHeaderRow(headerRow, [...alignments]);
   freezeHeaderRow(sheet, headerRow);

   let totalSystem = 0;
   let totalPhysical = 0;
   let totalDiff = 0;

   allLines.forEach((line, index) => {
      const sysStock = line.system_stock ?? 0;
      const physStock = line.physical_stock;
      const diff =
         line.difference ?? (physStock != null ? physStock - sysStock : null);

      totalSystem += sysStock;
      if (physStock != null) totalPhysical += physStock;
      if (diff != null) totalDiff += diff;

      const row = sheet.addRow([
         line.product_code?.toUpperCase() ?? "—",
         line.product_name ?? "—",
         sysStock,
         physStock ?? "",
         diff ?? "",
         line.counted_by_name ?? "—",
         formatExcelDateTime(line.counted_at),
         line.observations ?? "",
      ]);

      const numFormats: Record<number, string> = { 3: EXCEL_NUM_FMT };
      if (physStock != null) numFormats[4] = EXCEL_NUM_FMT;
      if (diff != null) numFormats[5] = EXCEL_NUM_FMT;

      styleDataRow(row, index % 2 === 1, {
         alignments: [...alignments],
         numFormats,
      });
   });

   const totalsRow = sheet.addRow([
      "TOTALES",
      `${allLines.length} productos`,
      totalSystem,
      totalPhysical,
      totalDiff,
      "",
      "",
      "",
   ]);

   styleTotalsRow(totalsRow, {
      alignments: [...alignments],
      numFormats: {
         3: EXCEL_NUM_FMT,
         4: EXCEL_NUM_FMT,
         5: EXCEL_NUM_FMT,
      },
   });

   setColumnWidths(sheet, [20, 34, 16, 16, 15, 24, 18, 34]);

   const dateSuffix = summary?.created_at && dayjs(summary.created_at).isValid()
      ? dayjs(summary.created_at).format("DD-MM-YYYY")
      : dayjs().format("DD-MM-YYYY");

   await downloadWorkbookAsExcel(workbook, `levantamiento-${dateSuffix}.xlsx`);
}
