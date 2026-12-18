import type {
  AccumulatedHistoryReport,
  ConsolidatedAreaRowApi,
  ConsolidatedByAreaReport,
  EmployeeReceivablesReport,
  GetPayrollReportsAccumulatedResponse,
  PayrollRow,
  PayrollRowDeductions,
  PayrollRowTotals,
  PayrollRowsReport,
  ReceivableAmountsApi,
  VacationControlByAreaReport,
  VacationControlCollaboratorApi,
  VacationControlReport,
  VacationControlTotalsApi,
  VacationLeaveSummaryReport,
  VacationPermitApi,
} from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll-reports";
import type { PayrollItemResponse } from "@app/modules/payroll/domain/ApiContract/Responses/payroll-responses/get-payroll";
import type { PayrollReportData } from "@app/modules/payroll/ui/pages/nomina/components/payroll-pdf/types/payroll-pdf-types";
import type { BacReportRow } from "@app/modules/payroll/ui/pages/nomina/components/bac-report-pdf/types/bac-report.types";
import type {
  ConsolidatedAreaReportData,
  ConsolidatedAreaRow,
} from "@app/modules/payroll/ui/pages/nomina/components/consolidated-area-report/types/consolidated-area-report.types";
import type { EmployeeReceivableItem } from "@app/modules/payroll/ui/pages/nomina/components/employee-receivables-pdf/employee-receivables-pdf-document";
import type { PaymentReceiptItem } from "@app/modules/payroll/ui/pages/nomina/components/payment-receipts/payment-receipt";
import type {
  VacationPermissionsSummaryHeader,
  VacationPermissionsSummaryRow,
} from "@app/modules/payroll/ui/pages/nomina/components/vacation-permissions-summary/types/vacation-permissions-summary.types";
import type {
  VacationControlAreaData,
  VacationControlAreaRow,
  VacationControlAreaTotals,
} from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/types/vacation-control-area.types";
import type {
  ReportPermission,
  VacationControlCollaboratorPage,
} from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/types/vacation-control.types";
import { formatBalanceValue } from "@app/modules/payroll/ui/pages/nomina/components/vacation-report/utils/vacation-control.utils";
import { formatDate } from "@app/shared/utils/string.utils";

const DASH = "—";


const toDeductionKeys = (deductions: PayrollRowDeductions): string =>
  JSON.stringify({
    Loans: deductions.loans,
    Purisima: deductions.purisima,
    Absences: deductions.absences,
    Sanction: deductions.sanction,
    SanctionDays: deductions.sanction_days,
    CashShortage: deductions.cash_shortage,
    LateArrivals: deductions.late_arrivals,
    LateArrivalsInMinutes: deductions.late_arrivals_in_minutes,
    SalaryAdvance: deductions.salary_advance,
    OtherDeductions: deductions.other_deductions,
    JudicialSeizures: deductions.judicial_seizures,
    UniformDeduction: deductions.uniform_deduction,
    DeductionForLossesBulk: deductions.deduction_for_losses_bulk,
    ChildSupportGarnishment: deductions.child_support_garnishment,
  });

function toPayrollItem({
  deductions,
  collaborator,
  inss_patronal,
  christmas_bonus,
  daem,
  ...row
}: PayrollRow): PaymentReceiptItem {
  return {
    ...row,
    deductions_additional_data: toDeductionKeys(deductions),
    inssPatronal: inss_patronal,
    aguinaldo: christmas_bonus,
    DAEM: daem,
    feriado: row.holiday_pay,
    Loans: deductions.loans,
    Purisima: deductions.purisima,
    Absences: deductions.absences,
    Sanction: deductions.sanction,
    SanctionDays: deductions.sanction_days,
    CashShortage: deductions.cash_shortage,
    LateArrivals: deductions.late_arrivals,
    LateArrivalsInMinutes: deductions.late_arrivals_in_minutes,
    SalaryAdvance: deductions.salary_advance,
    OtherDeductions: deductions.other_deductions,
    JudicialSeizures: deductions.judicial_seizures,
    UniformDeduction: deductions.uniform_deduction,
    DeductionForLossesBulk: deductions.deduction_for_losses_bulk,
    ChildSupportGarnishment: deductions.child_support_garnishment,
    collaborator: {
      full_name: collaborator.full_name,
      identification_number: collaborator.identification_number ?? "",
      collaborator_code: collaborator.collaborator_code ?? "",
      inss_number: collaborator.inss_number ?? "",
      bank_account: collaborator.bank_account ?? undefined,
      work_area: collaborator.work_area ?? undefined,
      cost_center: collaborator.cost_center ?? undefined,
      job_position: collaborator.job_position ?? undefined,
      entry_date: collaborator.entry_date ?? "",
    },
  };
}

