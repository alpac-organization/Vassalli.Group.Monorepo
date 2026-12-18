import type { CurrencyCode } from "@app/core/enums/currency.enum";
import type { ChristmasBonusAdvanceStatusCode } from "@app/modules/payroll/domain/ApiContract/Requests/payroll-requests/generate-report-payroll";
import type { DeductionPaymentStatusCode } from "@app/modules/payroll/domain/enums/deduction-enums/deduction-payment-status.enum";
import type { PermissionType } from "@app/modules/payroll/ui/pages/permissions/components/new-permission-request/types/permission.types";

export interface GetPayrollReportsAccumulatedResponse {
  payroll_id: string;

  collaborator_id: string;

  salary_earned: number;

  accumulated_ir: number;

  collaborator_code: string;

  collaborator_fullname: string;
}

export interface GetPayrollReportsVacationAccrualResponse {
  collaborator_code: string;

  collaborator_fullname: string;

  vacation_balance: number;

  equivales_quantity: number;

  equivales_quantity_in_dollars: number;
  final_balance: number;
  beginning_balance: number;
  indemnification_years: number;
  indemnification_value: number;
  entry_date: string;
  christmas_bonus_days?: number;
  christmas_bonus_amount?: number;
}
export interface GetPaymentTravelExpensesResponse {
  payroll_id: string;
  collaborator_id: string;
  collaborator_code: string | null;
  collaborator_fullname: string;
  transport: number;
  feeding: number;
  lodging: number;
}
export interface GetPayrollReportsInssInformationResponse {
  collaborator_code: string;
  collaborator_fullname: string;
  income: number;
  absences: number;
  inss_lab: number;
  inss_patronal: number;
  inatec: number;
  total: number;
}
export interface GetIrAndSalaryEarnedResponse {
  payroll_id: string;
  collaborator_id: string;
  collaborator_code: string;
  collaborator_fullname: string;
  ir_fortnightly: number;
  salary_earned_fortnightly: number;
  ir_monthly: number;
  salary_earned_monthly: number;
}

export interface SubsidyHistoryDto {
  collaborator_code: string | null;
  collaborator_full_name: string | null;
  amount_days: number;
  reference_number: string | null;
  type_subsidy_name: string | null;
  start_date: string;
  end_date: string;
  percentage: number;
  company_assumed_amount: number;
  inss_reimbursement_amount: number;
}

export interface PayrollRowDeductions {
  loans: number;
  purisima: number;
  other_deductions: number;
  late_arrivals_in_minutes: number;
  late_arrivals: number;
  judicial_seizures: number;
  child_support_garnishment: number;
  salary_advance: number;
  uniform_deduction: number;
  cash_shortage: number;
  deduction_for_losses_bulk: number;
  absences: number;
  sanction: number;
  sanction_days: number;
  total_absence_days: number;
  seventh_day_deduction: number;
}

export interface PayrollRowAmounts {
  biweekly_salary: number;
  proportional_biweekly_salary: number;
  number_of_holidays: number;
  holiday_pay: number;
  number_overtime: number;
  overtime: number;
  commissions: number;
  antique: number;
  bonus: number;
  amount_days_vacation: number;
  vacations: number;
  christmas_bonus: number;
  gross_salary: number;
  total_income: number;
  inss: number;
  ir: number;
  total_legal_deductions: number;
  total_deducctions: number;
  transport: number;
  feeding: number;
  lodging: number;
  total_travel_expenses: number;
  total_to_pay: number;
  inatec: number;
  inss_patronal: number;
  deductions: PayrollRowDeductions;
}

export interface PayrollRowCollaborator {
  full_name: string;
  identification_number: string | null;
  collaborator_code: string | null;
  inss_number: string | null;
  bank_account: string | null;
  work_area: string | null;
  cost_center?: string | null;
  job_position: string | null;
  entry_date: string | null;
}

export interface PayrollRow extends PayrollRowAmounts {
  ordinary_payroll_id: string;
  collaborator_id: string;
  daem: string;                         
  has_movements: boolean;               
  deductions_additional_data: string;   
  collaborator: PayrollRowCollaborator; 
}

export interface PayrollRowTotals extends PayrollRowAmounts { rows: number; }

export interface PayrollRowsCostCenter {
  cost_center_name: string;
  rows: PayrollRow[];
  totals: PayrollRowTotals;
}

export interface PayrollRowsArea {
  area_name: string;                    
  rows: PayrollRow[];
  cost_centers?: PayrollRowsCostCenter[];
  totals: PayrollRowTotals;
}

