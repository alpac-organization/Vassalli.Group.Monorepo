import {
  childSupportGarnishmentsReport,
  indemnificationReport,
  judicialSeizuresReport,
  travelExpensesTimelineReport,
} from "@app/modules/payroll/ui/hooks/payroll/reports/additional-reports";
import {
  depreciationHistoryReport,
  depreciationReport,
} from "@app/modules/payroll/ui/hooks/payroll/reports/depreciation-reports";
import {
  accumulatedHistoryReport,
  employeeReceivablesReport,
} from "@app/modules/payroll/ui/hooks/payroll/reports/balance-reports";
import {
  bacReport,
  consolidatedAreaReport,
  deductionReport,
  incomeReport,
  paymentReceipts,
  paymentRequests,
  payrollReport,
} from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-rows-reports";
import type { ReportDefinition } from "@app/modules/payroll/ui/hooks/payroll/reports/payroll-report.types";
import {
  fortnightlyInssReport,
  fortnightlyIrReport,
  monthlyInssReport,
  monthlyIrReport,
  monthlyRetentionReport,
  subsidiesReport,
} from "@app/modules/payroll/ui/hooks/payroll/reports/tax-reports";
import {
  vacationAccrualAreaReport,
  vacationControlAreaReport,
  vacationControlReport,
  vacationPermissionsSummaryReport,
} from "@app/modules/payroll/ui/hooks/payroll/reports/vacation-reports";
import type { PayrollActionValue } from "@app/modules/payroll/ui/pages/nomina/types/payroll-actions.types";

export const PAYROLL_REPORT_DEFINITIONS: Record<
  PayrollActionValue,
  ReportDefinition
> = {
  report: payrollReport,
  payment_receipts: paymentReceipts,
  payment_requests: paymentRequests,
  bac_report: bacReport,
  income_report: incomeReport,
  deduction_report: deductionReport,
  consolidated_area_report: consolidatedAreaReport,
  accumulated_history: accumulatedHistoryReport,
  employee_receivables_report: employeeReceivablesReport,
  quincenal_inss_report: fortnightlyInssReport,
  monthly_inss_report: monthlyInssReport,
  quincenal_ir_report: fortnightlyIrReport,
  monthly_ir_report: monthlyIrReport,
  monthly_retention_report: monthlyRetentionReport,
  subsidies_report: subsidiesReport,
  indemnification_report: indemnificationReport,
  travel_expenses_timeline_report: travelExpensesTimelineReport,
  judicial_seizures_report: judicialSeizuresReport,
  child_support_garnishments_report: childSupportGarnishmentsReport,
  vacation_accrual_area_report: vacationAccrualAreaReport,
  vacation_control_report: vacationControlReport,
  vacation_control_area_report: vacationControlAreaReport,
  vacation_permissions_summary_report: vacationPermissionsSummaryReport,
  depreciation_report: depreciationReport,
  depreciation_history_report: depreciationHistoryReport,
};
