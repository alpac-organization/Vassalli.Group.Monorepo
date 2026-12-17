import type { IndemnificationReportItem } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import {
  exportTabularPayrollExcel,
  type TabularExcelColumn,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-excel";
import {
  buildPeriodSubtitle,
  EXCEL_MONEY_FMT,
  EXCEL_NUM_FMT,
  formatIsoDateToDmy,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-report.utils";
import { buildDatedFileName } from "@app/modules/payroll/ui/utils/reports/report-file";

export type ExportIndemnificationExcelParams = {
  rows: IndemnificationReportItem[];
  branchName: string;
  startDate?: string;
  endDate?: string;
  logoUrl?: string | null;
};

const COLUMNS: readonly TabularExcelColumn<IndemnificationReportItem>[] = [
  { label: "Código", width: 14, value: (r) => r.collaborator_code || "—" },
  {
    label: "Colaborador",
    width: 34,
    value: (r) => r.collaborator_full_name || "—",
  },
  { label: "Área", width: 24, value: (r) => r.area_name || "—" },
  {
    label: "Ingreso",
    width: 14,
    align: "center",
    value: (r) => formatIsoDateToDmy(r.entry_date),
  },
  {
    label: "Años Indem.",
    width: 14,
    align: "right",
    numFmt: EXCEL_NUM_FMT,
    value: (r) => r.indemnification_years ?? 0,
  },
  {
    label: "Antigüedad (C$)",
    width: 18,
    align: "right",
    numFmt: EXCEL_MONEY_FMT,
    value: (r) => r.indemnification_seniority ?? 0,
  },
  {
    label: "Valor Indem. (C$)",
    width: 18,
    align: "right",
    numFmt: EXCEL_MONEY_FMT,
    value: (r) => r.indemnification_value ?? 0,
  },
];

export async function exportIndemnificationExcel({
  rows,
  branchName,
  startDate,
  endDate,
  logoUrl,
}: ExportIndemnificationExcelParams): Promise<void> {
  const totalYears = rows.reduce((sum, r) => sum + r.indemnification_years, 0);
  const totalSeniority = rows.reduce(
    (sum, r) => sum + r.indemnification_seniority,
    0,
  );
  const totalValue = rows.reduce((sum, r) => sum + r.indemnification_value, 0);

  await exportTabularPayrollExcel({
    sheetName: "Indemnización",
    title: "Reporte de Provisión de Indemnización",
    branchName,
    periodLabel:
      buildPeriodSubtitle(startDate, endDate) || "Última nómina con provisión",
    logoUrl,
    fileName: buildDatedFileName("reporte-indemnizacion", branchName),
    columns: COLUMNS,
    rows,
    totals: {
      label: `TOTAL (${rows.length} colaboradores)`,
      mergeCount: 4,
      values: {
        4: totalYears,
        5: totalSeniority,
        6: totalValue,
      },
    },
  });
}