export interface PayrollRowsReport {
  branch_name: string | null;
  start_date: string;
  end_date: string;
  total_rows: number;
  areas: PayrollRowsArea[];
  totals: PayrollRowTotals;             
}

export interface ConsolidatedAreaRowApi {
  area_name: string;
  cost_center_name?: string | null;
  cost_centers?: ConsolidatedAreaRowApi[];
  ordinary_salary: number;
  fixed_travel: number;
  vacations: number;
  overtime_qty: number;
  overtime_amount: number;
  holiday_qty: number;
  holiday_amount: number;
  other_income: number;
  total_income: number;
  inss_laboral: number;
  ir_employee: number;
  absences: number;
  loans: number;
  seizures_qty: number;
  seizures_amount: number;
  late_arrivals_qty: number;
  late_arrivals_amount: number;
  purisima: number;
  total_deduction: number;
  net_pay: number;
  inss_patronal: number;
  inatec: number;
}

export interface ConsolidatedByAreaReport {
  branch_name: string | null;
  start_date: string;
  end_date: string;
  rows: ConsolidatedAreaRowApi[];       
  grand_total: ConsolidatedAreaRowApi;  
}

export interface MonthlyRetentionRowApi {
  collaborator_id: string;
  identification_number: string;
  full_name: string;
  gross_monthly_income: number;
  inss_monthly: number;
  taxable_base: number;
  withheld_ir: number;
  retention_code: string;   
}
export interface MonthlyRetentionReport {
  branch_name: string | null;
  start_date: string;
  end_date: string;
  rows: MonthlyRetentionRowApi[];
}

export interface AccumulatedHistoryRowApi {
  collaborator_id: string;
  collaborator_code: string | null;
  full_name: string;
  accumulated_ir: number;            
  salary_earned: number;             
  previous_accumulated_ir: number;   
  previous_salary_earned: number;
  fortnight_ir: number;              
  fortnight_salary_earned: number;
}
export interface AccumulatedHistoryReport {
  branch_name: string | null;
  start_date: string;   
  end_date: string;
  rows: AccumulatedHistoryRowApi[];
  totals: { collaborators: number; accumulated_ir: number; salary_earned: number };
}

export interface VacationAccrualAreaRowApi {
  collaborator_id: string;
  collaborator_code: string | null;
  full_name: string;
  cost_center?: string | null;
  entry_date: string | null;
  monthly_salary: number;           
  antique: number;
  salary_plus_antique: number;
  vacation_balance: number | null;  
  christmas_bonus_days: number | null;
  equivales_quantity: number | null;
  equivales_quantity_in_dollars: number | null;
  christmas_bonus_amount: number | null;
  indemnification_years: number | null;
  indemnification_value: number;    
}
export interface VacationAccrualTotalsApi {
  collaborators: number;
  monthly_salary: number;
  antique: number;
  salary_plus_antique: number;
  vacation_balance: number;
  christmas_bonus_days: number;
  equivales_quantity: number;
  equivales_quantity_in_dollars: number;
  christmas_bonus_amount: number;
  indemnification_years: number;
  indemnification_value: number;
}
export interface VacationAccrualCostCenterApi {
  cost_center_name: string;
  rows: VacationAccrualAreaRowApi[];
  totals: VacationAccrualTotalsApi;
}
export interface VacationAccrualByAreaReport {
  branch_name: string | null;
  start_date: string;
  end_date: string;
  areas: {
    area_name: string;
    rows: VacationAccrualAreaRowApi[];
    cost_centers?: VacationAccrualCostCenterApi[];
    totals: VacationAccrualTotalsApi;
  }[];
  totals: VacationAccrualTotalsApi;
}

export interface VacationPermitApi {
  permit_id: string;
  type: PermissionType;            
  status: "Pending" | "Approved" | "Rejected" | "Cancelled";
  start_date: string;
  end_date: string;
  start_time: string | null;       
  end_time: string | null;
  amount_days: number | null;
  is_hourly: boolean;              
}
export interface VacationControlCollaboratorApi {
  collaborator_id: string;
  collaborator_code: string | null;
  full_name: string;
  cost_center?: string | null;
  beginning_balance: number | null; 
  final_balance: number | null;
  permits: VacationPermitApi[];     
}
export interface VacationControlReport {
  branch_name: string | null;
  start_date: string;
  end_date: string;
  collaborators: VacationControlCollaboratorApi[];
}
export interface VacationControlTotalsApi {
  collaborators: number;
  beginning_balance: number;
  final_balance: number;
  days: number;
  rest_days: number;
  paid_days: number;
}
export interface VacationControlCostCenterApi {
  cost_center_name: string;
  collaborators: VacationControlCollaboratorApi[];
  totals: VacationControlTotalsApi;
}
export interface VacationControlByAreaReport {
  branch_name: string | null;
  start_date: string;
  end_date: string;
  areas: {
    area_name: string;
    collaborators: VacationControlCollaboratorApi[];
    cost_centers?: VacationControlCostCenterApi[];
    totals: VacationControlTotalsApi;
  }[];
  totals: VacationControlTotalsApi;
}

