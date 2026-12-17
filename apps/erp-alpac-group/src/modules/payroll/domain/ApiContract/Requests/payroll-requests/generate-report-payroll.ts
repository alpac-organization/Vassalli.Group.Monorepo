import type { PayrollType } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/payroll-process.request";
import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GenerateReportPayrollRequest extends BaseRequest {
  report_type: ReportPayrollType;
  payroll_id?: string;
  payroll_type?: PayrollType;
  branch_id?: string;
  area_id?: string;
  job_position_id?: string;
  identification_number?: string;
  full_name?: string;
  only_with_bank_account?: boolean;
  only_without_bank_account?: boolean;
  period_end_year?: number;
  christmas_bonus_period_id?: string;
  advance_status?: ChristmasBonusAdvanceStatusCode;
  /** Mes calendario de los reportes de depreciación */
  year?: number;
  month?: number;
  start_date?: string;
  end_date?: string;
  collaborator_id?: string;
}

export type ReportPayrollType =
  | "VacationAccrual"
  | "Accumulated"
  | "ChristmasBonusAccrual"
  | "TravelExpenses"
  | "TravelExpensesTimeline"
  | "InssFortnightly"
  | "InssMonthly"
  | "IrAndSalaryEarned"
  | "IrRetentionCertificate"
  | "Depreciations"
  | "DepreciationHistory"
  | "Subsidies"
  | "JudicialSeizures"
  | "ChildSupportGarnishments"
  | "Indemnification"
  | "PayrollRows"
  | "ConsolidatedByArea"
  | "MonthlyRetention"
  | "VacationAccrualByArea"
  | "AccumulatedHistory"
  | "EmployeeReceivables"
  | "VacationControl"
  | "VacationControlByArea"
  | "VacationLeaveSummary"
  | "ChristmasBonusAdvances";

export type ChristmasBonusAdvanceStatusCode =
  | "Pending"
  | "Approved"
  | "Paid"
  | "Cancelled";
