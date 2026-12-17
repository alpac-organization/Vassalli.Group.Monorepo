import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { IrRetentionCertificateReport } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import { formatMoneyNi } from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-report.utils";
import { PdfReportHeader } from "@app/modules/payroll/ui/utils/reports/pdf-report-header";

export type IrRetentionCertificatePdfDocumentProps = {
  data: IrRetentionCertificateReport;
  logoUrl?: string | null;
};

const SPANISH_MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
] as const;

const styles = StyleSheet.create({
  page: {
    paddingTop: 42,
    paddingBottom: 38,
    paddingHorizontal: 42,
    fontSize: 9,
    fontFamily: "Helvetica",
    color: "#1F2937",
  },
  headerContainer: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 8,
    marginBottom: 14,
    borderBottomWidth: 2,
    borderBottomColor: "#003366",
  },
  headerInner: {
    flexDirection: "row",
    alignItems: "center",
  },
  logo: {
    width: 90,
    height: 38,
    objectFit: "contain",
    marginRight: 10,
  },
  headerTextBlock: {
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    textAlign: "center",
    fontSize: 15,
    fontWeight: "bold",
    color: "#003366",
    marginBottom: 2,
  },
  branchName: {
    fontSize: 10,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 2,
  },
  periodText: {
    fontSize: 9,
    color: "#4B5563",
    textAlign: "center",
  },
  paragraph: {
    fontSize: 9,
    lineHeight: 1.4,
    textAlign: "justify",
    marginBottom: 12,
  },
  infoBox: {
    borderWidth: 0.75,
    borderColor: "#D1D5DB",
    padding: 8,
    marginBottom: 12,
    gap: 4,
  },
  infoRow: {
    flexDirection: "row",
    width: "100%",
  },
  infoLabel: {
    width: "18%",
    fontWeight: "bold",
    fontSize: 8.5,
  },
  infoValue: {
    width: "32%",
    fontSize: 8.5,
    paddingRight: 6,
  },
  tableRow: {
    flexDirection: "row",
    width: "100%",
  },
  headerRow: {
    backgroundColor: "#E5E7EB",
    borderStyle: "solid",
    borderColor: "#D1D5DB",
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  bodyRow: {
    borderStyle: "solid",
    borderColor: "#D1D5DB",
    borderLeftWidth: 1,
  },
  zebraRow: {
    backgroundColor: "#F9FAFB",
  },
  totalsRow: {
    backgroundColor: "#F3F4F6",
    borderStyle: "solid",
    borderColor: "#D1D5DB",
    borderLeftWidth: 1,
    borderTopWidth: 1,
  },
  cell: {
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#D1D5DB",
    padding: 5,
    justifyContent: "center",
  },
  cellText: {
    fontSize: 8.5,
  },
  cellTextRight: {
    fontSize: 8.5,
    textAlign: "right",
  },
  bold: {
    fontWeight: "bold",
  },
  closingText: {
    marginTop: 14,
    fontSize: 8.5,
    lineHeight: 1.35,
    textAlign: "justify",
  },
  signatureBlock: {
    marginTop: 42,
    alignItems: "center",
  },
  signatureLine: {
    width: 220,
    borderTopWidth: 1,
    borderTopColor: "#374151",
    paddingTop: 4,
    alignItems: "center",
  },
  signatureTitle: {
    fontSize: 8.5,
    fontWeight: "bold",
  },
  signatureCompany: {
    fontSize: 8,
    color: "#6B7280",
    marginTop: 2,
  },
  footer: {
    position: "absolute",
    bottom: 20,
    left: 42,
    right: 42,
    fontSize: 7.5,
    color: "#6B7280",
    textAlign: "right",
  },
});

