import type { ChristmasBonusSalaryTypeEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-salary-type.enum";
import type { ChristmasBonusSettlementStatusEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-status.enum";
import type { ChristmasBonusSettlementTypeEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";
import type { PaginateBaseResponse } from "@app/shared/interfaces/paginate-base/paginate-base-response";

export interface ChristmasBonusSettlementDto {
  id: string;
  christmas_bonus_period_id: string;
  period_end_year: number;
  collaborator_id: string;
  collaborator_period_id: string;
  collaborator_fullname: string;
  identification_number: string;
  branch_name: string | null;
  payroll_id: string | null;
  type: ChristmasBonusSettlementTypeEnumMap;
  status: ChristmasBonusSettlementStatusEnumMap;
  cutoff_date: string;
  salary_type_snapshot: ChristmasBonusSalaryTypeEnumMap;
  reference_salary: number;
  eligible_days: number;
  christmas_bonus_days: number;
  gross_entitlement: number;
  advances_paid: number;
  child_support_withholding: number;
  amount_to_pay: number;
  paid_at: string | null;
  paid_by_id: string | null;
}

export type GetSettlementsResponse = PaginateBaseResponse<ChristmasBonusSettlementDto>;

export interface ChristmasBonusSkippedAnnualItemDto {
  collaborator_id: string;
  collaborator_fullname: string | null;
  reason: string;
  error_code: string;
}

export interface ChristmasBonusAnnualBatchResultDto {
  christmas_bonus_period_id: string;
  period_end_year: number;
  cutoff_date: string;
  calculated_count: number;
  skipped_already_paid_count: number;
  skipped_ineligible_count: number;
  skipped_covered_by_liquidation_count: number;
  skipped_data_error_count: number;
  total_gross_entitlement: number;
  total_advances_paid: number;
  total_child_support_withholding: number;
  total_amount_to_pay: number;
  settlements: ChristmasBonusSettlementDto[];
  skipped_items: ChristmasBonusSkippedAnnualItemDto[];
}

export interface ChristmasBonusSkippedPayItemDto {
  settlement_id: string;
  collaborator_fullname: string | null;
  reason: string;
  error_code: string;
}

export interface ChristmasBonusPayBatchResultDto {
  paid_at: string;
  paid_count: number;
  skipped_already_paid_count: number;
  skipped_not_found_or_invalid_count: number;
  total_gross_entitlement: number;
  total_advances_paid: number;
  total_child_support_withholding: number;
  total_amount_to_pay: number;
  paid_settlements: ChristmasBonusSettlementDto[];
  skipped_items: ChristmasBonusSkippedPayItemDto[];
}

export interface ChristmasBonusCycleDto {
  end_year: number;
  start_date: string;
  end_date: string;
  is_closed: boolean;
  is_current: boolean;
}
