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

export interface GetPayrollReportsDepreciationResponse {
  collaborator_id: string;
  collaborator_code: string | null;
  collaborator_fullname: string | null;
  amount_in_local: number;
  amount_in_dollars: number;
  description: string | null;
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

export interface JudicialSeizureReportResponse {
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
  payment_status: string | null;
  currency: string | null;
}

export interface ChildSupportGarnishmentReportResponse {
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
  payment_status: string | null;
  currency: string | null;
}

export interface GetPayrollReportsPayloadResponse {
  accumulated_history: GetPayrollReportsAccumulatedResponse[];

  vacation_accruals_history: GetPayrollReportsVacationAccrualResponse[];

  payment_travel_expenses: GetPaymentTravelExpensesResponse[];

  inss_information: GetPayrollReportsInssInformationResponse[];

  ir_and_salary_earned?: GetIrAndSalaryEarnedResponse[];

  depreciations?: GetPayrollReportsDepreciationResponse[];

  subsidies_history?: SubsidyHistoryDto[];

  judicial_seizures?: JudicialSeizureReportResponse[];

  child_support_garnishments?: ChildSupportGarnishmentReportResponse[];
}

/** @deprecated Use GetPayrollReportsAccumulatedResponse */

export type GetPayrollReportsResponse = GetPayrollReportsAccumulatedResponse;
