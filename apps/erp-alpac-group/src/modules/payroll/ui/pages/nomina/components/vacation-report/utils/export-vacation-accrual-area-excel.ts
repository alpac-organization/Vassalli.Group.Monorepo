import type { ExportVacationAccrualAreaExcelParams } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/types/vacation-accrual-area.types";
import {
  getVacationAccrualAreaColumns,
  isFirstFortnightPeriod,
  rawVacationAccrualAreaTotals,
} from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/utils/vacation-accrual-area.utils";
import { formatDate } from "@app/shared/utils/string.utils";
import {
  C,
  THIN_BORDER,
} from "@app/modules/payroll/ui/utils/reports/excel-theme";
import { appendExcelLogo } from "@app/modules/payroll/ui/utils/reports/excel-logo";
import { buildPeriodFileName, downloadWorkbook } from "@app/modules/payroll/ui/utils/reports/report-file";

function vacationAccrualColWidth(key: string): number {
  if (key === "collaborator_code" || key === "entry_date") return 14;
  if (key === "vacation_balance" || key === "agui_days") return 11;
  return 13;
}

function buildPeriodLabel(startDate?: string, endDate?: string): string {
  const startLabel = startDate?.trim() ? formatDate(startDate.trim()) : "—";
  const endLabel = endDate?.trim() ? formatDate(endDate.trim()) : "—";
  return `Período: ${startLabel} al ${endLabel}`;
}

