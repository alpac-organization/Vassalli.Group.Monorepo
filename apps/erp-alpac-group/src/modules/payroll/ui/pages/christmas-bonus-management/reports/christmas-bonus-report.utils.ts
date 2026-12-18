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

export type ReportGroup = {
  title: string;
  rows: ReportCell[][];
  footer?: ReportCell[];
};

export type ChristmasBonusReportData = ReportTable & {
  title: string;
  subtitle: string;
  fileName: string;
  groups?: ReportGroup[];
  totals?: ReportCell[];
  summary?: ReportTable & { title: string };
};

export const hasReportRows = (report: ChristmasBonusReportData): boolean =>
  report.rows.length > 0 ||
  (report.groups?.some((group) => group.rows.length > 0) ?? false);

const toDate = (value: string | null): string =>
  value ? formatDate(value) : "—";

export const toAdvancesReportData = (
  report: ChristmasBonusAdvancesReport,
): ChristmasBonusReportData => ({
  title: "Reporte de Adelantos de Aguinaldo",
  subtitle: `Ciclo ${report.period_end_year}  |  ${report.branch_name ?? "Todas las sucursales"}`,
  fileName: `adelantos-aguinaldo-${report.period_end_year}`,
  columns: [
    { label: "Código", width: 15 },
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

const ACCRUAL_COLUMNS: ReportColumn[] = [
  { label: "Periodo", width: 22 },
  { label: "Días elegibles", width: 9, type: "number" },
  { label: "Días aguinaldo", width: 9, type: "number" },
  { label: "Salario base", width: 13, type: "money" },
  { label: "Devengado C$", width: 13, type: "money" },
  { label: "Devengado US$", width: 12, type: "money" },
  { label: "Días acumulados", width: 10, type: "number" },
  { label: "Acumulado C$", width: 13, type: "money" },
  { label: "Adelantos pagados", width: 13, type: "money" },
  { label: "Adelantos aprobados", width: 13, type: "money" },
  { label: "Embargo estimado", width: 13, type: "money" },
  {
    label: "Neto disponible",
    width: 14,
    type: "money",
    highlightNegative: true,
  },
];

const toCycleYear = (row: ChristmasBonusAccrualRow): number =>
  row.accrual_month === 12 ? row.accrual_year + 1 : row.accrual_year;

const groupByCollaboratorCycle = (rows: ChristmasBonusAccrualRow[]) => {
  const groups = new Map<string, ChristmasBonusAccrualRow[]>();
  rows.forEach((row) => {
    const key = `${row.collaborator_id}:${toCycleYear(row)}`;
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  });
  return [...groups.values()];
};

const toAccrualGroup = (rows: ChristmasBonusAccrualRow[]): ReportGroup => {
  const [first] = rows;
  const latest = rows[rows.length - 1];

  return {
    title: [
      first.collaborator_code ?? "Sin código",
      first.collaborator_fullname ?? "—",
      `Ingreso: ${toDate(first.entry_date)}`,
      `Ciclo ${toCycleYear(first)}`,
    ].join("   ·   "),
    rows: rows.map((row) => [
      `${toDate(row.covered_from)} – ${toDate(row.covered_to)}`,
      row.eligible_days,
      row.christmas_bonus_days,
      row.base_salary_snapshot,
      row.accrued_amount,
      row.accrued_amount_in_dollars,
      "",
      "",
      "",
      "",
      "",
      "",
    ]),
    footer: [
      `Saldo al ${toDate(latest.covered_to)}`,
      null,
      null,
      null,
      null,
      null,
      latest.accumulated_days,
      latest.accumulated_amount,
      latest.advances_paid_nio,
      latest.advances_approved_nio,
      latest.child_support_withholding,
      latest.net_available,
    ],
  };
};

export const toAccrualReportData = (
  rows: ChristmasBonusAccrualRow[],
  branchLabel: string,
): ChristmasBonusReportData => {
  const groups = groupByCollaboratorCycle(rows).map(toAccrualGroup);
  const collaborators = new Set(rows.map((row) => row.collaborator_id)).size;
  const collaboratorsLabel =
    collaborators === 1 ? "1 colaborador" : `${collaborators} colaboradores`;

  return {
    title: "Acumulado de Aguinaldo",
    subtitle: `${branchLabel}  |  ${collaboratorsLabel}`,
    fileName: "acumulado-aguinaldo",
    columns: ACCRUAL_COLUMNS,
    rows: [],
    groups,
  };
};
