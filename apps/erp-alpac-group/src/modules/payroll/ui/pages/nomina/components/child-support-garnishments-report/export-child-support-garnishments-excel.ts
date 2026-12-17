import type { ChildSupportGarnishmentReportItem } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import {
  exportTabularPayrollExcel,
  type TabularExcelColumn,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-excel";
import {
  buildPeriodSubtitle,
  EXCEL_MONEY_FMT,
  formatIsoDateToDmy,
  formatPaymentStatusLabel,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-report.utils";
import { buildDatedFileName } from "@app/modules/payroll/ui/utils/reports/report-file";

export type ExportChildSupportGarnishmentsExcelParams = {
  rows: ChildSupportGarnishmentReportItem[];
  branchName: string;
  startDate?: string;
  endDate?: string;
  logoUrl?: string | null;
};

const COLUMNS: readonly TabularExcelColumn<ChildSupportGarnishmentReportItem>[] =
  [
    { label: "Código", width: 14, value: (r) => r.collaborator_code || "—" },
    {
      label: "Colaborador",
      width: 30,
      value: (r) => r.collaborator_full_name || "—",
    },
    {
      label: "Acta / Oficio",
      width: 20,
      value: (r) => r.seizure_act_number ?? r.official_letter_number ?? "—",
    },
    {
      label: "Beneficiario",
      width: 26,
      value: (r) => r.beneficiary_name || "—",
    },
    {
      label: "Inicio",
      width: 14,
      align: "center",
      value: (r) => formatIsoDateToDmy(r.start_date),
    },
    {
      label: "% / Fijo",
      width: 12,
      align: "right",
      value: (r) => (r.is_percentage ? `${r.percentage ?? 0}%` : "Fijo"),
    },
    {
      label: "Deducido",
      width: 16,
      align: "right",
      numFmt: EXCEL_MONEY_FMT,
      value: (r) => r.amount_deducted ?? 0,
    },
    {
      label: "Total Retenido",
      width: 18,
      align: "right",
      numFmt: EXCEL_MONEY_FMT,
      value: (r) => r.total_retained ?? 0,
    },
    {
      label: "Estado",
      width: 16,
      align: "center",
      value: (r) => formatPaymentStatusLabel(r.payment_status),
    },
  ];

export async function exportChildSupportGarnishmentsExcel({
  rows,
  branchName,
  startDate,
  endDate,
  logoUrl,
}: ExportChildSupportGarnishmentsExcelParams): Promise<void> {
  const totalDeducted = rows.reduce((sum, r) => sum + r.amount_deducted, 0);
  const totalRetained = rows.reduce((sum, r) => sum + r.total_retained, 0);

  await exportTabularPayrollExcel({
    sheetName: "Embargos Alimenticios",
    title: "Reporte de Embargos Alimenticios",
    branchName,
    periodLabel: buildPeriodSubtitle(startDate, endDate),
    logoUrl,
    fileName: buildDatedFileName("embargos-alimenticios", branchName),
    columns: COLUMNS,
    rows,
    totals: {
      label: `TOTAL (${rows.length} registros)`,
      mergeCount: 6,
      values: {
        6: totalDeducted,
        7: totalRetained,
        8: "",
      },
    },
  });
}
