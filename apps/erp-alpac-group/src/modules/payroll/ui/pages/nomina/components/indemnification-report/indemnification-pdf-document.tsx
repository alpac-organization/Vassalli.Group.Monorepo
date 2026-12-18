import type { IndemnificationReportItem } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import {
  buildPeriodSubtitle,
  formatIsoDateToDmy,
  formatMoneyNi,
  formatNumberNi,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-report.utils";
import {
  TabularPayrollPdfDocument,
  type TabularPdfColumn,
} from "@app/modules/payroll/ui/pages/nomina/utils/tabular-payroll-pdf-document";

export type IndemnificationPdfDocumentProps = {
  rows: IndemnificationReportItem[];
  branchName: string;
  startDate?: string;
  endDate?: string;
  logoUrl?: string | null;
};

const COLUMNS: readonly TabularPdfColumn<IndemnificationReportItem>[] = [
  {
    key: "code",
    label: "Código",
    flexGrow: 0.8,
    value: (r) => r.collaborator_code || "—",
  },
  {
    key: "name",
    label: "Colaborador",
    flexGrow: 2.2,
    value: (r) => r.collaborator_full_name || "—",
  },
  {
    key: "area",
    label: "Área",
    flexGrow: 1.4,
    value: (r) => r.area_name || "—",
  },
  {
    key: "entryDate",
    label: "Ingreso",
    flexGrow: 0.9,
    align: "center",
    value: (r) => formatIsoDateToDmy(r.entry_date),
  },
  {
    key: "years",
    label: "Años Indem.",
    flexGrow: 0.9,
    align: "right",
    value: (r) => formatNumberNi(r.indemnification_years),
  },
  {
    key: "seniority",
    label: "Antigüedad (C$)",
    flexGrow: 1.2,
    align: "right",
    value: (r) => formatMoneyNi(r.indemnification_seniority),
  },
  {
    key: "value",
    label: "Valor Indem. (C$)",
    flexGrow: 1.3,
    align: "right",
    value: (r) => formatMoneyNi(r.indemnification_value),
  },
];

export function IndemnificationPdfDocument({
  rows,
  branchName,
  startDate,
  endDate,
  logoUrl,
}: IndemnificationPdfDocumentProps) {
  const totalYears = rows.reduce((sum, r) => sum + r.indemnification_years, 0);
  const totalSeniority = rows.reduce(
    (sum, r) => sum + r.indemnification_seniority,
    0,
  );
  const totalValue = rows.reduce((sum, r) => sum + r.indemnification_value, 0);

  return (
    <TabularPayrollPdfDocument
      title="Reporte de Provisión de Indemnización"
      branchName={branchName}
      periodLabel={
        buildPeriodSubtitle(startDate, endDate) || "Última nómina con provisión"
      }
      logoUrl={logoUrl}
      emptyMessage="No se encontraron registros de indemnización para los filtros seleccionados."
      columns={COLUMNS}
      rows={rows}
      getRowKey={(r, i) => `${r.collaborator_id}-${i}`}
      totals={{
        label: `TOTAL (${rows.length} colaboradores)`,
        spanCount: 4,
        values: {
          4: formatNumberNi(totalYears),
          5: formatMoneyNi(totalSeniority),
          6: formatMoneyNi(totalValue),
        },
      }}
    />
  );
}