export interface VacationLeaveRowApi {
  item: number;                 
  permit_id: string;
  collaborator_id: string;
  collaborator_code: string | null;
  full_name: string;
  start_date: string;
  end_date: string;
  days: number;                 
  movement_type: string;        
}
export interface VacationLeaveSummaryReport {
  branch_name: string | null;
  start_date: string;
  end_date: string;
  date: string;                 
  concept: string;              
  observation: string;          
  rows: VacationLeaveRowApi[];
  total_days: number;
  total_rest_days: number;
  total_paid_days: number;
}

export interface ReceivableAmountsApi {
  amount_paid: number;         
  fortnightly_amount: number;  
  installment: number;         
  balance: number;             
}
export interface EmployeeReceivableRowApi {
  deduction_id: string;
  collaborator_id: string;
  collaborator_code: string | null;
  full_name: string;
  job_position: string | null;
  description: string | null;
  currency: CurrencyCode;      
  total_amount: number;        
  number_fortnights: number;
  installments_paid: number;
  installments_pending: number;
  cordobas: ReceivableAmountsApi;        
  dollars: ReceivableAmountsApi | null;  
}
export interface EmployeeReceivablesReport {
  branch_name: string | null;
  start_date: string;
  end_date: string;
  exchange_rate: number | null;       
  exchange_rate_date: string | null;
  rows: EmployeeReceivableRowApi[];   
  totals: { loans: number; cordobas: ReceivableAmountsApi; dollars: ReceivableAmountsApi };
}

export interface SubsidiesTotals { total_company_assumed: number; total_inss_reimbursement: number; }

export interface ChristmasBonusAdvanceRowApi {
  advance_id: string;
  collaborator_id: string;
  collaborator_code: string | null;
  full_name: string;
  identification_number: string | null;
  branch_name: string | null;   
  area_name: string | null;     
  currency: CurrencyCode;
  amount: number;               
  amount_nio: number;           
  exchange_rate: number | null; 
  status: ChristmasBonusAdvanceStatusCode;
  requested_at: string;
  approved_at: string | null;
  paid_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
}
export interface ChristmasBonusAdvanceStatusTotalApi {
  status: ChristmasBonusAdvanceStatusCode;
  advances: number;
  nio: number;         
  usd: number;         
  amount_nio: number;  
}
export interface ChristmasBonusAdvancesReport {
  period_end_year: number;
  branch_name: string | null;   
  rows: ChristmasBonusAdvanceRowApi[];  
  totals: {
    advances: number;   
    nio: number;
    usd: number;
    amount_nio: number;
    by_status: ChristmasBonusAdvanceStatusTotalApi[]; 
  };
}

export interface ChristmasBonusAccrualRow {
  payroll_id: string;
  collaborator_id: string;
  collaborator_code: string | null;
  collaborator_fullname: string | null;
  entry_date: string;
  accrual_year: number;
  accrual_month: number;
  covered_from: string;
  covered_to: string;
  eligible_days: number;
  christmas_bonus_days: number;       
  base_salary_snapshot: number;
  accrued_amount: number;             
  accrued_amount_in_dollars: number | null;
  christmas_bonus_seniority: number;
  accumulated_amount: number;         
  accumulated_days: number;
  advances_paid_nio: number;          
  advances_approved_nio: number;
  child_support_withholding: number;
  net_available: number;              
}

export interface DepreciationItemApi {
  year: number;
  month: number;
  collaborator_id: string;
  collaborator_period_id: string;
  collaborator_code: string | null;
  identification_number: string | null;
  collaborator_full_name: string | null;
  entry_date: string;
  departure_date: string | null;
  branch_id: string;
  branch_name: string | null;
  assigned_depreciation_id: string;
  original_amount: number;
  original_currency: CurrencyCode;
  monthly_amount: number;          
  exchange_rate: number | null;
  base_days: number;               
  eligible_days: number;
  subsidy_deducted_days: number;   
  gross_amount: number;
  deduction_amount: number;
  net_amount: number;
}

