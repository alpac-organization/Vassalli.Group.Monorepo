import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface GetSettlementDetailsRequest extends BaseRequest {
  settlement_id: string;
}
