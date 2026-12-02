import { Document, Page, Text } from "@react-pdf/renderer";
import type { DepreciationCollaboratorHistoryResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-collaborator-history.response";
import type { DepreciationPaymentResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-payment.response";
import { pdfStyles } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/shared/depreciation-pdf.styles";
import {
  PdfFooter,
  PdfHeader,
  PdfSummary,
  PdfTable,
} from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/shared/depreciation-pdf-parts";
import type {
  PdfColumn,
  PdfDocumentMeta,
} from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/shared/depreciation-pdf.types";
import {
  PAYMENT_STATUS_LABEL,
  PERIOD_STATUS_LABEL,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.constants";
import {
  formatNio,
  formatPeriodLabel,
} from "@app/modules/payroll/ui/pages/depreciation-management/utils/depreciation-management.utils";
import { formatIdentificationNumber } from "@app/shared/utils/string.utils";

type CollaboratorHistoryPdfDocumentProps = PdfDocumentMeta & {
  data: DepreciationCollaboratorHistoryResponse;
};

const PAYMENT_COLUMNS: PdfColumn<DepreciationPaymentResponse>[] = [
  {
    key: "period",
    label: "Período",
    flex: 1.6,
    render: (row) => formatPeriodLabel(row.year, row.month),
  },
  {
    key: "periodStatus",
    label: "Estado del período",
    flex: 1.4,
    render: (row) => PERIOD_STATUS_LABEL[row.period_status] ?? row.period_status,
  },
  {
    key: "days",
    label: "Días (elegibles/base)",
    flex: 1.4,
    align: "right",
    render: (row) => `${row.eligible_days}/${row.base_days}`,
  },
  {
    key: "deducted",
    label: "Días deducidos",
    flex: 1.1,
    align: "right",
    render: (row) => String(row.deducted_days),
  },
  { key: "gross", label: "Bruto", flex: 1.4, align: "right", render: (row) => formatNio(row.gross_amount) },
  {
    key: "deduction",
    label: "Deducción",
    flex: 1.4,
    align: "right",
    render: (row) => formatNio(row.deduction_amount),
  },
  { key: "net", label: "Neto", flex: 1.4, align: "right", render: (row) => formatNio(row.net_amount) },
  {
    key: "rate",
    label: "Tasa de cambio",
    flex: 1.2,
    align: "right",
    render: (row) => (row.exchange_rate ? row.exchange_rate.toFixed(4) : "—"),
  },
  { key: "status", label: "Estado del pago", flex: 1.3, render: (row) => PAYMENT_STATUS_LABEL[row.status] ?? row.status },
];

export const CollaboratorHistoryPdfDocument = ({
  companyName,
  logoUrl,
  generatedAt,
  filterLines,
  data,
}: CollaboratorHistoryPdfDocumentProps) => (
  <Document title="Historial de depreciación por colaborador">
    <Page size="A4" orientation="landscape" style={pdfStyles.page}>
      <PdfHeader
        logoUrl={logoUrl}
        companyName={companyName}
        title="Historial de depreciación por colaborador"
        details={[
          `Colaborador: ${data.full_name} · Identificación: ${formatIdentificationNumber(data.identification_number)} · Código: ${data.collaborator_code || "—"}`,
          ...filterLines,
        ]}
      />

      <PdfSummary
        items={[
          { label: "PAGOS", value: String(data.payments.length) },
          { label: "TOTAL BRUTO", value: formatNio(data.total_gross_amount) },
          { label: "TOTAL DEDUCCIONES", value: formatNio(data.total_deduction_amount) },
          { label: "TOTAL NETO", value: formatNio(data.total_net_amount) },
        ]}
      />

      {data.payments.length === 0 ? (
        <Text style={pdfStyles.emptyText}>
          El colaborador no tiene pagos de depreciación para los filtros indicados.
        </Text>
      ) : (
        <PdfTable
          columns={PAYMENT_COLUMNS}
          rows={data.payments}
          totals={{
            period: "Total",
            gross: formatNio(data.total_gross_amount),
            deduction: formatNio(data.total_deduction_amount),
            net: formatNio(data.total_net_amount),
          }}
        />
      )}

      <PdfFooter generatedAt={generatedAt} />
    </Page>
  </Document>
);
