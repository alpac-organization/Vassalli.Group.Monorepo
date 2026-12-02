import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface DepreciationPaymentsBatchActionRequest extends BaseRequest {
   period_id: string;
   payment_ids?: string[] | null;
}
