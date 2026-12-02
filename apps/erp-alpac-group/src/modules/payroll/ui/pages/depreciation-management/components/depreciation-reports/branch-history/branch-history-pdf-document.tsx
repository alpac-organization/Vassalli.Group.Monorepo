import { Document, Page, Text, View } from "@react-pdf/renderer";
import type { DepreciationBranchHistoryResponse } from "@app/modules/payroll/domain/ApiContract/Responses/depreciation-responses/depreciation-branch-history.response";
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
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";

type BranchHistoryPdfDocumentProps = PdfDocumentMeta & {
  data: DepreciationBranchHistoryResponse;
};

const PAYMENT_COLUMNS: PdfColumn<DepreciationPaymentResponse>[] = [
  { key: "code", label: "Código", flex: 1.1, render: (row) => row.collaborator_code || "—" },
  { key: "name", label: "Colaborador", flex: 3, render: (row) => row.collaborator_full_name },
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
  { key: "status", label: "Estado", flex: 1.2, render: (row) => PAYMENT_STATUS_LABEL[row.status] ?? row.status },
];

const sumBy = (
  payments: DepreciationPaymentResponse[],
  field: "gross_amount" | "deduction_amount" | "net_amount",
): number => payments.reduce((total, payment) => total + payment[field], 0);

export const BranchHistoryPdfDocument = ({
  companyName,
  logoUrl,
  generatedAt,
  filterLines,
  data,
}: BranchHistoryPdfDocumentProps) => (
  <Document title="Historial de depreciación por sucursal">
    <Page size="A4" orientation="landscape" style={pdfStyles.page}>
      <PdfHeader
        logoUrl={logoUrl}
        companyName={companyName}
        title="Historial de depreciación por sucursal"
        details={[`Sucursal: ${data.branch_name}`, ...filterLines]}
      />

      <PdfSummary
        items={[
          { label: "PERÍODOS", value: String(data.periods.length) },
          { label: "TOTAL BRUTO", value: formatNio(data.total_gross_amount) },
          { label: "TOTAL DEDUCCIONES", value: formatNio(data.total_deduction_amount) },
          { label: "TOTAL NETO", value: formatNio(data.total_net_amount) },
        ]}
      />

      {data.periods.length === 0 ? (
        <Text style={pdfStyles.emptyText}>
          No hay períodos de depreciación para los filtros indicados.
        </Text>
      ) : (
        data.periods.map(({ period, payments }) => (
          <View key={period.depreciation_period_id}>
            <Text style={pdfStyles.sectionTitle} minPresenceAhead={60}>
              {formatPeriodLabel(period.year, period.month)} ·{" "}
              {PERIOD_STATUS_LABEL[period.status] ?? period.status}
            </Text>
            <Text style={pdfStyles.sectionMeta}>
              {formatDateToSpanishWords(period.start_date)} al{" "}
              {formatDateToSpanishWords(period.end_date)}
              {period.closed_by_name ? ` · Cerrado por ${period.closed_by_name}` : ""} ·
              Pendientes: {period.pending_payments_count} · Aprobados:{" "}
              {period.approved_payments_count} · Pagados: {period.paid_payments_count}
            </Text>

            <PdfTable
              columns={PAYMENT_COLUMNS}
              rows={payments}
              totals={{
                name: "Subtotal del período",
                gross: formatNio(sumBy(payments, "gross_amount")),
                deduction: formatNio(sumBy(payments, "deduction_amount")),
                net: formatNio(sumBy(payments, "net_amount")),
              }}
            />
          </View>
        ))
      )}

      <PdfFooter generatedAt={generatedAt} />
    </Page>
  </Document>
);
