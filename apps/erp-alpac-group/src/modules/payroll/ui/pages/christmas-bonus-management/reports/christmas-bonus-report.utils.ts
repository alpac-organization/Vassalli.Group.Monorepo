import type {
  ChristmasBonusAccrualRow,
  ChristmasBonusAdvancesReport,
} from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import { ChristmasBonusAdvanceStatusEnum } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-advance-status.enum";
import { formatDate } from "@app/shared/utils/string.utils";

export type ReportColumn = {
  label: string;
  width: number;
  type?: "money" | "number";
  highlightNegative?: boolean;
};

export type ReportCell = string | number | null;

export type ReportTable = {
  columns: ReportColumn[];
  rows: ReportCell[][];
};

export type ChristmasBonusReportData = ReportTable & {
  title: string;
  subtitle: string;
  fileName: string;
  totals?: ReportCell[];
  summary?: ReportTable & { title: string };
};

const toDate = (value: string | null): string =>
  value ? formatDate(value) : "—";

export const toAdvancesReportData = (
  report: ChristmasBonusAdvancesReport,
): ChristmasBonusReportData => ({
  title: "Reporte de Adelantos de Aguinaldo",
  subtitle: `Ciclo ${report.period_end_year}  |  ${report.branch_name ?? "Todas las sucursales"}`,
  fileName: `adelantos-aguinaldo-${report.period_end_year}`,
  columns: [
    { label: "Código", width: 10 },
    { label: "Colaborador", width: 30 },
    { label: "Identificación", width: 18 },
    { label: "Sucursal", width: 20 },
    { label: "Área", width: 20 },
    { label: "Estado", width: 12 },
    { label: "Solicitado", width: 13 },
    { label: "Aprobado", width: 13 },
    { label: "Pagado", width: 13 },
    { label: "Moneda", width: 9 },
    { label: "Monto", width: 15, type: "money" },
    { label: "Tasa", width: 10, type: "number" },
    { label: "Monto C$", width: 16, type: "money" },
    { label: "Motivo de cancelación", width: 24 },
  ],
  rows: report.rows.map((row) => [
    row.collaborator_code ?? "—",
    row.full_name,
    row.identification_number ?? "—",
    row.branch_name ?? "—",
    row.area_name ?? "—",
    ChristmasBonusAdvanceStatusEnum[row.status]?.label ?? row.status,
    toDate(row.requested_at),
    toDate(row.approved_at),
    toDate(row.paid_at),
    row.currency,
    row.amount,
    row.exchange_rate,
    row.amount_nio,
    row.cancellation_reason ?? "",
  ]),
  totals: [
    "",
    "Total (aprobados y pagados)",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    null,
    null,
    report.totals.amount_nio,
    "",
  ],
  summary: {
    title: "Resumen por estado",
    columns: [
      { label: "Estado", width: 16 },
      { label: "Adelantos", width: 12, type: "number" },
      { label: "Monto en C$", width: 16, type: "money" },
      { label: "Monto en US$", width: 16, type: "money" },
      { label: "Total en C$", width: 16, type: "money" },
    ],
    rows: report.totals.by_status.map((item) => [
      ChristmasBonusAdvanceStatusEnum[item.status]?.label ?? item.status,
      item.advances,
      item.nio,
      item.usd,
      item.amount_nio,
    ]),
  },
});

export const toAccrualReportData = (
  rows: ChristmasBonusAccrualRow[],
  subtitle: string,
): ChristmasBonusReportData => ({
  title: "Acumulado de Aguinaldo",
  subtitle,
  fileName: "acumulado-aguinaldo",
  columns: [
    { label: "Código", width: 10 },
    { label: "Colaborador", width: 30 },
    { label: "Ingreso", width: 13 },
    { label: "Desde", width: 13 },
    { label: "Hasta", width: 13 },
    { label: "Días elegibles", width: 11, type: "number" },
    { label: "Días aguinaldo", width: 11, type: "number" },
    { label: "Salario base", width: 15, type: "money" },
    { label: "Devengado C$", width: 15, type: "money" },
    { label: "Devengado US$", width: 15, type: "money" },
    { label: "Días acumulados", width: 12, type: "number" },
    { label: "Acumulado C$", width: 15, type: "money" },
    { label: "Adelantos pagados", width: 15, type: "money" },
    {
      label: "Neto disponible",
      width: 15,
      type: "money",
      highlightNegative: true,
    },
  ],
  rows: rows.map((row) => [
    row.collaborator_code ?? "—",
    row.collaborator_fullname ?? "—",
    toDate(row.entry_date),
    toDate(row.covered_from),
    toDate(row.covered_to),
    row.eligible_days,
    row.christmas_bonus_days,
    row.base_salary_snapshot,
    row.accrued_amount,
    row.accrued_amount_in_dollars,
    row.accumulated_days,
    row.accumulated_amount,
    row.advances_paid_nio,
    row.net_available,
  ]),
});