export async function exportVacationAccrualAreaExcel({
  report,
  branchName,
  startDate,
  endDate,
  logoUrl,
}: ExportVacationAccrualAreaExcelParams): Promise<void> {
  const { Workbook } = await import("exceljs");

  const isFirstPeriod = isFirstFortnightPeriod(startDate, endDate);
  const columns = getVacationAccrualAreaColumns(isFirstPeriod);
  const colCount = columns.length;

  const wb = new Workbook();
  wb.creator = "ALPAC ERP";

  const ws = wb.addWorksheet("Acumulado Vacaciones", {
    pageSetup: {
      orientation: "landscape",
      paperSize: 5,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
    views: [{ state: "frozen", ySplit: 3 }],
  });

  ws.columns = columns.map((col) => ({
    width: vacationAccrualColWidth(col.key),
  }));

  {
    const row = ws.addRow([
      `Acumulado de Vacaciones por Área - ${branchName ?? ""}`,
    ]);
    ws.mergeCells(1, 1, 1, colCount);
    row.height = 36;
    const cell = row.getCell(1);
    cell.font = { bold: true, size: 14 };
    cell.alignment = {
      horizontal: "center",
      vertical: "middle",
      wrapText: true,
    };
  }

  {
    const row = ws.addRow([buildPeriodLabel(startDate, endDate)]);
    ws.mergeCells(2, 1, 2, colCount);
    row.height = 18;
    const cell = row.getCell(1);
    cell.font = { size: 10, color: { argb: C.subtitleText } };
    cell.alignment = { horizontal: "center", vertical: "middle" };
  }

  {
    const row = ws.addRow(columns.map((col) => col.label));
    row.height = 32;
    for (let c = 1; c <= colCount; c++) {
      const cell = row.getCell(c);
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: C.headerBg },
      };
      cell.font = { bold: true, size: 8 };
      cell.alignment = {
        horizontal: "center",
        vertical: "middle",
        wrapText: true,
      };
      cell.border = THIN_BORDER;
    }
  }

  for (const { area_name: areaName, rows: areaRows, cost_centers: costCenters, totals: areaTotals } of report.areas) {
    {
      const row = ws.addRow([areaName.toUpperCase()]);
      const rn = row.number;
      ws.mergeCells(rn, 1, rn, colCount);
      row.height = 16;
      const cell = row.getCell(1);
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: C.areaHeaderBg },
      };
      cell.font = { bold: true, size: 8, color: { argb: C.areaHeaderText } };
      cell.alignment = { horizontal: "left", vertical: "middle" };
    }

    if (costCenters?.length) {
      for (const cc of costCenters) {
        {
          const row = ws.addRow([
            `  Centro de Costo: ${cc.cost_center_name.toUpperCase()}`,
          ]);
          const rn = row.number;
          ws.mergeCells(rn, 1, rn, colCount);
          row.height = 15;
          const cell = row.getCell(1);
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: C.costCenterHeaderBg },
          };
          cell.font = {
            bold: true,
            size: 8,
            color: { argb: C.costCenterHeaderText },
          };
          cell.alignment = { horizontal: "left", vertical: "middle" };
          cell.border = THIN_BORDER;
        }

        for (const item of cc.rows) {
          const row = ws.addRow(
            columns.map((col) =>
              col.getValue ? col.getValue(item) : col.render(item),
            ),
          );
          row.height = 14;
          for (let c = 1; c <= colCount; c++) {
            const cell = row.getCell(c);
            cell.font = { size: 8 };
            cell.alignment = { vertical: "middle" };
            cell.border = THIN_BORDER;
          }
        }

        {
          const totals = rawVacationAccrualAreaTotals(cc.totals, columns);
          const label = `Subtotal ${cc.cost_center_name} (${cc.totals.collaborators} colab.)`;
          const rowData = columns.map((col, i) =>
            i === 0 ? label : (totals[col.key] ?? ""),
          );
          const row = ws.addRow(rowData);
          row.height = 14;
          for (let c = 1; c <= colCount; c++) {
            const cell = row.getCell(c);
            cell.fill = {
              type: "pattern",
              pattern: "solid",
              fgColor: { argb: C.costCenterTotalsBg },
            };
            cell.font = {
              bold: true,
              size: 8,
              color: { argb: C.costCenterTotalsText },
            };
            cell.alignment = { vertical: "middle" };
            cell.border = THIN_BORDER;
          }
        }
      }
    } else {
      for (const item of areaRows) {
        const row = ws.addRow(
          columns.map((col) =>
            col.getValue ? col.getValue(item) : col.render(item),
          ),
        );
        row.height = 14;
        for (let c = 1; c <= colCount; c++) {
          const cell = row.getCell(c);
          cell.font = { size: 8 };
          cell.alignment = { vertical: "middle" };
          cell.border = THIN_BORDER;
        }
      }
    }

    {
      const totals = rawVacationAccrualAreaTotals(areaTotals, columns);
      const label = `Total ${areaName} (${areaTotals.collaborators} colab.)`;
      const rowData = columns.map((col, i) =>
        i === 0 ? label : (totals[col.key] ?? ""),
      );
      const row = ws.addRow(rowData);
      row.height = 14;
      for (let c = 1; c <= colCount; c++) {
        const cell = row.getCell(c);
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: C.areaTotalsBg },
        };
        cell.font = { bold: true, size: 8, color: { argb: C.areaTotalsText } };
        cell.alignment = { vertical: "middle" };
        cell.border = THIN_BORDER;
      }
    }
  }

  {
    const totals = rawVacationAccrualAreaTotals(report.totals, columns);
    const label = `TOTAL GENERAL (${report.totals.collaborators} colaboradores)`;
    const rowData = columns.map((col, i) =>
      i === 0 ? label : (totals[col.key] ?? ""),
    );
    const row = ws.addRow(rowData);
    row.height = 16;
    for (let c = 1; c <= colCount; c++) {
      const cell = row.getCell(c);
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: C.globalBg },
      };
      cell.font = { bold: true, size: 8, color: { argb: C.globalText } };
      cell.alignment = { vertical: "middle" };
      cell.border = THIN_BORDER;
    }
  }

  await appendExcelLogo(wb, ws, logoUrl, Math.max(0, colCount - 2));

  const fileName = buildPeriodFileName({
    prefix: "reporte-acumulado-vacaciones",
    branchName,
    startDate,
    endDate,
  });

  await downloadWorkbook(wb, fileName);
}
