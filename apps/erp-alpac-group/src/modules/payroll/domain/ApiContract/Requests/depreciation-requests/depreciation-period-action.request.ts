import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface DepreciationPeriodActionRequest extends BaseRequest {
   period_id: string;
}
