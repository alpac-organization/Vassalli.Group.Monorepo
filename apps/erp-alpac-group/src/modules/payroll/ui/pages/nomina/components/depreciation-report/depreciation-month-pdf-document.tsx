import { Document, Page, Text } from "@react-pdf/renderer";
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
  projectedNote,
} from "@app/modules/payroll/ui/pages/nomina/components/depreciation-report/utils/depreciation-report.utils";

type DepreciationMonthPdfDocumentProps = PdfDocumentMeta & {
  report: DepreciationMonthReport;
  branchName?: string;
};

const ITEM_COLUMNS: PdfColumn<DepreciationItemApi>[] = [
  { key: "code", label: "Código", flex: 1, render: (row) => row.collaborator_code || "—" },
  { key: "name", label: "Colaborador", flex: 2.8, render: (row) => row.collaborator_full_name || "—" },
  { key: "assigned", label: "Monto asignado", flex: 1.3, align: "right", render: formatOriginalAmount },
  { key: "monthly", label: "Mensual (C$)", flex: 1.3, align: "right", render: (row) => formatNio(row.monthly_amount) },
  {
    key: "days",
    label: "Días (elegibles/base)",
    flex: 1.2,
    align: "right",
    render: (row) => `${row.eligible_days}/${row.base_days}`,
  },
  {
    key: "subsidy",
    label: "Días subsidio",
    flex: 0.9,
    align: "right",
    render: (row) => String(row.subsidy_deducted_days),
  },
  { key: "gross", label: "Bruto", flex: 1.3, align: "right", render: (row) => formatNio(row.gross_amount) },
  { key: "deduction", label: "Deducción", flex: 1.3, align: "right", render: (row) => formatNio(row.deduction_amount) },
  { key: "net", label: "Neto", flex: 1.3, align: "right", render: (row) => formatNio(row.net_amount) },
];

export const DepreciationMonthPdfDocument = ({
  companyName,
  logoUrl,
  generatedAt,
  filterLines,
  report,
  branchName,
}: DepreciationMonthPdfDocumentProps) => {
  const title = `Depreciación ${formatPeriodLabel(report.year, report.month)}`;
  const note = projectedNote(report);

  return (
    <Document title={title}>
      <Page size="A4" orientation="landscape" style={pdfStyles.page}>
        <PdfHeader
          logoUrl={logoUrl}
          companyName={companyName}
          title={title}
          details={[
            ...(branchName ? [`Sucursal: ${branchName}`] : []),
            `${report.days_in_month} días calendario`,
            ...filterLines,
          ]}
        />

        <PdfSummary
          items={[
            { label: "COLABORADORES", value: String(report.total_collaborators) },
            { label: "TIPO DE CAMBIO", value: formatExchangeRate(report.exchange_rate) },
            { label: "TOTAL BRUTO", value: formatNio(report.total_gross_amount) },
            { label: "TOTAL DEDUCCIONES", value: formatNio(report.total_deduction_amount) },
            { label: "TOTAL NETO", value: formatNio(report.total_net_amount) },
          ]}
        />

        {note && <Text style={pdfStyles.sectionMeta}>{note}</Text>}

        {report.items.length === 0 ? (
          <Text style={pdfStyles.emptyText}>
            No hay colaboradores con depreciación para el mes y filtros indicados.
          </Text>
        ) : (
          <PdfTable
            columns={ITEM_COLUMNS}
            rows={report.items}
            totals={{
              name: "Total",
              gross: formatNio(report.total_gross_amount),
              deduction: formatNio(report.total_deduction_amount),
              net: formatNio(report.total_net_amount),
            }}
          />
        )}

        <PdfFooter generatedAt={generatedAt} />
      </Page>
    </Document>
  );
};
