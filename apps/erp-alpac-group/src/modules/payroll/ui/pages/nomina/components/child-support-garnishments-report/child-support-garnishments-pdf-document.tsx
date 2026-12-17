import type { ChildSupportGarnishmentReportItem } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import {
  buildPeriodSubtitle,
  formatIsoDateToDmy,
  formatMoneyNi,
  formatPaymentStatusLabel,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-report.utils";
import {
  TabularPayrollPdfDocument,
  type TabularPdfColumn,
} from "@app/modules/payroll/ui/pages/nomina/utils/tabular-payroll-pdf-document";

export type ChildSupportGarnishmentsPdfDocumentProps = {
  rows: ChildSupportGarnishmentReportItem[];
  branchName: string;
  startDate?: string;
  endDate?: string;
  logoUrl?: string | null;
};

const COLUMNS: readonly TabularPdfColumn<ChildSupportGarnishmentReportItem>[] = [
  {
    key: "code",
    label: "Código",
    flexGrow: 0.7,
    value: (r) => r.collaborator_code || "—",
  },
  {
    key: "name",
    label: "Colaborador",
    flexGrow: 1.8,
    value: (r) => r.collaborator_full_name || "—",
  },
  {
    key: "actOrLetter",
    label: "Acta / Oficio",
    flexGrow: 1.1,
    value: (r) => r.seizure_act_number ?? r.official_letter_number ?? "—",
  },
  {
    key: "beneficiary",
    label: "Beneficiario",
    flexGrow: 1.4,
    value: (r) => r.beneficiary_name || "—",
  },
  {
    key: "startDate",
    label: "Inicio",
    flexGrow: 0.8,
    align: "center",
    value: (r) => formatIsoDateToDmy(r.start_date),
  },
  {
    key: "mode",
    label: "% / Fijo",
    flexGrow: 0.7,
    align: "right",
    value: (r) => (r.is_percentage ? `${r.percentage ?? 0}%` : "Fijo"),
  },
  {
    key: "deducted",
    label: "Deducido",
    flexGrow: 1.0,
    align: "right",
    value: (r) => formatMoneyNi(r.amount_deducted),
  },
  {
    key: "totalRetained",
    label: "Total Retenido",
    flexGrow: 1.0,
    align: "right",
    value: (r) => formatMoneyNi(r.total_retained),
  },
  {
    key: "status",
    label: "Estado",
    flexGrow: 0.8,
    align: "center",
    value: (r) => formatPaymentStatusLabel(r.payment_status),
  },
];

export function ChildSupportGarnishmentsPdfDocument({
  rows,
  branchName,
  startDate,
  endDate,
  logoUrl,
}: ChildSupportGarnishmentsPdfDocumentProps) {
  const totalDeducted = rows.reduce((sum, r) => sum + r.amount_deducted, 0);
  const totalRetained = rows.reduce((sum, r) => sum + r.total_retained, 0);

  return (
    <TabularPayrollPdfDocument
      title="Reporte de Embargos Alimenticios"
      branchName={branchName}
      periodLabel={buildPeriodSubtitle(startDate, endDate)}
      logoUrl={logoUrl}
      emptyMessage="No se encontraron embargos alimenticios para los filtros seleccionados."
      columns={COLUMNS}
      rows={rows}
      getRowKey={(r, i) => `${r.deduction_id}-${i}`}
      totals={{
        label: `TOTAL (${rows.length} registros)`,
        spanCount: 6,
        values: {
          6: formatMoneyNi(totalDeducted),
          7: formatMoneyNi(totalRetained),
          8: "",
        },
      }}
    />
  );
}
