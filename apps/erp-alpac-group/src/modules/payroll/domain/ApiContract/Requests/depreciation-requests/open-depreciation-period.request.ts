import type { BaseRequest } from "@app/shared/interfaces/base-request/base-request";

export interface OpenDepreciationPeriodRequest extends BaseRequest {
   branch_id: string;
   year: number;
   month: number;
}
