import type { GetPayrollReportsDepreciationResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import {
  C,
  LOGO_MAX_HEIGHT,
  LOGO_MAX_WIDTH,
  THIN_BORDER,
} from "@app/modules/payroll/ui/pages/nomina/components/payroll-excel/constants/excel-constants";
import {
  fitImageInBox,
  getImageNaturalSize,
} from "@app/modules/payroll/ui/pages/nomina/components/payroll-excel/utils/fit-image-excel";
import { slugify } from "@app/modules/payroll/ui/pages/nomina/components/payroll-excel/utils/excel-helper";
import {
  buildDepreciationReportPeriodLabel,
  formatDepreciationAmount,
} from "../utils/depreciation-report.utils";

export type ExportDepreciationReportExcelParams = {
  data: GetPayrollReportsDepreciationResponse[];
  branchName: string;
  startDate?: string;
  endDate?: string;
  logoUrl?: string | null;
};

const COLUMNS = [
  { key: "code", label: "Idemplea", width: 14 },
  { key: "name", label: "Nombre", width: 36 },
  { key: "cordobas", label: "Córdobas", width: 18 },
  { key: "dolares", label: "Dólares", width: 18 },
  { key: "observation", label: "Observación", width: 32 },
] as const;

const COL_COUNT = COLUMNS.length;
const HEADER_ROW = 3;
const LOGO_COLUMN_INDEX = COL_COUNT;

export async function exportDepreciationReportExcel({
  data,
  branchName,
  startDate,
  endDate,
  logoUrl,
}: ExportDepreciationReportExcelParams): Promise<void> {
  const { Workbook } = await import("exceljs");

  const reportTitle = "Reporte de Depreciaciones";

  const wb = new Workbook();
  wb.creator = "ALPAC ERP";

  const ws = wb.addWorksheet("Depreciaciones", {
    pageSetup: {
      orientation: "portrait",
      paperSize: 5,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
    views: [{ state: "frozen", ySplit: HEADER_ROW }],
  });

  ws.columns = COLUMNS.map((col) => ({ width: col.width }));
  ws.getColumn(LOGO_COLUMN_INDEX + 1).width = 18;

  {
    const row = ws.addRow([`${reportTitle} - ${branchName ?? ""}`]);
    ws.mergeCells(1, 1, 1, COL_COUNT);
    row.height = LOGO_MAX_HEIGHT + 8;
    const cell = row.getCell(1);
    cell.font = { bold: true, size: 14 };
    cell.alignment = { horizontal: "center", vertical: "middle" };
  }

  {
    const periodLabel =
      buildDepreciationReportPeriodLabel(startDate, endDate) ??
      "Período no disponible";
    const row = ws.addRow([periodLabel]);
    ws.mergeCells(2, 1, 2, COL_COUNT);
    row.height = 18;
    const cell = row.getCell(1);
    cell.font = { size: 10, color: { argb: C.subtitleText } };
    cell.alignment = { horizontal: "center", vertical: "middle" };
  }

  {
    const row = ws.addRow(COLUMNS.map((col) => col.label));
    row.height = 24;
    for (let c = 1; c <= COL_COUNT; c += 1) {
      const cell = row.getCell(c);
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: C.headerBg },
      };
      cell.font = { bold: true, size: 10 };
      cell.alignment = {
        horizontal: "center",
        vertical: "middle",
        wrapText: true,
      };
      cell.border = THIN_BORDER;
    }
  }

  data.forEach((item) => {
    const row = ws.addRow([
      item.collaborator_code || "—",
      item.collaborator_fullname || "—",
      formatDepreciationAmount(item.amount_in_local, "NIO"),
      formatDepreciationAmount(item.amount_in_dollars, "USD"),
      item.description || "—",
    ]);

    row.height = 20;

    for (let c = 1; c <= COL_COUNT; c += 1) {
      const cell = row.getCell(c);
      cell.border = THIN_BORDER;
      cell.font = { size: 9 };
      cell.alignment = {
        vertical: "middle",
        horizontal: c >= 3 && c <= 4 ? "right" : "left",
      };
    }
  });

  if (data.length > 0) {
    const totalLocal = data.reduce(
      (sum, item) => sum + (item.amount_in_local ?? 0),
      0,
    );
    const totalDollars = data.reduce(
      (sum, item) => sum + (item.amount_in_dollars ?? 0),
      0,
    );
    const totalRow = ws.addRow([
      "TOTAL",
      "",
      formatDepreciationAmount(totalLocal, "NIO"),
      formatDepreciationAmount(totalDollars, "USD"),
      "",
    ]);
    totalRow.height = 22;
    for (let c = 1; c <= COL_COUNT; c += 1) {
      const cell = totalRow.getCell(c);
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: C.headerBg },
      };
      cell.border = THIN_BORDER;
      cell.font = { bold: true, size: 9 };
      cell.alignment = {
        vertical: "middle",
        horizontal: c >= 3 && c <= 4 ? "right" : "left",
      };
    }
  }

  if (logoUrl) {
    try {
      const res = await fetch(logoUrl);
      if (res.ok) {
        const arrayBuffer = await res.arrayBuffer();
        const extMatch = logoUrl.match(/\.(\w+)(?:\?.*)?$/);
        const rawExt = extMatch?.[1]?.toLowerCase() ?? "png";
        const extension = (rawExt === "jpg" ? "jpeg" : rawExt) as
          | "png"
          | "jpeg"
          | "gif";
        const imageId = wb.addImage({ buffer: arrayBuffer, extension });
        const naturalSize = await getImageNaturalSize(arrayBuffer);
        const logoSize = fitImageInBox(
          naturalSize.width,
          naturalSize.height,
          LOGO_MAX_WIDTH,
          LOGO_MAX_HEIGHT,
        );
        ws.addImage(imageId, {
          tl: { col: LOGO_COLUMN_INDEX, row: 0 },
          ext: { width: logoSize.width, height: logoSize.height },
          editAs: "oneCell",
        });
      }
    } catch {
      console.warn("No se pudo agregar el logo en Reporte de Depreciaciones");
    }
  }

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  const now = new Date().toISOString().split("T")[0];
  const branchSlug = slugify(branchName);
  link.download = `reporte-depreciaciones-${branchSlug}-${now}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
