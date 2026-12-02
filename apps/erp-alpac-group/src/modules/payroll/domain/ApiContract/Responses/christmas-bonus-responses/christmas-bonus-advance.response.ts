import type { ChristmasBonusAdvanceStatusEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-advance-status.enum";
import type { ChristmasBonusCurrencyEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-currency.enum";
import type { ChristmasBonusSalaryTypeEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-salary-type.enum";
import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export interface ChristmasBonusAdvanceDto {
  id: string;
  christmas_bonus_period_id: string;
  period_end_year: number;
  collaborator_id: string;
  collaborator_period_id: string;
  collaborator_fullname: string;
  identification_number: string;
  branch_name: string | null;
  payroll_id: string | null;
  currency: ChristmasBonusCurrencyEnumMap;
  amount: number;
  status: ChristmasBonusAdvanceStatusEnumMap;
  requested_at: string;
  requested_by_id: string | null;
  approved_at: string | null;
  approved_by_id: string | null;
  paid_at: string | null;
  paid_by_id: string | null;
  cancelled_at: string | null;
  cancelled_by_id: string | null;
  cancellation_reason: string | null;
}

export type GetAdvancesResponse = PaginateBaseResponse<ChristmasBonusAdvanceDto>;

export interface ChristmasBonusAdvancePreviewDto {
  collaborator_id: string;
  collaborator_fullname: string;
  identification_number: string;
  branch_name: string | null;
  period_end_year: number;
  cutoff_date: string;
  is_eligible: boolean;
  ineligible_reason: string | null;
  ineligible_error_code: string | null;
  service_eligible_days: number;
  cycle_eligible_days: number;
  salary_type: ChristmasBonusSalaryTypeEnumMap | null;
  reference_salary_nio: number;
  gross_entitlement_nio: number;
  advances_paid_nio: number;
  child_support_withholding_nio: number;
  available_cap_nio: number;
  available_cap_usd: number;
  exchange_rate_nio_per_usd: number;
}
