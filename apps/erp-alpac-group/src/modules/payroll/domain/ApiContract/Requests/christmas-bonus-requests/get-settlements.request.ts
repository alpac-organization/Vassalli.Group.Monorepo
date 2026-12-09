import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { ChristmasBonusSettlementStatusEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-status.enum";
import type { ChristmasBonusSettlementTypeEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";

export interface GetSettlementsRequest extends BaseRequest {
  collaborator_id?: string;
  christmas_bonus_period_id?: string;
  period_end_year?: number;
  branch_id?: string;
  identification_number?: string;
  full_name?: string;
  type?: ChristmasBonusSettlementTypeEnumMap;
  status?: ChristmasBonusSettlementStatusEnumMap;
  page_number?: number;
  page_size?: number;
}
