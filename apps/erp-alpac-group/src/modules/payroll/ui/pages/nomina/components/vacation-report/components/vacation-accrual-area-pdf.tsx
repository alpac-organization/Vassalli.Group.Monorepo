import { Document, Page, Text, View, Image } from "@react-pdf/renderer";
import {
  styles,
  LEGAL_LANDSCAPE_SIZE,
} from "@app/modules/payroll/ui/pages/nomina/components/payroll-pdf/utils/payroll-utils";
import { formatDateToSpanishWords } from "@app/shared/utils/string.utils";
import { useCompanyStore } from "@app/shared/stores/useCompanyStore";
import type { VacationAccrualAreaPdfProps } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/types/vacation-accrual-area.types";
import type { VacationAccrualAreaRowApi } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import {
  getVacationAccrualAreaColumns,
  isFirstFortnightPeriod,
  formatVacationAccrualAreaTotals,
} from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/utils/vacation-accrual-area.utils";
import type { VacationAccrualAreaColumnDef } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/utils/vacation-accrual-area.utils";
import {
  vacationAccrualAreaColStyle,
  vacationAccrualAreaHeaderTextStyle,
} from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/utils/vacation-accrual-area.styles";

function DataRow({
  row,
  columns,
  rowKey,
}: {
  row: VacationAccrualAreaRowApi;
  columns: VacationAccrualAreaColumnDef[];
  rowKey: string | number;
}) {
  return (
    <View style={styles.tableRow} wrap={false} key={rowKey}>
      {columns.map((col) => {
        const cellValue = col.render(row);
        const raw =
          typeof cellValue === "string" || typeof cellValue === "number"
            ? String(cellValue)
            : "—";

        return (
          <View style={vacationAccrualAreaColStyle(col.key)} key={col.key}>
            <Text style={styles.tableCell} wrap={false}>
              {raw}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function VacationAccrualAreaPdfDocument({
  report,
  branchName,
  startDate,
  endDate,
}: VacationAccrualAreaPdfProps) {
  const { urlImage } = useCompanyStore();
  const isFirstPeriod = isFirstFortnightPeriod(startDate, endDate);
  const columns = getVacationAccrualAreaColumns(isFirstPeriod);
  const globalTotals = formatVacationAccrualAreaTotals(report.totals, columns);
  const totalCollaborators = report.totals.collaborators;

  return (
    <Document>
      <Page size={LEGAL_LANDSCAPE_SIZE} style={styles.page}>
        <View style={styles.headerContainer} fixed>
          <View style={styles.headerTextContainer}>
            <Text style={styles.title}>
              Acumulado de Vacaciones aguinaldo - {branchName}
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
            <View style={vacationAccrualAreaColStyle(col.key)} key={col.key}>
              <Text style={vacationAccrualAreaHeaderTextStyle} wrap={false}>
                {col.label}
              </Text>
            </View>
          ))}
        </View>

        {report.areas.map(({ area_name: areaName, rows: areaRows, cost_centers: costCenters, totals: areaTotals }) => {
          const totals = formatVacationAccrualAreaTotals(areaTotals, columns);

          return (
            <View key={areaName}>
              {costCenters?.length ? (
                <>
                  <View style={styles.areaHeaderRow}>
                    <Text style={styles.areaHeaderText}>{areaName}</Text>
                  </View>

                  {costCenters.map(({ cost_center_name: costCenterName, rows: ccRows, totals: ccTotalsRaw }) => {
                    const ccTotals = formatVacationAccrualAreaTotals(ccTotalsRaw, columns);
                    const [firstRow, ...restRows] = ccRows;

                    return (
                      <View key={`${areaName}-${costCenterName}`}>
                        <View wrap={false}>
                          <View style={styles.costCenterHeaderRow}>
                            <Text style={styles.costCenterHeaderText}>
                              Centro de Costo: {costCenterName}
                            </Text>
                          </View>
                          {firstRow && (
                            <DataRow
                              row={firstRow}
                              columns={columns}
                              rowKey={firstRow.collaborator_id}
                            />
                          )}
                        </View>

                        {restRows.map((row) => (
                          <DataRow
                            key={row.collaborator_id}
                            row={row}
                            columns={columns}
                            rowKey={row.collaborator_id}
                          />
                        ))}

                        <View style={styles.costCenterTotalsRow} wrap={false}>
                          {columns.map((col, colIndex) => {
                            const rawTotal =
                              colIndex === 0
                                ? `Subtotal ${costCenterName} (${ccTotalsRaw.collaborators} colab.)`
                                : (ccTotals[col.key] ?? "");
                            return (
                              <View
                                style={vacationAccrualAreaColStyle(col.key)}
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
                          {firstRow && (
                            <DataRow
                              row={firstRow}
                              columns={columns}
                              rowKey={firstRow.collaborator_id}
                            />
                          )}
                        </View>

                        {restRows.map((row) => (
                          <DataRow
                            key={row.collaborator_id}
                            row={row}
                            columns={columns}
                            rowKey={row.collaborator_id}
                          />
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
                      ? `Total ${areaName} (${areaTotals.collaborators} colab.)`
                      : (totals[col.key] ?? "");
                  return (
                    <View
                      style={vacationAccrualAreaColStyle(col.key)}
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
                : (globalTotals[col.key] ?? "");
            return (
              <View style={vacationAccrualAreaColStyle(col.key)} key={col.key}>
                <Text style={styles.globalTotalsCell} wrap={false}>
                  {rawTotal}
                </Text>
              </View>
            );
          })}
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
