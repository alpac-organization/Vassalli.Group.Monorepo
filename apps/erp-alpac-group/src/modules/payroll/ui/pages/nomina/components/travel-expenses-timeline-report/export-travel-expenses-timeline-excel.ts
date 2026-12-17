import type { TravelExpenseTimelineItem } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import {
  exportTabularPayrollExcel,
  type TabularExcelColumn,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-excel";
import {
  EXCEL_MONEY_FMT,
  formatIsoDateToDmy,
} from "@app/modules/payroll/ui/pages/nomina/utils/payroll-tabular-report.utils";

export type ExportTravelExpensesTimelineExcelParams = {
  rows: TravelExpenseTimelineItem[];
  branchName: string;
  startDate: string;
  endDate: string;
  logoUrl?: string | null;
};

const COLUMNS: readonly TabularExcelColumn<TravelExpenseTimelineItem>[] = [
  {
    label: "Período",
    width: 26,
    value: (r) =>
      `${formatIsoDateToDmy(r.start_date)} - ${formatIsoDateToDmy(r.end_date)}`,
  },
  { label: "Código", width: 14, value: (r) => r.collaborator_code || "—" },
  {
    label: "Colaborador",
    width: 32,
    value: (r) => r.collaborator_full_name || "—",
  },
  {
    label: "Días",
    width: 10,
    align: "right",
    numFmt: "#,##0",
    value: (r) => r.paid_days ?? 0,
  },
  {
    label: "Transporte",
    width: 16,
    align: "right",
    numFmt: EXCEL_MONEY_FMT,
    value: (r) => r.transport ?? 0,
  },
  {
    label: "Alimentación",
    width: 16,
    align: "right",
    numFmt: EXCEL_MONEY_FMT,
    value: (r) => r.feeding ?? 0,
  },
  {
    label: "Hospedaje",
    width: 16,
    align: "right",
    numFmt: EXCEL_MONEY_FMT,
    value: (r) => r.lodging ?? 0,
  },
  {
    label: "Total Pagado",
    width: 18,
    align: "right",
    numFmt: EXCEL_MONEY_FMT,
    value: (r) => r.total_paid ?? 0,
  },
];

export async function exportTravelExpensesTimelineExcel({
  rows,
  branchName,
  startDate,
  endDate,
  logoUrl,
}: ExportTravelExpensesTimelineExcelParams): Promise<void> {
  const totalDays = rows.reduce((sum, r) => sum + (r.paid_days ?? 0), 0);
  const totalTransport = rows.reduce((sum, r) => sum + r.transport, 0);
  const totalFeeding = rows.reduce((sum, r) => sum + r.feeding, 0);
  const totalLodging = rows.reduce((sum, r) => sum + r.lodging, 0);
  const totalPaid = rows.reduce((sum, r) => sum + r.total_paid, 0);

  await exportTabularPayrollExcel({
    sheetName: "Línea de Tiempo Viáticos",
    title: "Línea de Tiempo de Viáticos",
    branchName,
    periodLabel: `Rango: ${formatIsoDateToDmy(startDate)} al ${formatIsoDateToDmy(endDate)}`,
    logoUrl,
    fileName: `linea-tiempo-viaticos-${startDate}-${endDate}.xlsx`,
    columns: COLUMNS,
    rows,
    totals: {
      label: `TOTAL (${rows.length} registros)`,
      mergeCount: 3,
      values: {
        3: totalDays,
        4: totalTransport,
        5: totalFeeding,
        6: totalLodging,
        7: totalPaid,
      },
    },
  });
}
