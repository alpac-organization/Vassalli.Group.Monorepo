import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import {
  CONSOLIDATED_AREA_COLUMNS,
  formatConsolidatedCellValue,
} from "@app/modules/payroll/ui/pages/nomina/components/consolidated-area-report/constants/consolidated-area-columns";
import type { ConsolidatedAreaPdfProps } from "@app/modules/payroll/ui/pages/nomina/components/consolidated-area-report/types/consolidated-area-report.types";
import type { ConsolidatedAreaRow } from "@app/modules/payroll/ui/pages/nomina/components/consolidated-area-report/types/consolidated-area-report.types";
import { getSignaturesForPayroll } from "@app/modules/payroll/ui/pages/nomina/components/check-pdf/utils/getSignatures";
import {
  getPdfColumnStyle,
  getPdfHeaderLabel,
  LEGAL_LANDSCAPE_SIZE,
  styles,
} from "@app/modules/payroll/ui/pages/nomina/components/consolidated-area-report/pdf/consolidated-area-pdf.styles";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";

function DataRow({
  row,
  labelOverride,
  variant = "costCenter",
}: {
  row: ConsolidatedAreaRow;
  labelOverride?: string;
  variant?: "costCenter" | "areaSubtotal" | "total";
}) {
  const rowStyle =
    variant === "total"
      ? styles.globalTotalsRow
      : variant === "areaSubtotal"
        ? styles.areaSubtotalRow
        : styles.tableRow;

  return (
    <View style={rowStyle} wrap={false}>
      {CONSOLIDATED_AREA_COLUMNS.map((column) => {
        const value =
          column.key === "areaName"
            ? (labelOverride ?? row.costCenterName ?? row.areaName)
            : formatConsolidatedCellValue(row, column);
        const isArea = column.key === "areaName";
        const cellStyle =
          variant === "total"
            ? isArea
              ? styles.globalTotalsCellArea
              : styles.globalTotalsCell
            : variant === "areaSubtotal"
              ? isArea
                ? styles.areaSubtotalCellArea
                : styles.areaSubtotalCell
              : isArea
                ? styles.tableCellCostCenter
                : styles.tableCell;

        return (
          <View style={getPdfColumnStyle(column.key)} key={column.key}>
            <Text style={cellStyle}>{String(value)}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function ConsolidatedAreaPdfDocument({
  report,
  branchName,
  companyName,
  startDate,
  endDate,
  preparedBy,
  //   reviewedBy,
  preparedSignatureImageSrc,
  //   reviewedSignatureImageSrc,
}: ConsolidatedAreaPdfProps) {
  const { urlImage } = useCompanyStore();
  const signatures = getSignaturesForPayroll(companyName ?? "", branchName);
  const { rows, grandTotal } = report;

  const preparedName = preparedBy?.name ?? signatures.solicitado.name;
  //   const reviewedName = reviewedBy?.name ?? signatures.revisado.name;
  //   const reviewedRole = reviewedBy?.role ?? signatures.revisado.role;

  return (
    <Document>
      <Page size={LEGAL_LANDSCAPE_SIZE} style={styles.page}>
        <View style={styles.headerContainer} fixed>
          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>
              Nomina Consolidada por Area - {branchName}
            </Text>
            <Text style={styles.subtitle}>
              Desde {formatDateToSpanishWords(startDate?.trim() ?? "—")} Hasta{" "}
              {formatDateToSpanishWords(endDate?.trim() ?? "—")}
            </Text>
          </View>
          {urlImage ? <Image src={urlImage} style={styles.logo} /> : null}
        </View>

        <View style={[styles.tableRow, styles.tableHeader]} fixed>
          {CONSOLIDATED_AREA_COLUMNS.map((column) => (
            <View style={getPdfColumnStyle(column.key)} key={column.key}>
              <Text style={styles.tableCellHeader}>
                {getPdfHeaderLabel(column.label, column.subLabel)}
              </Text>
            </View>
          ))}
        </View>

        {rows.map((areaRow) => {
          const costCenters = areaRow.costCenters?.length
            ? areaRow.costCenters
            : [areaRow];

          return (
            <View key={areaRow.areaName}>
              <View style={styles.areaBannerRow} wrap={false}>
                <Text style={styles.areaBannerText}>{areaRow.areaName}</Text>
              </View>

              {costCenters.map((ccRow) => (
                <DataRow
                  key={`${areaRow.areaName}-${ccRow.costCenterName ?? ccRow.areaName}`}
                  row={ccRow}
                  labelOverride={ccRow.costCenterName ?? ccRow.areaName}
                  variant="costCenter"
                />
              ))}

              <DataRow
                row={areaRow}
                labelOverride={`Total ${areaRow.areaName}`}
                variant="areaSubtotal"
              />
            </View>
          );
        })}

        <DataRow row={grandTotal} labelOverride={grandTotal.areaName} variant="total" />

        <View style={styles.signaturesContainer} wrap={false}>
          <View style={styles.signatureBlock}>
            <View style={styles.signatureStampArea}>
              {preparedSignatureImageSrc ? (
                <Image
                  src={preparedSignatureImageSrc}
                  style={styles.signatureImage}
                />
              ) : null}
            </View>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureName}>
              Elaborado por: {preparedName}
            </Text>
            {signatures.solicitado.role ? (
              <Text style={styles.signatureRole}>
                {signatures.solicitado.role}
              </Text>
            ) : null}
          </View>

          {/* <View style={styles.signatureBlock}>
            <View style={styles.signatureStampArea}>
              {reviewedSignatureImageSrc ? (
                <Image
                  src={reviewedSignatureImageSrc}
                  style={styles.signatureImage}
                />
              ) : null}
            </View>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureName}>
              Revisado por: {reviewedName}
            </Text>
            {reviewedRole ? (
              <Text style={styles.signatureRole}>{reviewedRole}</Text>
            ) : null}
          </View> */}
        </View>

        <Text
          style={{
            position: "absolute",
            bottom: 10,
            left: 20,
            right: 20,
            textAlign: "right",
            fontSize: 8,
            color: "#555",
          }}
          fixed
          render={({ pageNumber, totalPages }) =>
            `Pagina ${pageNumber} de ${totalPages}`
          }
        />
      </Page>
    </Document>
  );
}
