import {
  Document,
  Image,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import type {
  ChristmasBonusReportData,
  ReportCell,
  ReportColumn,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-report.utils";

const styles = StyleSheet.create({
  page: { padding: 20, fontSize: 7 },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  logo: { width: 70, height: 36, objectFit: "contain" },
  headerText: { flex: 1, alignItems: "center", marginRight: 70 },
  title: { fontSize: 12, fontFamily: "Helvetica-Bold" },
  subtitle: { fontSize: 8, color: "#555555", marginTop: 3 },
  row: { flexDirection: "row" },
  headerRow: { backgroundColor: "#F3F4F6", fontFamily: "Helvetica-Bold" },
  totalsRow: { backgroundColor: "#B8D4F0", fontFamily: "Helvetica-Bold" },
  cell: { borderWidth: 0.5, borderColor: "#BFBFBF", padding: 2 },
  negative: { color: "#C00000" },
  summary: { marginTop: 12, width: "55%" },
  summaryTitle: { fontSize: 9, fontFamily: "Helvetica-Bold", marginBottom: 4 },
});

const amountFormatter = new Intl.NumberFormat("es-NI", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatCell = (value: ReportCell, column: ReportColumn): string => {
  if (value === null) return "—";
  if (typeof value !== "number") return value;
  return column.type === "money" ? amountFormatter.format(value) : String(value);
};

type TableRowProps = {
  columns: ReportColumn[];
  cells: ReportCell[];
  isHeader?: boolean;
  isTotals?: boolean;
};

function TableRow({ columns, cells, isHeader, isTotals }: TableRowProps) {
  return (
    <View
      style={[
        styles.row,
        ...(isHeader ? [styles.headerRow] : []),
        ...(isTotals ? [styles.totalsRow] : []),
      ]}
      wrap={false}
    >
      {columns.map((column, index) => {
        const value = cells[index];
        const isNegative =
          column.highlightNegative && typeof value === "number" && value < 0;
        return (
          <View
            key={column.label}
            style={[styles.cell, { flexGrow: column.width, flexBasis: 0 }]}
          >
            <Text
              style={[
                { textAlign: column.type && !isHeader ? "right" : "left" },
                ...(isNegative ? [styles.negative] : []),
              ]}
            >
              {isTotals && value === null ? "" : formatCell(value, column)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

type ChristmasBonusReportPdfProps = {
  report: ChristmasBonusReportData;
  logoUrl?: string | null;
};

export function ChristmasBonusReportPdf({
  report,
  logoUrl,
}: ChristmasBonusReportPdfProps) {
  return (
    <Document>
      <Page size="LEGAL" orientation="landscape" style={styles.page}>
        <View style={styles.header}>
          {logoUrl ? (
            <Image src={logoUrl} style={styles.logo} />
          ) : (
            <View style={styles.logo} />
          )}
          <View style={styles.headerText}>
            <Text style={styles.title}>{report.title}</Text>
            <Text style={styles.subtitle}>{report.subtitle}</Text>
          </View>
        </View>

        <View fixed>
          <TableRow
            columns={report.columns}
            cells={report.columns.map((column) => column.label)}
            isHeader
          />
        </View>
        {report.rows.map((cells, index) => (
          <TableRow key={index} columns={report.columns} cells={cells} />
        ))}
        {report.totals && (
          <TableRow columns={report.columns} cells={report.totals} isTotals />
        )}

        {report.summary && (
          <View style={styles.summary} wrap={false}>
            <Text style={styles.summaryTitle}>{report.summary.title}</Text>
            <TableRow
              columns={report.summary.columns}
              cells={report.summary.columns.map((column) => column.label)}
              isHeader
            />
            {report.summary.rows.map((cells, index) => (
              <TableRow
                key={index}
                columns={report.summary!.columns}
                cells={cells}
              />
            ))}
          </View>
        )}
      </Page>
    </Document>
  );
}
