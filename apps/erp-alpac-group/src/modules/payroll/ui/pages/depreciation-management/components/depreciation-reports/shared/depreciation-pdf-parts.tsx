import { Image, Text, View, type Styles } from "@react-pdf/renderer";
import { pdfStyles } from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/shared/depreciation-pdf.styles";
import type {
  PdfColumn,
  PdfFooterProps,
  PdfHeaderProps,
  PdfSummaryItem,
  PdfTableProps,
} from "@app/modules/payroll/ui/pages/depreciation-management/components/depreciation-reports/shared/depreciation-pdf.types";

export const PdfHeader = ({
  logoUrl,
  companyName,
  title,
  details,
}: PdfHeaderProps) => (
  <View style={pdfStyles.header} fixed>
    {logoUrl ? (
      <Image src={logoUrl} style={pdfStyles.logo} />
    ) : (
      <View style={pdfStyles.logo} />
    )}
    <View style={pdfStyles.headerText}>
      <Text style={pdfStyles.company}>{companyName}</Text>
      <Text style={pdfStyles.title}>{title}</Text>
      {details.map((detail) => (
        <Text key={detail} style={pdfStyles.subtitle}>
          {detail}
        </Text>
      ))}
    </View>
  </View>
);

export const PdfFooter = ({ generatedAt }: PdfFooterProps) => (
  <View style={pdfStyles.footer} fixed>
    <Text>Generado el {generatedAt}</Text>
    <Text
      render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`}
    />
  </View>
);

export const PdfSummary = ({ items }: { items: PdfSummaryItem[] }) => (
  <View style={pdfStyles.summaryRow}>
    {items.map(({ label, value }) => (
      <View key={label} style={pdfStyles.summaryBox}>
        <Text style={pdfStyles.summaryLabel}>{label}</Text>
        <Text style={pdfStyles.summaryValue}>{value}</Text>
      </View>
    ))}
  </View>
);

type PdfStyle = Styles[string];

const cellStyle = <T,>(column: PdfColumn<T>, extra: PdfStyle[] = []): PdfStyle[] => [
  pdfStyles.cell,
  { flex: column.flex },
  ...(column.align === "right" ? [pdfStyles.alignRight] : []),
  ...extra,
];

export const PdfTable = <T,>({ columns, rows, totals }: PdfTableProps<T>) => (
  <View style={pdfStyles.table}>
    <View style={[pdfStyles.row, pdfStyles.headRow]} wrap={false}>
      {columns.map((column) => (
        <Text key={column.key} style={cellStyle(column, [pdfStyles.boldText])}>
          {column.label}
        </Text>
      ))}
    </View>

    {rows.map((row, index) => (
      <View key={index} style={pdfStyles.row} wrap={false}>
        {columns.map((column) => (
          <Text key={column.key} style={cellStyle(column)}>
            {column.render(row)}
          </Text>
        ))}
      </View>
    ))}

    {totals && (
      <View style={[pdfStyles.row, pdfStyles.totalRow]} wrap={false}>
        {columns.map((column) => (
          <Text key={column.key} style={cellStyle(column, [pdfStyles.boldText])}>
            {totals[column.key] ?? ""}
          </Text>
        ))}
      </View>
    )}
  </View>
);
