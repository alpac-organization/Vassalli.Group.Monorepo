import { Document, Page, Text, View } from "@react-pdf/renderer";
import type {
  DepreciationItemApi,
  DepreciationMonthReport,
} from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import { pdfStyles } from "@app/modules/payroll/ui/pages/nomina/components/depreciation-report/shared/depreciation-pdf.styles";
import {
  PdfFooter,
  PdfHeader,
  PdfSummary,
  PdfTable,
} from "@app/modules/payroll/ui/pages/nomina/components/depreciation-report/shared/depreciation-pdf-parts";
import type {
  PdfColumn,
  PdfDocumentMeta,
} from "@app/modules/payroll/ui/pages/nomina/components/depreciation-report/shared/depreciation-pdf.types";
import {
  formatExchangeRate,
  formatNio,
  formatOriginalAmount,
  formatPeriodLabel,
} from "@app/modules/payroll/ui/pages/nomina/components/depreciation-report/utils/depreciation-report.utils";

type DepreciationHistoryPdfDocumentProps = PdfDocumentMeta & {
  months: DepreciationMonthReport[];
  year?: number;
  branchName?: string;
};

const MONTH_COLUMNS: PdfColumn<DepreciationMonthReport>[] = [
  {
    key: "month",
    label: "Mes",
    flex: 1.6,
    render: (row) =>
      `${formatPeriodLabel(row.year, row.month)}${row.is_current_month ? " (proyectado)" : ""}`,
  },
  { key: "collaborators", label: "Colaboradores", flex: 1, align: "right", render: (row) => String(row.total_collaborators) },
  { key: "rate", label: "Tipo de cambio", flex: 1, align: "right", render: (row) => formatExchangeRate(row.exchange_rate) },
  { key: "gross", label: "Bruto", flex: 1.3, align: "right", render: (row) => formatNio(row.total_gross_amount) },
  { key: "deduction", label: "Deducción", flex: 1.3, align: "right", render: (row) => formatNio(row.total_deduction_amount) },
  { key: "net", label: "Neto", flex: 1.3, align: "right", render: (row) => formatNio(row.total_net_amount) },
];

const DETAIL_COLUMNS: PdfColumn<DepreciationItemApi>[] = [
  { key: "month", label: "Mes", flex: 1.3, render: (row) => formatPeriodLabel(row.year, row.month) },
  { key: "branch", label: "Sucursal", flex: 1.6, render: (row) => row.branch_name || "—" },
  { key: "assigned", label: "Monto asignado", flex: 1.2, align: "right", render: formatOriginalAmount },
  {
    key: "days",
    label: "Días (elegibles/base)",
    flex: 1.2,
    align: "right",
    render: (row) => `${row.eligible_days}/${row.base_days}`,
  },
  { key: "subsidy", label: "Días subsidio", flex: 0.9, align: "right", render: (row) => String(row.subsidy_deducted_days) },
  { key: "gross", label: "Bruto", flex: 1.2, align: "right", render: (row) => formatNio(row.gross_amount) },
  { key: "deduction", label: "Deducción", flex: 1.2, align: "right", render: (row) => formatNio(row.deduction_amount) },
  { key: "net", label: "Neto", flex: 1.2, align: "right", render: (row) => formatNio(row.net_amount) },
];

const sum = (
  months: DepreciationMonthReport[],
  field: "total_gross_amount" | "total_deduction_amount" | "total_net_amount",
): number => months.reduce((total, month) => total + month[field], 0);

export const DepreciationHistoryPdfDocument = ({
  companyName,
  logoUrl,
  generatedAt,
  filterLines,
  months,
  year,
  branchName,
}: DepreciationHistoryPdfDocumentProps) => {
  const title = year ? `Historial de depreciación ${year}` : "Historial de depreciación";
  const details = months.flatMap((month) => month.items);
  const collaboratorName = details[0]?.collaborator_full_name;

  return (
    <Document title={title}>
      <Page size="A4" orientation="landscape" style={pdfStyles.page}>
        <PdfHeader
          logoUrl={logoUrl}
          companyName={companyName}
          title={title}
          details={[
            ...(branchName ? [`Sucursal: ${branchName}`] : []),
            ...(collaboratorName ? [`Colaborador: ${collaboratorName}`] : []),
            ...filterLines,
          ]}
        />

        <PdfSummary
          items={[
            { label: "MESES", value: String(months.length) },
            { label: "TOTAL BRUTO", value: formatNio(sum(months, "total_gross_amount")) },
            { label: "TOTAL DEDUCCIONES", value: formatNio(sum(months, "total_deduction_amount")) },
            { label: "TOTAL NETO", value: formatNio(sum(months, "total_net_amount")) },
          ]}
        />

        <PdfTable
          columns={MONTH_COLUMNS}
          rows={months}
          totals={{
            month: "Total",
            gross: formatNio(sum(months, "total_gross_amount")),
            deduction: formatNio(sum(months, "total_deduction_amount")),
            net: formatNio(sum(months, "total_net_amount")),
          }}
        />

        {details.length > 0 && (
          <View>
            <Text style={pdfStyles.sectionTitle} minPresenceAhead={60}>
              Detalle del colaborador
            </Text>
            <PdfTable columns={DETAIL_COLUMNS} rows={details} />
          </View>
        )}

        <PdfFooter generatedAt={generatedAt} />
      </Page>
    </Document>
  );
};
