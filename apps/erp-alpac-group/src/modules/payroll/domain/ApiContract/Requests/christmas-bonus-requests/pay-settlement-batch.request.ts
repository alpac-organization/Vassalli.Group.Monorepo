import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";
import type { ChristmasBonusSettlementTypeEnumMap } from "@app/modules/payroll/domain/enums/christmas-bonus-enums/christmas-bonus-settlement-type.enum";

export interface PaySettlementBatchRequest extends BaseRequest {
  settlement_ids?: string[];
  end_year?: number;
  branch_id?: string | null;
  type?: ChristmasBonusSettlementTypeEnumMap;
  paid_at?: string;
  payroll_id?: string | null;
}
