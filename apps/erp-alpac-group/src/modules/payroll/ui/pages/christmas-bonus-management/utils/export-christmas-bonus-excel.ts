import type { ChristmasBonusSettlementDto } from "@app/modules/payroll/domain/ApiContract/Responses/christmas-bonus-responses/christmas-bonus-settlement.response";
import { ChristmasBonusSalaryTypeEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-salary-type.enum";
import { ChristmasBonusSettlementStatusEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-status.enum";
import { ChristmasBonusSettlementTypeEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";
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
import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";
import { formatDate } from "@app/shared/utils/string.utils";
import type { Workbook, Worksheet } from "exceljs";

export const EXPORT_PAGE_SIZE = 100;

const CURRENCY_FMT = '#,##0.00;[Red]-#,##0.00;"-"';
const INT_FMT = "#,##0";
const DECIMAL_FMT = "#,##0.00";

export async function fetchAllPaginatedItems<T>(
  fetchPage: (pageNumber: number, pageSize: number) => Promise<PaginateBaseResponse<T>>,
): Promise<T[]> {
  const firstPage = await fetchPage(1, EXPORT_PAGE_SIZE);
  const items: T[] = [...(firstPage.data ?? [])];
  const totalRecords = firstPage.total ?? items.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / EXPORT_PAGE_SIZE));

  for (let page = 2; page <= totalPages; page += 1) {
    const nextPage = await fetchPage(page, EXPORT_PAGE_SIZE);
    const pageData = nextPage.data ?? [];
    if (pageData.length === 0) break;
    items.push(...pageData);
  }

  return items;
}

type ExcelColumnDef = {
  key: string;
  label: string;
  width: number;
};

const SETTLEMENT_COLUMNS: readonly ExcelColumnDef[] = [
  { key: "collaborator", label: "Colaborador", width: 32 },
  { key: "identification", label: "Identificación", width: 18 },
  { key: "branch", label: "Sucursal", width: 26 },
  { key: "cycle", label: "Ciclo", width: 10 },
  { key: "type", label: "Tipo", width: 18 },
  { key: "salaryType", label: "Tipo Salario", width: 20 },
  { key: "referenceSalary", label: "Salario Referencia", width: 18 },
  { key: "eligibleDays", label: "Días Elegibles", width: 14 },
  { key: "bonusDays", label: "Días Aguinaldo", width: 15 },
  { key: "gross", label: "Aguinaldo Bruto", width: 18 },
  { key: "advances", label: "Adelantos", width: 16 },
  { key: "childSupport", label: "Pensión Alimenticia", width: 18 },
  { key: "amountToPay", label: "A Pagar", width: 18 },
  { key: "excess", label: "Exceso a Recuperar", width: 18 },
  { key: "status", label: "Estado", width: 14 },
  { key: "cutoffDate", label: "Fecha de Corte", width: 15 },
  { key: "paidAt", label: "Fecha de Pago", width: 15 },
];

async function appendCompanyLogo(
  wb: Workbook,
  ws: Worksheet,
  logoUrl: string | null | undefined,
  colCount: number,
): Promise<void> {
  if (!logoUrl) return;

  try {
    const res = await fetch(logoUrl);
    if (!res.ok) return;

    const arrayBuffer = await res.arrayBuffer();
    const extMatch = logoUrl.match(/\.(\w+)(?:\?.*)?$/);
    const rawExt = extMatch?.[1]?.toLowerCase() ?? "png";
    const extension: "png" | "jpeg" | "gif" =
      rawExt === "jpg" || rawExt === "jpeg"
        ? "jpeg"
        : rawExt === "gif"
          ? "gif"
          : "png";

    const imageId = wb.addImage({ buffer: arrayBuffer, extension });
    const naturalSize = await getImageNaturalSize(arrayBuffer);
    const logoSize = fitImageInBox(
      naturalSize.width,
      naturalSize.height,
      LOGO_MAX_WIDTH,
      LOGO_MAX_HEIGHT,
    );

    ws.addImage(imageId, {
      tl: { col: colCount, row: 0 },
      ext: { width: logoSize.width, height: logoSize.height },
      editAs: "oneCell",
    });
  } catch {
    console.warn("No se pudo agregar el logo al reporte Excel de Aguinaldo");
  }
}

function setupSheetHeader(
  ws: Worksheet,
  columns: readonly ExcelColumnDef[],
  title: string,
  subtitle: string,
): void {
  const colCount = columns.length;
  ws.columns = columns.map((col) => ({ width: col.width }));
  ws.getColumn(colCount + 1).width = 18;

  const titleRow = ws.addRow([title]);
  ws.mergeCells(1, 1, 1, colCount);
  titleRow.height = LOGO_MAX_HEIGHT + 8;
  const titleCell = titleRow.getCell(1);
  titleCell.font = { bold: true, size: 14 };
  titleCell.alignment = { horizontal: "center", vertical: "middle" };

  const subtitleRow = ws.addRow([subtitle]);
  ws.mergeCells(2, 1, 2, colCount);
  subtitleRow.height = 18;
  const subtitleCell = subtitleRow.getCell(1);
  subtitleCell.font = { size: 10, color: { argb: C.subtitleText } };
  subtitleCell.alignment = { horizontal: "center", vertical: "middle" };

  const headerRow = ws.addRow(columns.map((col) => col.label));
  headerRow.height = 24;
  for (let c = 1; c <= colCount; c += 1) {
    const cell = headerRow.getCell(c);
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

function downloadWorkbook(wb: Workbook, fileName: string): Promise<void> {
  return wb.xlsx.writeBuffer().then((buf) => {
    const blob = new Blob([buf], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });
}

export type ExportChristmasBonusSettlementsExcelParams = {
  data: ChristmasBonusSettlementDto[];
  filtersSummary?: string;
  logoUrl?: string | null;
};

export async function exportChristmasBonusSettlementsExcel({
  data,
  filtersSummary,
  logoUrl,
}: ExportChristmasBonusSettlementsExcelParams): Promise<void> {
  const { Workbook } = await import("exceljs");
  const wb = new Workbook();
  wb.creator = "ALPAC ERP";

  const colCount = SETTLEMENT_COLUMNS.length;
  const ws = wb.addWorksheet("Pago de Aguinaldo", {
    pageSetup: {
      orientation: "landscape",
      paperSize: 5,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
    views: [{ state: "frozen", ySplit: 3 }],
  });

  setupSheetHeader(
    ws,
    SETTLEMENT_COLUMNS,
    "Reporte de Pago de Aguinaldo",
    filtersSummary?.trim() || "Todas las liquidaciones consultadas",
  );

  let totalGross = 0;
  let totalAdvances = 0;
  let totalChildSupport = 0;
  let totalToPay = 0;
  let totalExcess = 0;

  data.forEach((item) => {
    totalGross += item.gross_entitlement ?? 0;
    totalAdvances += item.advances_paid ?? 0;
    totalChildSupport += item.child_support_withholding ?? 0;
    totalToPay += item.amount_to_pay ?? 0;
    totalExcess += item.excess_advances_to_recover ?? 0;

    const row = ws.addRow([
      item.collaborator_fullname?.trim() || "—",
      item.identification_number?.trim() || "—",
      item.branch_name?.trim() || "—",
      item.period_end_year,
      ChristmasBonusSettlementTypeEnum[item.type]?.label ?? String(item.type),
      ChristmasBonusSalaryTypeEnum[item.salary_type_snapshot]?.label ??
        String(item.salary_type_snapshot),
      item.reference_salary ?? 0,
      item.eligible_days ?? 0,
      item.christmas_bonus_days ?? 0,
      item.gross_entitlement ?? 0,
      item.advances_paid ?? 0,
      item.child_support_withholding ?? 0,
      item.amount_to_pay ?? 0,
      item.excess_advances_to_recover ?? 0,
      ChristmasBonusSettlementStatusEnum[item.status]?.label ??
        String(item.status),
      formatDate(item.cutoff_date) || "—",
      formatDate(item.paid_at ?? "") || "—",
    ]);

    row.height = 20;

    for (let c = 1; c <= colCount; c += 1) {
      const cell = row.getCell(c);
      cell.border = THIN_BORDER;
      cell.font = { size: 9 };

      const isCurrencyCol = c === 7 || (c >= 10 && c <= 14);
      const isCenteredCol =
        c === 2 || c === 4 || c === 5 || c === 6 || c >= 15;

      cell.alignment = {
        vertical: "middle",
        horizontal:
          isCurrencyCol || c === 8 || c === 9
            ? "right"
            : isCenteredCol
              ? "center"
              : "left",
      };

      if (isCurrencyCol) {
        cell.numFmt = CURRENCY_FMT;
      } else if (c === 8) {
        cell.numFmt = INT_FMT;
      } else if (c === 9) {
        cell.numFmt = DECIMAL_FMT;
      }
    }
  });

  const totalsRow = ws.addRow([
    "Total",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    totalGross,
    totalAdvances,
    totalChildSupport,
    totalToPay,
    totalExcess,
    "",
    "",
    "",
  ]);
  totalsRow.height = 22;

  for (let c = 1; c <= colCount; c += 1) {
    const cell = totalsRow.getCell(c);
    cell.border = THIN_BORDER;
    cell.font = { bold: true, size: 9, color: { argb: C.globalText } };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: C.globalBg },
    };
    const isTotalCol = c >= 10 && c <= 14;
    cell.alignment = {
      vertical: "middle",
      horizontal: isTotalCol ? "right" : "center",
    };
    if (isTotalCol) {
      cell.numFmt = CURRENCY_FMT;
    }
  }
  ws.mergeCells(totalsRow.number, 1, totalsRow.number, 2);

  await appendCompanyLogo(wb, ws, logoUrl, colCount);

  const today = new Date().toISOString().split("T")[0];
  await downloadWorkbook(wb, `pago-aguinaldo-${today}.xlsx`);
}
