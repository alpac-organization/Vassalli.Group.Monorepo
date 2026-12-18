import { Document, Page, Text, View, Image } from "@react-pdf/renderer";
import {
  styles,
  LEGAL_LANDSCAPE_SIZE,
} from "@app/modules/payroll/ui/pages/nomina/components/payroll-pdf/utils/payroll-utils";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import type { VacationControlAreaPdfProps } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/types/vacation-control-area.types";
import type { VacationControlAreaRow } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/types/vacation-control-area.types";
import {
  VACATION_CONTROL_AREA_COLUMNS,
  getVacationControlAreaTotalForColumn,
} from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/utils/vacation-control-area.utils";
import type { VacationControlAreaColumnDef } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/utils/vacation-control-area.utils";
import {
  vacationControlAreaColStyle,
  vacationControlAreaHeaderTextStyle,
} from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/utils/vacation-control-area.styles";

function DataRow({
  row,
  columns,
}: {
  row: VacationControlAreaRow;
  columns: VacationControlAreaColumnDef[];
}) {
  return (
    <View style={styles.tableRow} wrap={false}>
      {columns.map((col) => (
        <View style={vacationControlAreaColStyle(col.key)} key={col.key}>
          <Text style={styles.tableCell} wrap={false}>
            {col.render(row)}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function VacationControlAreaPdfDocument({
  report,
  branchName,
  startDate,
  endDate,
}: VacationControlAreaPdfProps) {
  const { urlImage } = useCompanyStore();
  const columns = VACATION_CONTROL_AREA_COLUMNS;
  const globalTotals = report.totals;
  const totalCollaborators = report.collaborators;

  return (
    <Document>
      <Page size={LEGAL_LANDSCAPE_SIZE} style={styles.page}>
        <View style={styles.headerContainer} fixed>
          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>
              Control de Vacaciones por Área - {branchName}
            </Text>
            <Text style={styles.subtitle}>
              Período: {formatDateToSpanishWords(startDate?.trim() ?? "—")} al{" "}
              {formatDateToSpanishWords(endDate?.trim() ?? "—")}
            </Text>
          </View>
          {urlImage ? <Image src={urlImage} style={styles.logo} /> : null}
        </View>

        <View style={[styles.tableRow, styles.tableHeader]} fixed>
          {columns.map((col) => (
            <View style={vacationControlAreaColStyle(col.key)} key={col.key}>
              <Text style={vacationControlAreaHeaderTextStyle} wrap={false}>
                {col.label}
              </Text>
            </View>
          ))}
        </View>

        {report.areas.map(({ areaName, rows: areaRows, costCenters, totals, collaborators: areaCollaborators }) => {
          return (
            <View key={areaName}>
              {costCenters?.length ? (
                <>
                  <View style={styles.areaHeaderRow}>
                    <Text style={styles.areaHeaderText}>{areaName}</Text>
                  </View>

                  {costCenters.map(({ costCenterName, rows: ccRows, totals: ccTotals }) => {
                    const [firstRow, ...restRows] = ccRows;

                    return (
                      <View key={`${areaName}-${costCenterName}`}>
                        <View wrap={false}>
                          <View style={styles.costCenterHeaderRow}>
                            <Text style={styles.costCenterHeaderText}>
                              Centro de Costo: {costCenterName}
                            </Text>
                          </View>
                          {firstRow ? <DataRow row={firstRow} columns={columns} /> : null}
                        </View>

                        {restRows.map((row) => (
                          <DataRow key={row.rowId} row={row} columns={columns} />
                        ))}

                        <View style={styles.costCenterTotalsRow} wrap={false}>
                          {columns.map((col, colIndex) => {
                            const rawTotal =
                              colIndex === 0
                                ? `Subtotal ${costCenterName} (${ccTotals.collaborators} colab.)`
                                : getVacationControlAreaTotalForColumn(ccTotals, col.key);
                            return (
                              <View
                                style={vacationControlAreaColStyle(col.key)}
                                key={col.key}
                              >
                                <Text style={styles.costCenterTotalsCell} wrap={false}>
                                  {rawTotal}
                                </Text>
                              </View>
                            );
                          })}
                        </View>
                      </View>
                    );
                  })}
                </>
              ) : (
                <>
                  {(() => {
                    const [firstRow, ...restRows] = areaRows;
                    return (
                      <>
                        <View wrap={false}>
                          <View style={styles.areaHeaderRow}>
                            <Text style={styles.areaHeaderText}>{areaName}</Text>
                          </View>
                          {firstRow ? <DataRow row={firstRow} columns={columns} /> : null}
                        </View>

                        {restRows.map((row) => (
                          <DataRow key={row.rowId} row={row} columns={columns} />
                        ))}
                      </>
                    );
                  })()}
                </>
              )}

              <View style={styles.areaTotalsRow} wrap={false}>
                {columns.map((col, colIndex) => {
                  const rawTotal =
                    colIndex === 0
                      ? `Total ${areaName} (${areaCollaborators} colab.)`
                      : getVacationControlAreaTotalForColumn(totals, col.key);
                  return (
                    <View
                      style={vacationControlAreaColStyle(col.key)}
                      key={col.key}
                    >
                      <Text style={styles.areaTotalsCell} wrap={false}>
                        {rawTotal}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}

        <View style={styles.globalTotalsRow} wrap={false}>
          {columns.map((col, colIndex) => {
            const rawTotal =
              colIndex === 0
                ? `TOTAL GENERAL (${totalCollaborators} colaboradores)`
                : getVacationControlAreaTotalForColumn(globalTotals, col.key);
            return (
              <View style={vacationControlAreaColStyle(col.key)} key={col.key}>
                <Text style={styles.globalTotalsCell} wrap={false}>
                  {rawTotal}
                </Text>
              </View>
            );
          })}
        </View>

        <View
          style={{
            marginTop: 8,
            flexDirection: "row",
            justifyContent: "flex-end",
            gap: 16,
          }}
          wrap={false}
        >
          <Text style={{ fontSize: 7.5, fontWeight: "bold", color: "#1e3a5f" }}>
            {`Total días descansados: ${globalTotals.rest_days}`}
          </Text>
          <Text style={{ fontSize: 7.5, fontWeight: "bold", color: "#1e3a5f" }}>
            {`Total días pagados: ${globalTotals.paid_days}`}
          </Text>
          <Text style={{ fontSize: 7.5, fontWeight: "bold", color: "#1e3a5f" }}>
            {`Total días: ${globalTotals.days}`}
          </Text>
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
            `Página ${pageNumber} de ${totalPages}`
          }
        />
      </Page>
    </Document>
  );
}