export const toPayrollItems = (
  report: PayrollRowsReport,
): PaymentReceiptItem[] =>
  report.areas.flatMap((area) => area.rows.map(toPayrollItem));


const toTotalsItem = ({
  deductions,
  inss_patronal,
  christmas_bonus,
  ...amounts
}: PayrollRowTotals): PayrollItemResponse => ({
  ...amounts,
  ordinary_payroll_id: "",
  collaborator: null,
  inssPatronal: inss_patronal,
  aguinaldo: christmas_bonus,
  deductions_additional_data: toDeductionKeys(deductions),
});

export const toPayrollReportData = (
  report: PayrollRowsReport,
): PayrollReportData => ({
  areas: report.areas.map((area) => ({
    areaName: area.area_name,
    items: area.rows.map(toPayrollItem),
    costCenters: area.cost_centers?.map((cc) => ({
      costCenterName: cc.cost_center_name,
      items: cc.rows.map(toPayrollItem),
      totals: toTotalsItem(cc.totals),
      rows: cc.totals.rows,
    })),
    totals: toTotalsItem(area.totals),
    rows: area.totals.rows,
  })),
  totals: toTotalsItem(report.totals),
  totalRows: report.totals.rows,
});

export const toBacRows = (report: PayrollRowsReport): BacReportRow[] =>
  report.areas.flatMap((area) =>
    area.rows.map((row) => ({
      identification_number: row.collaborator.identification_number ?? DASH,
      full_name: row.collaborator.full_name,
      biweekly_salary: row.biweekly_salary,
    })),
  );

const toConsolidatedRow = (
  row: ConsolidatedAreaRowApi,
): ConsolidatedAreaRow => ({
  areaName: row.area_name,
  costCenterName: row.cost_center_name ?? null,
  costCenters: row.cost_centers?.map(toConsolidatedRow),
  ordinarySalary: row.ordinary_salary,
  fixedTravel: row.fixed_travel,
  vacations: row.vacations,
  overtimeQty: row.overtime_qty,
  overtimeAmount: row.overtime_amount,
  holidayQty: row.holiday_qty,
  holidayAmount: row.holiday_amount,
  otherIncome: row.other_income,
  totalIncome: row.total_income,
  inssLaboral: row.inss_laboral,
  irEmployee: row.ir_employee,
  absences: row.absences,
  loans: row.loans,
  seizuresQty: row.seizures_qty,
  seizuresAmount: row.seizures_amount,
  lateArrivalsQty: row.late_arrivals_qty,
  lateArrivalsAmount: row.late_arrivals_amount,
  purisima: row.purisima,
  totalDeduction: row.total_deduction,
  netPay: row.net_pay,
  inssPatronal: row.inss_patronal,
  inatec: row.inatec,
});

export const toConsolidatedAreaData = (
  report: ConsolidatedByAreaReport,
): ConsolidatedAreaReportData => ({
  rows: report.rows.map(toConsolidatedRow),
  grandTotal: toConsolidatedRow(report.grand_total),
});


export const toAccumulatedHistoryRows = (
  report: AccumulatedHistoryReport,
  payrollId: string,
): GetPayrollReportsAccumulatedResponse[] =>
  report.rows.map((row) => ({
    payroll_id: payrollId,
    collaborator_id: row.collaborator_id,
    collaborator_code: row.collaborator_code ?? "",
    collaborator_fullname: row.full_name,
    salary_earned: row.salary_earned,
    accumulated_ir: row.accumulated_ir,
  }));


export const toVacationLeaveSummaryHeader = (
  report: VacationLeaveSummaryReport,
): VacationPermissionsSummaryHeader => ({
  date: formatDate(report.date),
  concept: report.concept,
  observation: report.observation,
  totalDays: report.total_days,
  totalRestDays: report.total_rest_days,
  totalPaidDays: report.total_paid_days,
});

