import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { ChristmasBonusAdvanceStatusEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-advance-status.enum";

export interface GetAdvancesRequest extends BaseRequest {
  collaborator_id?: string;
  christmas_bonus_period_id?: string;
  period_end_year?: number;
  branch_id?: string;
  area_id?: string;
  identification_number?: string;
  full_name?: string;
  status?: ChristmasBonusAdvanceStatusEnumMap;
  page_number?: number;
  page_size?: number;
}