export function IrRetentionCertificatePdfDocument({
  data,
  logoUrl,
}: IrRetentionCertificatePdfDocumentProps) {
  const totalGross = data.months.reduce((sum, m) => sum + m.gross_income, 0);
  const totalInss = data.months.reduce((sum, m) => sum + m.inss_laboral, 0);
  const totalTaxable = data.months.reduce((sum, m) => sum + m.taxable_base, 0);
  const totalIr = data.months.reduce((sum, m) => sum + m.withheld_ir, 0);

  const now = new Date();
  const issueDay = String(now.getDate()).padStart(2, "0");
  const issueMonth = SPANISH_MONTHS[now.getMonth()];
  const issueYear = now.getFullYear();

  const companyDisplay = data.company_name || "Empresa";
  const rucClause = data.company_ruc?.trim()
    ? ` (RUC: ${data.company_ruc.trim()})`
    : "";

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <PdfReportHeader
          styles={styles}
          logoUrl={logoUrl}
          title="Constancia de Retención de IR"
          branchName={companyDisplay}
          periodLabel={`Período Fiscal: ${data.fiscal_year}`}
        />

        <Text style={styles.paragraph}>
          {`Por medio de la presente, ${companyDisplay}${rucClause}, en su calidad de agente retenedor, HACE CONSTAR que durante el año fiscal ${data.fiscal_year} se efectuaron las siguientes retenciones de Impuesto sobre la Renta (IR) al colaborador:`}
        </Text>

        <View style={styles.infoBox}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Colaborador:</Text>
            <Text style={styles.infoValue}>{data.collaborator_full_name}</Text>
            <Text style={styles.infoLabel}>Código:</Text>
            <Text style={styles.infoValue}>{data.collaborator_code}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Cédula:</Text>
            <Text style={styles.infoValue}>{data.identification_number}</Text>
            <Text style={styles.infoLabel}>No. INSS:</Text>
            <Text style={styles.infoValue}>{data.inss_number || "—"}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Cargo:</Text>
            <Text style={styles.infoValue}>{data.job_position || "—"}</Text>
            <Text style={styles.infoLabel}>Año Fiscal:</Text>
            <Text style={styles.infoValue}>{String(data.fiscal_year)}</Text>
          </View>
        </View>

        <View style={[styles.tableRow, styles.headerRow]} wrap={false} fixed>
          <View style={[styles.cell, { flexGrow: 1.5 }]}>
            <Text style={[styles.cellText, styles.bold]}>Mes</Text>
          </View>
          <View style={[styles.cell, { flexGrow: 1.2 }]}>
            <Text style={[styles.cellTextRight, styles.bold]}>
              Ingreso Bruto (C$)
            </Text>
          </View>
          <View style={[styles.cell, { flexGrow: 1.1 }]}>
            <Text style={[styles.cellTextRight, styles.bold]}>
              INSS Laboral (C$)
            </Text>
          </View>
          <View style={[styles.cell, { flexGrow: 1.2 }]}>
            <Text style={[styles.cellTextRight, styles.bold]}>
              Base Imponible (C$)
            </Text>
          </View>
          <View style={[styles.cell, { flexGrow: 1.2 }]}>
            <Text style={[styles.cellTextRight, styles.bold]}>
              IR Retenido (C$)
            </Text>
          </View>
        </View>

        {data.months.map((m, index) => (
          <View
            key={m.month}
            wrap={false}
            style={[
              styles.tableRow,
              styles.bodyRow,
              index % 2 === 1 ? styles.zebraRow : {},
            ]}
          >
            <View style={[styles.cell, { flexGrow: 1.5 }]}>
              <Text style={styles.cellText}>{m.month_name}</Text>
            </View>
            <View style={[styles.cell, { flexGrow: 1.2 }]}>
              <Text style={styles.cellTextRight}>
                {formatMoneyNi(m.gross_income)}
              </Text>
            </View>
            <View style={[styles.cell, { flexGrow: 1.1 }]}>
              <Text style={styles.cellTextRight}>
                {formatMoneyNi(m.inss_laboral)}
              </Text>
            </View>
            <View style={[styles.cell, { flexGrow: 1.2 }]}>
              <Text style={styles.cellTextRight}>
                {formatMoneyNi(m.taxable_base)}
              </Text>
            </View>
            <View style={[styles.cell, { flexGrow: 1.2 }]}>
              <Text style={styles.cellTextRight}>
                {formatMoneyNi(m.withheld_ir)}
              </Text>
            </View>
          </View>
        ))}

        <View wrap={false} style={[styles.tableRow, styles.totalsRow]}>
          <View style={[styles.cell, { flexGrow: 1.5 }]}>
            <Text style={[styles.cellText, styles.bold]}>TOTAL ANUAL</Text>
          </View>
          <View style={[styles.cell, { flexGrow: 1.2 }]}>
            <Text style={[styles.cellTextRight, styles.bold]}>
              {formatMoneyNi(totalGross)}
            </Text>
          </View>
          <View style={[styles.cell, { flexGrow: 1.1 }]}>
            <Text style={[styles.cellTextRight, styles.bold]}>
              {formatMoneyNi(totalInss)}
            </Text>
          </View>
          <View style={[styles.cell, { flexGrow: 1.2 }]}>
            <Text style={[styles.cellTextRight, styles.bold]}>
              {formatMoneyNi(totalTaxable)}
            </Text>
          </View>
          <View style={[styles.cell, { flexGrow: 1.2 }]}>
            <Text style={[styles.cellTextRight, styles.bold]}>
              {formatMoneyNi(totalIr)}
            </Text>
          </View>
        </View>

        <Text style={styles.closingText}>
          {`Se extiende la presente constancia para los fines fiscales que el interesado estime convenientes, a los ${issueDay} días del mes de ${issueMonth} de ${issueYear}.`}
        </Text>

        <View style={styles.signatureBlock}>
          <View style={styles.signatureLine}>
            <Text style={styles.signatureTitle}>Firma y Sello Autorizado</Text>
            <Text style={styles.signatureCompany}>{companyDisplay}</Text>
          </View>
        </View>

        <Text
          style={styles.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            `Página ${pageNumber} de ${totalPages}`
          }
        />
      </Page>
    </Document>
  );
}
