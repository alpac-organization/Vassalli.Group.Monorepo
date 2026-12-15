import type { PayrollActionValue } from "@app/modules/payroll/ui/pages/nomina/types/payroll-actions.types";

export type PayrollReportScope = "active" | "closed";

type PayrollReportPeriod = "fortnightly" | "monthly";

export type PayrollReportOption = {
  label: string;
  value: PayrollActionValue;
};

type PayrollReportCatalogEntry = PayrollReportOption & {
  scopes: readonly PayrollReportScope[];
  period?: PayrollReportPeriod;
};

const ALL_SCOPES: readonly PayrollReportScope[] = ["active", "closed"];
const ACTIVE_ONLY: readonly PayrollReportScope[] = ["active"];

const PAYROLL_FIRST_PERIOD_END_DAY = 15;
const PAYROLL_SECOND_PERIOD_START_DAY = 16;

export const PAYROLL_REPORT_CATALOG: readonly PayrollReportCatalogEntry[] = [
  { value: "report", label: "Generar Reporte Nómina", scopes: ALL_SCOPES },
  { value: "payment_receipts", label: "Generar Recibos de Pago", scopes: ALL_SCOPES },
  { value: "accumulated_history", label: "Generar Historial Acumulado", scopes: ALL_SCOPES },
  { value: "income_report", label: "Generar Reporte de Ingresos", scopes: ALL_SCOPES },
  { value: "deduction_report", label: "Generar Reporte de Deducciones", scopes: ALL_SCOPES },
  { value: "vacation_control_report", label: "Generar Control de Vacaciones", scopes: ALL_SCOPES },
  { value: "vacation_control_area_report", label: "Generar Control de Vacaciones por Área", scopes: ALL_SCOPES },
  { value: "vacation_accrual_area_report", label: "Generar Acumulado Vacaciones aguinaldo", scopes: ALL_SCOPES },
  { value: "vacation_permissions_summary_report", label: "Generar Descargue de vacaciones", scopes: ALL_SCOPES },
  { value: "consolidated_area_report", label: "Generar Nómina Consolidada por Área", scopes: ALL_SCOPES },
  { value: "employee_receivables_report", label: "Generar Saldos por Cobrar a Empleados", scopes: ALL_SCOPES },
  { value: "bac_report", label: "Generar Reporte BAC", scopes: ALL_SCOPES },
  { value: "quincenal_ir_report", label: "Generar Reporte Quincenal IR", scopes: ALL_SCOPES, period: "fortnightly" },
  { value: "quincenal_inss_report", label: "Generar Reporte Quincenal INSS", scopes: ALL_SCOPES, period: "fortnightly" },
  { value: "monthly_ir_report", label: "Generar Reporte Mensual IR", scopes: ALL_SCOPES, period: "monthly" },
  { value: "monthly_inss_report", label: "Generar Reporte Mensual INSS", scopes: ALL_SCOPES, period: "monthly" },
  { value: "monthly_retention_report", label: "Generar Informe de Retenciones Mensual", scopes: ALL_SCOPES, period: "monthly" },
  { value: "payment_requests", label: "Generar Solicitudes de Pago", scopes: ACTIVE_ONLY },
  { value: "subsidies_report", label: "Generar Reporte de Subsidios", scopes: ALL_SCOPES },
  { value: "indemnification_report", label: "Generar Reporte de Indemnización (PDF)", scopes: ALL_SCOPES },
  { value: "purisima_report", label: "Generar Reporte de Purísima (PDF)", scopes: ALL_SCOPES },
  { value: "travel_expenses_timeline_report", label: "Generar Línea de Tiempo de Viáticos (PDF)", scopes: ALL_SCOPES },
  { value: "judicial_seizures_report", label: "Generar Reporte de Embargos Judiciales (PDF)", scopes: ALL_SCOPES },
  { value: "child_support_garnishments_report", label: "Generar Reporte de Embargos Alimenticios (PDF)", scopes: ALL_SCOPES },
  { value: "depreciation_report", label: "Generar Reporte de Depreciación del Mes", scopes: ALL_SCOPES },
  { value: "depreciation_history_report", label: "Generar Historial de Depreciación", scopes: ALL_SCOPES },
];

export const PAYROLL_INDEPENDENT_ACTIONS: readonly PayrollActionValue[] = [
  "depreciation_report",
  "depreciation_history_report",
];

export const actionRequiresPayroll = (action: PayrollActionValue): boolean =>
  !PAYROLL_INDEPENDENT_ACTIONS.includes(action);

const getUtcDay = (date?: string | null): number | null =>
  date ? new Date(date).getUTCDate() : null;

export const getPayrollPeriodAvailability = (
  startDate?: string | null,
  endDate?: string | null,
): Record<PayrollReportPeriod, boolean> => {
  const startDay = getUtcDay(startDate);
  const endDay = getUtcDay(endDate);
  const isSecondPeriodStart = startDay === PAYROLL_SECOND_PERIOD_START_DAY;

  return {
    fortnightly:
      endDay === PAYROLL_FIRST_PERIOD_END_DAY || isSecondPeriodStart,
    monthly: isSecondPeriodStart,
  };
};

export const getPayrollReportOptions = (
  scope: PayrollReportScope,
  startDate?: string | null,
  endDate?: string | null,
): PayrollReportOption[] => {
  const availability = getPayrollPeriodAvailability(startDate, endDate);

  return PAYROLL_REPORT_CATALOG.filter(
    (entry) =>
      entry.scopes.includes(scope) &&
      (!entry.period || availability[entry.period]),
  ).map(({ label, value }) => ({ label, value }));
};