export interface DepreciationMonthReport {
  year: number;
  month: number;
  days_in_month: number;
  is_current_month: boolean;       
  exchange_rate: number | null;
  total_collaborators: number;
  total_gross_amount: number;
  total_deduction_amount: number;
  total_net_amount: number;
  items: DepreciationItemApi[];
}

export interface IndemnificationReportItem {
  collaborator_id: string;
  collaborator_code: string | null;
  collaborator_full_name: string | null;
  identification_number: string | null;
  entry_date: string;
  area_name: string | null;
  indemnification_years: number;
  indemnification_seniority: number;
  indemnification_value: number;
}

export interface JudicialSeizureReportItem {
  payroll_id: string;
  collaborator_id: string;
  deduction_id: string;
  collaborator_code: string | null;
  collaborator_full_name: string | null;
  identification_number: string | null;
  description: string | null;
  percentage: number | null;
  amount_deducted: number;
  amount_deducted_in_dollars: number;
  total_debt: number;
  total_paid: number;
  remaining_balance: number;
  payment_status: DeductionPaymentStatusCode;
  currency: CurrencyCode;
}

export interface ChildSupportGarnishmentReportItem {
  payroll_id: string;
  collaborator_id: string;
  deduction_id: string;
  collaborator_code: string | null;
  collaborator_full_name: string | null;
  identification_number: string | null;
  description: string | null;
  seizure_act_number: string | null;
  start_date: string | null;
  has_official_letter: boolean;
  official_letter_number: string | null;
  beneficiary_name: string | null;
  is_percentage: boolean;
  percentage: number | null;
  amount_deducted: number;
  amount_deducted_in_dollars: number;
  total_retained: number;
  payment_status: DeductionPaymentStatusCode;
  currency: CurrencyCode;
}

export interface TravelExpenseTimelineItem {
  payroll_id: string;
  start_date: string;
  end_date: string;
  collaborator_code: string;
  collaborator_full_name: string;
  paid_days: number;
  transport: number;
  feeding: number;
  lodging: number;
  total_paid: number;
}

export interface IrRetentionMonthRow {
  month: number;
  month_name: string;
  gross_income: number;
  inss_laboral: number;
  taxable_base: number;
  withheld_ir: number;
}

export interface IrRetentionCertificateReport {
  company_name: string;
  company_ruc: string | null;
  collaborator_id: string;
  collaborator_code: string;
  collaborator_full_name: string;
  identification_number: string;
  inss_number: string | null;
  job_position: string | null;
  fiscal_year: number;
  months: IrRetentionMonthRow[];
}

export interface GetPayrollReportsPayloadResponse {
  accumulated_history: GetPayrollReportsAccumulatedResponse[];
  vacation_accruals_history: GetPayrollReportsVacationAccrualResponse[];
  payment_travel_expenses: GetPaymentTravelExpensesResponse[];
  inss_information: GetPayrollReportsInssInformationResponse[];
  ir_and_salary_earned?: GetIrAndSalaryEarnedResponse[];
  subsidies_history?: SubsidyHistoryDto[];
  christmas_bonus_accruals: ChristmasBonusAccrualRow[];
  depreciation_month: DepreciationMonthReport | null;
  depreciation_history: DepreciationMonthReport[];
  judicial_seizures: JudicialSeizureReportItem[];
  child_support_garnishments: ChildSupportGarnishmentReportItem[];
  indemnifications: IndemnificationReportItem[];
  travel_expenses_timeline: TravelExpenseTimelineItem[];
  ir_retention_certificate: IrRetentionCertificateReport | null;
  subsidies_totals: SubsidiesTotals | null;
  payroll_rows: PayrollRowsReport | null;
  consolidated_by_area: ConsolidatedByAreaReport | null;
  monthly_retention: MonthlyRetentionReport | null;
  vacation_accrual_by_area: VacationAccrualByAreaReport | null;
  accumulated_history_report: AccumulatedHistoryReport | null;
  employee_receivables: EmployeeReceivablesReport | null;
  vacation_control: VacationControlReport | null;
  vacation_control_by_area: VacationControlByAreaReport | null;
  vacation_leave_summary: VacationLeaveSummaryReport | null;
  christmas_bonus_advances: ChristmasBonusAdvancesReport | null;
}


export type GetPayrollReportsResponse = GetPayrollReportsAccumulatedResponse;
