import { Document, Page, Text, View } from "@react-pdf/renderer";
import { PdfReportHeader } from "@app/modules/payroll/ui/utils/reports/pdf-report-header";
import { tabularReportStyles as styles } from "./payroll-tabular-report.styles";

export type TabularPdfAlign = "left" | "center" | "right";

export type TabularPdfColumn<TRow> = {
  key: string;
  label: string;
  flexGrow: number;
  align?: TabularPdfAlign;
  wrap?: boolean;
  value: (row: TRow) => string;
};

export type TabularPayrollPdfDocumentProps<TRow> = {
  title: string;
  branchName?: string;
  periodLabel?: string;
  logoUrl?: string | null;
  emptyMessage: string;
  columns: readonly TabularPdfColumn<TRow>[];
  rows: readonly TRow[];
  getRowKey: (row: TRow, index: number) => string;
  totals?: {
    label: string;
    spanCount: number;
    values: Record<number, string>;
  };
};

const textStyleFor = (align: TabularPdfAlign | undefined) => {
  if (align === "center") return styles.cellTextCenter;
  if (align === "right") return styles.cellTextRight;
  return styles.cellText;
};

export function TabularPayrollPdfDocument<TRow>({
  title,
  branchName,
  periodLabel,
  logoUrl,
  emptyMessage,
  columns,
  rows,
  getRowKey,
  totals,
}: TabularPayrollPdfDocumentProps<TRow>) {
  const spanFlexGrow = totals
    ? columns
        .slice(0, totals.spanCount)
        .reduce((sum, col) => sum + col.flexGrow, 0)
    : 0;

  return (
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <PdfReportHeader
          styles={styles}
          logoUrl={logoUrl}
          title={title}
          branchName={branchName}
          periodLabel={periodLabel}
        />

        <View style={[styles.tableRow, styles.headerRow]} wrap={false} fixed>
          {columns.map((col) => (
            <View
              key={col.key}
              style={[styles.cell, { flexGrow: col.flexGrow }]}
            >
              <Text
                style={[textStyleFor(col.align), styles.headerCell]}
                wrap
              >
                {col.label}
              </Text>
            </View>
          ))}
        </View>

        {rows.length === 0 ? (
          <Text style={styles.emptyMessage}>{emptyMessage}</Text>
        ) : (
          <>
            {rows.map((row, index) => (
              <View
                key={getRowKey(row, index)}
                wrap={false}
                style={[
                  styles.tableRow,
                  styles.bodyRow,
                  index % 2 === 1 ? styles.zebraRow : {},
                ]}
              >
                {columns.map((col) => (
                  <View
                    key={col.key}
                    style={[styles.cell, { flexGrow: col.flexGrow }]}
                  >
                    <Text
                      style={textStyleFor(col.align)}
                      wrap={col.wrap ?? true}
                    >
                      {col.value(row)}
                    </Text>
                  </View>
                ))}
              </View>
            ))}

            {totals ? (
              <View wrap={false} style={[styles.tableRow, styles.totalsRow]}>
                <View style={[styles.cell, { flexGrow: spanFlexGrow }]}>
                  <Text style={[styles.cellText, styles.totalsText]}>
                    {totals.label}
                  </Text>
                </View>
                {columns.slice(totals.spanCount).map((col, offset) => {
                  const colIndex = totals.spanCount + offset;
                  return (
                    <View
                      key={col.key}
                      style={[styles.cell, { flexGrow: col.flexGrow }]}
                    >
                      <Text
                        style={[textStyleFor(col.align), styles.totalsText]}
                      >
                        {totals.values[colIndex] ?? ""}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : null}
          </>
        )}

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
