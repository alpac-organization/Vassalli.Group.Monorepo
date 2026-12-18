import type { WorkedHolidaySourceEnumMap } from "@app/modules/payroll/domain/enums/income-enums/worked-holiday-source.enum";

export interface PayrollHolidayDateResponse {
  holiday_id: string;
  holiday_date: string;
  name: string;
  is_global: boolean;
  falls_on_sunday: boolean;
  suggested_replacement_date?: string | null;
}

export interface BiometricHolidayCandidateResponse {
  collaborator_id: string;
  identification_number: string;
  full_name: string;
  holiday_id: string;
  holiday_name: string;
  holiday_date: string;
  effective_date_evaluated: string;
  first_mark: string;
  last_mark: string;
  mark_count: number;
  worked_hours: number;
  already_registered: boolean;
  income_id?: string | null;
}

export interface ExemptHolidayAvailabilityResponse {
  holiday_id: string;
  holiday_name: string;
  holiday_date: string;
  falls_on_sunday: boolean;
  already_registered: boolean;
  income_id?: string | null;
}

export interface ExemptHolidayCandidateResponse {
  collaborator_id: string;
  identification_number: string;
  full_name: string;
  holidays: ExemptHolidayAvailabilityResponse[];
}

export interface RegisteredWorkedHolidayResponse {
  worked_holiday_id: string;
  income_id: string;
  collaborator_id: string;
  identification_number: string;
  full_name: string;
  holiday_id: string;
  holiday_name: string;
  holiday_date: string;
  is_compensated: boolean;
  replacement_date?: string | null;
  source: WorkedHolidaySourceEnumMap;
  observation?: string | null;
}

export interface PayrollHolidayManagementResponse {
  payroll_id: string;
  branch_id: string;
  start_date: string;
  end_date: string;
  holidays: PayrollHolidayDateResponse[];
  biometric_unavailable?: boolean;
  biometric_warning?: string | null;
  biometric_candidates: BiometricHolidayCandidateResponse[];
  exempt_candidates: ExemptHolidayCandidateResponse[];
  registered_worked_holidays: RegisteredWorkedHolidayResponse[];
}
