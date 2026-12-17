import type { JudicialSeizureReportItem } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import {
  exportTabularPayrollExcel,
  type TabularExcelColumn,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-excel";
import {
  buildPeriodSubtitle,
  EXCEL_MONEY_FMT,
  formatPaymentStatusLabel,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-report.utils";
import { buildDatedFileName } from "@app/modules/payroll/ui/utils/reports/report-file";

export type ExportJudicialSeizuresExcelParams = {
  rows: JudicialSeizureReportItem[];
  branchName: string;
  startDate?: string;
  endDate?: string;
  logoUrl?: string | null;
};

const COLUMNS: readonly TabularExcelColumn<JudicialSeizureReportItem>[] = [
  { label: "Código", width: 14, value: (r) => r.collaborator_code || "—" },
  {
    label: "Colaborador",
    width: 32,
    value: (r) => r.collaborator_full_name || "—",
  },
  { label: "Descripción", width: 28, value: (r) => r.description || "—" },
  {
    label: "%",
    width: 10,
    align: "right",
    value: (r) => (r.percentage != null ? `${r.percentage}%` : "—"),
  },
  {
    label: "Deducido",
    width: 16,
    align: "right",
    numFmt: EXCEL_MONEY_FMT,
    value: (r) => r.amount_deducted ?? 0,
  },
  {
    label: "Deuda Total",
    width: 16,
    align: "right",
    numFmt: EXCEL_MONEY_FMT,
    value: (r) => r.total_debt ?? 0,
  },
  {
    label: "Pagado",
    width: 16,
    align: "right",
    numFmt: EXCEL_MONEY_FMT,
    value: (r) => r.total_paid ?? 0,
  },
  {
    label: "Saldo",
    width: 16,
    align: "right",
    numFmt: EXCEL_MONEY_FMT,
    value: (r) => r.remaining_balance ?? 0,
  },
  {
    label: "Estado",
    width: 16,
    align: "center",
    value: (r) => formatPaymentStatusLabel(r.payment_status),
  },
];

export async function exportJudicialSeizuresExcel({
  rows,
  branchName,
  startDate,
  endDate,
  logoUrl,
}: ExportJudicialSeizuresExcelParams): Promise<void> {
  const totalDeducted = rows.reduce((sum, r) => sum + r.amount_deducted, 0);
  const totalDebt = rows.reduce((sum, r) => sum + r.total_debt, 0);
  const totalPaid = rows.reduce((sum, r) => sum + r.total_paid, 0);
  const totalBalance = rows.reduce((sum, r) => sum + r.remaining_balance, 0);

  await exportTabularPayrollExcel({
    sheetName: "Embargos Judiciales",
    title: "Reporte de Embargos Judiciales",
    branchName,
    periodLabel: buildPeriodSubtitle(startDate, endDate),
    logoUrl,
    fileName: buildDatedFileName("embargos-judiciales", branchName),
    columns: COLUMNS,
    rows,
    totals: {
      label: `TOTAL (${rows.length} registros)`,
      mergeCount: 4,
      values: {
        4: totalDeducted,
        5: totalDebt,
        6: totalPaid,
        7: totalBalance,
        8: "",
      },
    },
  });
}