export const toVacationLeaveSummaryRows = (
  report: VacationLeaveSummaryReport,
): VacationPermissionsSummaryRow[] =>
  report.rows.map((row) => ({
    item: row.item,
    collaboratorCode: row.collaborator_code ?? DASH,
    employeeName: row.full_name,
    startDate: formatDate(row.start_date),
    endDate: formatDate(row.end_date),
    days: row.days,
    type: row.movement_type,
  }));


const toReceivableAmounts = (amounts: ReceivableAmountsApi) => ({
  cuotasPagadas: amounts.amount_paid,
  montoCuotas: amounts.installment,
  cuotasPendientes: amounts.balance,
});

export const toEmployeeReceivableItems = (
  report: EmployeeReceivablesReport,
): EmployeeReceivableItem[] =>
  report.rows.map((row) => ({
    codigo: row.collaborator_code ?? "",
    nombre: row.full_name,
    cargo: row.job_position ?? "",
    monto: row.total_amount,
    monedaOriginal: row.currency === "USD" ? "US$" : "C$",
    noCuotasQuincenal: row.number_fortnights,
    cuotasPagadas: row.installments_paid,
    cuotasPendientes: row.installments_pending,
    cordobas: toReceivableAmounts(row.cordobas),
    dolares: row.dollars ? toReceivableAmounts(row.dollars) : null,
  }));


const toPermission = (
  permit: VacationPermitApi,
  collaboratorId: string,
): ReportPermission => ({
  payroll_id: "",
  collaborator_id: collaboratorId,
  permit_apllication_id: permit.permit_id,
  type: permit.type,
  status: permit.status,
  start_date: permit.start_date,
  end_date: permit.end_date,
  start_time: permit.start_time ?? undefined,
  end_time: permit.end_time ?? undefined,
  amount_days: permit.amount_days ?? undefined,
  is_hourly: permit.is_hourly,
  created_at: "",
  first_step_status: { is_approved: null },
  second_step_status: { is_approved: null },
});

const toControlPage = (
  collaborator: VacationControlCollaboratorApi,
): VacationControlCollaboratorPage => ({
  collaborator_code: collaborator.collaborator_code ?? DASH,
  collaborator_fullname: collaborator.full_name,
  beginning_balance: collaborator.beginning_balance,
  final_balance: collaborator.final_balance,
  permissions: collaborator.permits.map((permit) =>
    toPermission(permit, collaborator.collaborator_id),
  ),
});

export const toVacationControlPages = (
  report: VacationControlReport,
): VacationControlCollaboratorPage[] => report.collaborators.map(toControlPage);


const toControlAreaRows = (
  collaborator: VacationControlCollaboratorApi,
  areaName: string,
): VacationControlAreaRow[] => {
  const page = toControlPage(collaborator);
  const permissions = page.permissions.length ? page.permissions : [null];

  return permissions.map((permission, index) => ({
    rowId: `${collaborator.collaborator_id}-${permission?.permit_apllication_id ?? "none"}`,
    work_area: areaName,
    collaborator_code: page.collaborator_code,
    collaborator_fullname: page.collaborator_fullname,
    beginning_balance: page.beginning_balance,
    final_balance: page.final_balance,
    show_balances: index === 0,
    permission,
  }));
};

const toControlTotals = (
  totals: VacationControlTotalsApi,
): VacationControlAreaTotals => ({
  beginning_balance: formatBalanceValue(totals.beginning_balance),
  final_balance: formatBalanceValue(totals.final_balance),
  days: String(totals.days),
  rest_days: String(totals.rest_days),
  paid_days: String(totals.paid_days),
});

export const toVacationControlAreaData = (
  report: VacationControlByAreaReport,
): VacationControlAreaData => ({
  areas: report.areas.map((area) => ({
    areaName: area.area_name,
    rows: area.collaborators.flatMap((collaborator) =>
      toControlAreaRows(collaborator, area.area_name),
    ),
    costCenters: area.cost_centers?.map((cc) => ({
      costCenterName: cc.cost_center_name,
      rows: cc.collaborators.flatMap((collaborator) =>
        toControlAreaRows(collaborator, area.area_name),
      ),
      totals: toControlTotals(cc.totals),
      collaborators: cc.totals.collaborators,
    })),
    totals: toControlTotals(area.totals),
    collaborators: area.totals.collaborators,
  })),
  totals: toControlTotals(report.totals),
  collaborators: report.totals.collaborators,
});
