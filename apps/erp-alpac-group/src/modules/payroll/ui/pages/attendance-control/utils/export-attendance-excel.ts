import dayjs from "dayjs";
import type { AttendanceRecordDto } from "@app/modules/payroll/domain/ApiContract/Responses/attendance-responses/get-attendance-records.response";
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

export type ExportAttendanceExcelParams = {
  records: AttendanceRecordDto[];
  startDate?: string | null;
  endDate?: string | null;
  identificationNumber?: string;
  fullName?: string;
  logoUrl?: string | null;
};

const COLUMNS = [
  { key: "date", label: "Fecha", width: 14 },
  { key: "identification", label: "Identificación", width: 20 },
  { key: "fullname", label: "Colaborador", width: 34 },
  { key: "device", label: "Dispositivo", width: 24 },
  { key: "entry", label: "Hora Entrada", width: 14 },
  { key: "exit", label: "Hora Salida", width: 14 },
  { key: "count", label: "Marcaciones", width: 14 },
  { key: "detail", label: "Detalle de Marcaciones", width: 48 },
] as const;

const COL_COUNT = COLUMNS.length;
const HEADER_ROW = 4;

export async function exportAttendanceExcel({
  records,
  startDate,
  endDate,
  identificationNumber,
  fullName,
  logoUrl,
}: ExportAttendanceExcelParams): Promise<void> {
  const { Workbook } = await import("exceljs");

  const wb = new Workbook();
  wb.creator = "ALPAC ERP";

  const ws = wb.addWorksheet("Asistencia", {
    pageSetup: {
      orientation: "landscape",
      paperSize: 5,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
    views: [{ state: "frozen", ySplit: HEADER_ROW }],
  });

  ws.columns = COLUMNS.map((col) => ({ width: col.width }));

  if (logoUrl) {
    try {
      const response = await fetch(logoUrl);
      if (response.ok) {
        const buffer = await response.arrayBuffer();
        const ext = logoUrl.toLowerCase().includes(".jpg") ? "jpeg" : "png";
        const natural = await getImageNaturalSize(buffer);
        const dims = natural
          ? fitImageInBox(natural.width, natural.height, LOGO_MAX_WIDTH, LOGO_MAX_HEIGHT)
          : { width: LOGO_MAX_WIDTH, height: LOGO_MAX_HEIGHT };
        const imageId = wb.addImage({ buffer, extension: ext });
        ws.addImage(imageId, {
          tl: { col: COL_COUNT - 1, row: 0 },
          ext: dims,
        });
      }
    } catch {
      // Continuar sin logo si falla la descarga
    }
  }

  ws.mergeCells(1, 1, 1, COL_COUNT - 1);
  const titleCell = ws.getCell(1, 1);
  titleCell.value = "Reporte de Control de Asistencia";
  titleCell.font = { bold: true, size: 14, color: { argb: C.headerBg } };
  titleCell.alignment = { vertical: "middle", horizontal: "left" };
  ws.getRow(1).height = 24;

  const filterParts: string[] = [];
  if (startDate && endDate) {
    filterParts.push(`Período: ${startDate} al ${endDate}`);
  }
  if (identificationNumber) {
    filterParts.push(`Identificación: ${identificationNumber}`);
  }
  if (fullName) {
    filterParts.push(`Colaborador: ${fullName}`);
  }

  ws.mergeCells(2, 1, 2, COL_COUNT - 1);
  const subtitleCell = ws.getCell(2, 1);
  subtitleCell.value =
    filterParts.length > 0 ? filterParts.join("  |  ") : "Todas las marcaciones consultadas";
  subtitleCell.font = { size: 10, italic: true };
  ws.getRow(2).height = 18;

  ws.getRow(3).height = 8;

  const headerRow = ws.getRow(HEADER_ROW);
  headerRow.height = 24;
  COLUMNS.forEach((col, index) => {
    const cell = headerRow.getCell(index + 1);
    cell.value = col.label;
    cell.font = { bold: true, color: { argb: C.headerText }, size: 10 };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: C.headerBg },
    };
    cell.alignment = { vertical: "middle", horizontal: "center" };
    cell.border = THIN_BORDER;
  });

  records.forEach((record, idx) => {
    const sorted = [...(record.markings ?? [])].sort(
      (a, b) => dayjs(a.read_time).valueOf() - dayjs(b.read_time).valueOf(),
    );
    const firstMark = sorted[0]?.read_time
      ? dayjs(sorted[0].read_time).format("HH:mm:ss")
      : "—";
    const lastMark =
      sorted.length > 1
        ? dayjs(sorted[sorted.length - 1].read_time).format("HH:mm:ss")
        : "—";
    const detailText =
      sorted.length > 0
        ? sorted
            .map(
              (m) =>
                `${dayjs(m.read_time).format("HH:mm:ss")} (${m.device_name || "Reloj"})`,
            )
            .join(" | ")
        : "Sin marcaciones";

    const devices = Array.from(
      new Set(
        sorted
          .map((m) => m.device_name?.trim())
          .filter((name): name is string => Boolean(name)),
      ),
    ).join(", ") || "—";

    const row = ws.getRow(HEADER_ROW + 1 + idx);
    row.height = 20;
    const values = [
      dayjs(record.date).format("DD/MM/YYYY"),
      record.identification_number || "—",
      record.collaborator_fullname || "—",
      devices,
      firstMark,
      lastMark,
      sorted.length,
      detailText,
    ];

    values.forEach((val, colIdx) => {
      const cell = row.getCell(colIdx + 1);
      cell.value = val;
      cell.font = { size: 10 };
      cell.border = THIN_BORDER;
      cell.alignment = {
        vertical: "middle",
        horizontal:
          colIdx === 2 || colIdx === 3 || colIdx === 7 ? "left" : "center",
      };
      if (idx % 2 === 1) {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: C.zebra },
        };
      }
    });
  });

  const suffix =
    startDate && endDate ? `${startDate}_al_${endDate}` : dayjs().format("YYYY-MM-DD");
  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `control_asistencia_${suffix}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
