import {
  Document,
  Page,
  Text,
  View,
} from "@react-pdf/renderer";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { formatCurrency } from "@app/shared/utils/currency.utils";
import { styles } from "./utils/styles.bac-report";
import type { BacReportPdfProps } from "./types/bac-report.types";
import { buildBacReportPeriodLabel } from "./utils/bac-report.utils";
import { PdfReportHeader } from "@app/modules/payroll/ui/utils/reports/pdf-report-header";

export function BacReportPdfDocument({
  data,
  total,
  startDate,
  endDate,
  branchName,
}: BacReportPdfProps) {
  const { urlImage } = useCompanyStore();

  const periodLabel = buildBacReportPeriodLabel(startDate, endDate);
  return (
    <Document>
      <Page size="A4" orientation="portrait" style={styles.page}>
        <PdfReportHeader
          styles={styles}
          logoUrl={urlImage}
          title={"Reporte BAC"}
          branchName={branchName}
          periodLabel={periodLabel}
        />

        <View style={[styles.tableRow, styles.headerRow]} wrap={false} fixed>
          <View style={styles.cellReference}>
            <Text style={[styles.cellText, styles.headerCell]} wrap>
              Referencia
            </Text>
          </View>
          <View style={styles.cellName}>
            <Text style={[styles.cellText, styles.headerCell]} wrap>
              Nombre del Empleado
            </Text>
          </View>
          <View style={styles.cellSalary}>
            <Text style={[styles.cellTextRight, styles.headerCell]} wrap>
              Salario
            </Text>
          </View>
        </View>

        {data.length === 0 ? (
          <Text style={styles.emptyMessage}>
            No hay colaboradores con cuenta bancaria registrada para este
            período.
          </Text>
        ) : (
          data.map((item, index) => (
            <View
              wrap={false}
              key={`bac-${item.identification_number}-${index}`}
            >
              <View style={[styles.tableRow, styles.bodyRow]}>
                <View style={styles.cellReference}>
                  <Text style={styles.cellTextReference} wrap={false}>
                    {item.identification_number || "—"}
                  </Text>
                </View>
                <View style={styles.cellName}>
                  <Text style={styles.cellText} wrap>
                    {item.full_name || "—"}
                  </Text>
                </View>
                <View style={styles.cellSalary}>
                  <Text style={styles.cellTextRight} wrap>
                    {formatCurrency(item.biweekly_salary)}
                  </Text>
                </View>
              </View>
            </View>
          ))
        )}

        {data.length > 0 && (
          <View style={[styles.tableRow, styles.totalsRow]} wrap={false}>
            <View style={styles.cellReference}>
              <Text style={styles.totalsText}>Totales</Text>
            </View>
            <View style={styles.cellName}>
              <Text style={styles.totalsText} />
            </View>
            <View style={styles.cellSalary}>
              <Text style={[styles.totalsText, styles.cellTextRight]}>
                {formatCurrency(total)}
              </Text>
            </View>
          </View>
        )}
      </Page>
    </Document>
  );
}
