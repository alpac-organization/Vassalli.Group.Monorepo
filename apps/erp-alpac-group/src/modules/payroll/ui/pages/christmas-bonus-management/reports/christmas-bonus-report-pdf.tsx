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
  ReportGroup,
} from "@app/modules/payroll/ui/pages/christmas-bonus-management/reports/christmas-bonus-report.utils";

const COLORS = {
  primary: "#1E3A5F",
  primarySoft: "#E8F0FE",
  border: "#D1D5DB",
  zebra: "#F9FAFB",
  footer: "#F3F4F6",
  muted: "#6B7280",
  negative: "#C00000",
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 24,
    paddingBottom: 36,
    paddingHorizontal: 24,
    fontSize: 7.5,
    color: "#111827",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.primary,
  },
  logo: { width: 80, height: 40, objectFit: "contain" },
  headerText: { flex: 1, alignItems: "center", marginRight: 80 },
  title: { fontSize: 14, fontFamily: "Helvetica-Bold", color: COLORS.primary },
  subtitle: { fontSize: 8.5, color: COLORS.muted, marginTop: 3 },
  row: { flexDirection: "row" },
  headerRow: { backgroundColor: COLORS.primary },
  headerCellText: {
    fontFamily: "Helvetica-Bold",
    color: "#FFFFFF",
    textAlign: "center",
  },
  zebraRow: { backgroundColor: COLORS.zebra },
  footerRow: { backgroundColor: COLORS.footer, fontFamily: "Helvetica-Bold" },
  totalsRow: {
    backgroundColor: COLORS.primarySoft,
    fontFamily: "Helvetica-Bold",
    color: COLORS.primary,
  },
  cell: {
    borderRightWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: COLORS.border,
    paddingVertical: 3,
    paddingHorizontal: 3,
    justifyContent: "center",
  },
  firstCell: { borderLeftWidth: 0.5 },
  group: { marginTop: 6 },
  groupTitle: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 0.5,
    borderColor: COLORS.border,
    paddingVertical: 4,
    paddingHorizontal: 5,
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    color: COLORS.primary,
  },
  negative: { color: COLORS.negative },
  summary: { marginTop: 14, width: "55%" },
  summaryTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: COLORS.primary,
    marginBottom: 4,
  },
  pageFooter: {
    position: "absolute",
    bottom: 14,
    left: 24,
    right: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 7,
    color: COLORS.muted,
  },
});

const amountFormatter = new Intl.NumberFormat("es-NI", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("es-NI", {
  maximumFractionDigits: 4,
});

const formatCell = (value: ReportCell, column: ReportColumn): string => {
  if (value === null) return "—";
  if (typeof value !== "number") return value;
  return column.type === "money"
    ? amountFormatter.format(value)
    : numberFormatter.format(value);
};

type PdfStyle = (typeof styles)[keyof typeof styles];

type RowVariant = "header" | "body" | "zebra" | "footer" | "totals";

const ROW_STYLES: Record<RowVariant, PdfStyle[]> = {
  header: [styles.headerRow],
  body: [],
  zebra: [styles.zebraRow],
  footer: [styles.footerRow],
  totals: [styles.totalsRow],
};

type TableRowProps = {
  columns: ReportColumn[];
  cells: ReportCell[];
  variant?: RowVariant;
};

function TableRow({ columns, cells, variant = "body" }: TableRowProps) {
  const isHeader = variant === "header";
  const hideEmpty = variant === "footer" || variant === "totals";

  return (
    <View style={[styles.row, ...ROW_STYLES[variant]]} wrap={false}>
      {columns.map((column, index) => {
        const value = cells[index];
        const isNegative =
          column.highlightNegative && typeof value === "number" && value < 0;
        return (
          <View
            key={column.label}
            style={[
              styles.cell,
              ...(index === 0 ? [styles.firstCell] : []),
              { flexGrow: column.width, flexBasis: 0 },
            ]}
          >
            <Text
              style={[
                isHeader
                  ? styles.headerCellText
                  : { textAlign: column.type ? "right" : "left" },
                ...(isNegative ? [styles.negative] : []),
              ]}
            >
              {isHeader
                ? column.label
                : hideEmpty && value === null
                  ? ""
                  : formatCell(value, column)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function TableHeader({ columns }: { columns: ReportColumn[] }) {
  return (
    <TableRow
      columns={columns}
      cells={columns.map((column) => column.label)}
      variant="header"
    />
  );
}

function GroupBlock({
  columns,
  group,
}: {
  columns: ReportColumn[];
  group: ReportGroup;
}) {
  return (
    <View style={styles.group}>
      <View minPresenceAhead={36} wrap={false}>
        <Text style={styles.groupTitle}>{group.title}</Text>
      </View>
      {group.rows.map((cells, index) => (
        <TableRow
          key={index}
          columns={columns}
          cells={cells}
          variant={index % 2 === 1 ? "zebra" : "body"}
        />
      ))}
      {group.footer && (
        <TableRow columns={columns} cells={group.footer} variant="footer" />
      )}
    </View>
  );
}

const generatedAtFormatter = new Intl.DateTimeFormat("es-NI", {
  dateStyle: "short",
  timeStyle: "short",
});

type ChristmasBonusReportPdfProps = {
  report: ChristmasBonusReportData;
  logoUrl?: string | null;
};

export function ChristmasBonusReportPdf({
  report,
  logoUrl,
}: ChristmasBonusReportPdfProps) {
  const generatedAt = generatedAtFormatter.format(new Date());

  return (
    <Document title={report.title}>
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
          <TableHeader columns={report.columns} />
        </View>

        {report.rows.map((cells, index) => (
          <TableRow
            key={index}
            columns={report.columns}
            cells={cells}
            variant={index % 2 === 1 ? "zebra" : "body"}
          />
        ))}

        {report.groups?.map((group, index) => (
          <GroupBlock key={index} columns={report.columns} group={group} />
        ))}

        {report.totals && (
          <TableRow
            columns={report.columns}
            cells={report.totals}
            variant="totals"
          />
        )}

        {report.summary && (
          <View style={styles.summary} wrap={false}>
            <Text style={styles.summaryTitle}>{report.summary.title}</Text>
            <TableHeader columns={report.summary.columns} />
            {report.summary.rows.map((cells, index) => (
              <TableRow
                key={index}
                columns={report.summary!.columns}
                cells={cells}
                variant={index % 2 === 1 ? "zebra" : "body"}
              />
            ))}
          </View>
        )}

        <View style={styles.pageFooter} fixed>
          <Text>Generado el {generatedAt}</Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`
            }
          />
        </View>
      </Page>
    </Document>
  );
}
